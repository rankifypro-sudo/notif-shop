"""API احراز هویت: لاگین و اطلاعات کاربر جاری — همهٔ خروجی‌ها هم‌شکل نسخهٔ قبلی‌اند."""
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.response import Response

import secrets

from django.db import transaction

from apps.auth import otp, services
from apps.auth.serializers import (
    AccountUpdateSerializer,
    LoginSerializer,
    MeSerializer,
    RegisterSerializer,
    RequestOtpSerializer,
    UserBriefSerializer,
    VerifyOtpSerializer,
)
from apps.common.permissions import IsActiveUser
from apps.common.throttling import (
    LoginRateThrottle, OtpSendRateThrottle, OtpVerifyRateThrottle,
)
from apps.common.exceptions import BusinessRuleError
from apps.users.models import User


@api_view(["POST"])
@permission_classes([])  # عمومی — خود لاگین است
@throttle_classes([LoginRateThrottle])
def login(request):
    """ورود (ادمین/پرسنل) → {access_token, token_type, user{...}}."""
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data["email"]
    password = serializer.validated_data["password"]
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        user = None
    hashed = user.hashed_password if user is not None else None
    if not services.verify_password(password, hashed):
        # پیام یکسان + مقایسهٔ زمانی یکنواخت → جلوگیری از user enumeration
        raise BusinessRuleError("ایمیل یا رمز عبور اشتباه است", 401)
    if not user.is_active:
        raise BusinessRuleError("حساب شما غیرفعال شده است", 403)

    token = services.create_access_token(user.id)
    return Response({
        "access_token": token,
        "token_type": "bearer",
        "user": UserBriefSerializer(user).data,
    })


@api_view(["GET"])
@permission_classes([IsActiveUser])
def me(request):
    """اطلاعات کاربر لاگین‌شده."""
    return Response(MeSerializer(request.user).data)


@api_view(["POST"])
@permission_classes([])  # عمومی — ارسال کد تایید
@throttle_classes([OtpSendRateThrottle])
def request_otp_code(request):
    """درخواست کد تایید موبایل برای ثبت‌نام/ورود مشتری."""
    serializer = RequestOtpSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    result = otp.request_otp(serializer.validated_data["phone"], serializer.validated_data["purpose"])
    return Response(result)


@api_view(["POST"])
@permission_classes([])  # عمومی — ثبت‌نام مشتری با کد تایید
@throttle_classes([OtpVerifyRateThrottle])
@transaction.atomic
def register(request):
    """ثبت‌نام مشتری: نام/نام‌خانوادگی/شماره تماس + کد تایید → کاربر + JWT."""
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    first_name = serializer.validated_data["first_name"].strip()
    last_name = serializer.validated_data["last_name"].strip()
    if not first_name or not last_name:
        from apps.common.exceptions import BusinessRuleError as _Bre
        raise _Bre("نام و نام خانوادگی الزامی است", 400)

    phone = otp.verify_otp(serializer.validated_data["phone"], serializer.validated_data["code"], "register")

    if User.objects.filter(phone=phone).exists():
        from apps.common.exceptions import BusinessRuleError as _Bre
        raise _Bre("این شماره قبلاً ثبت‌نام کرده است؛ از بخش ورود استفاده کنید", 409)

    user = User(
        first_name=first_name,
        last_name=last_name,
        full_name=f"{first_name} {last_name}",
        phone=phone,
        phone_verified=True,
        role="customer",
        is_admin=False,
        is_active=True,
        hashed_password=services.hash_password(secrets.token_urlsafe(32)),  # رمز تصادفی غیرقابل استفاده
    )
    user.save()
    token = services.create_access_token(user.id)
    return Response({
        "access_token": token,
        "token_type": "bearer",
        "user": UserBriefSerializer(user).data,
    }, status=201)


@api_view(["POST"])
@permission_classes([])  # عمومی — ورود مشتری با کد تایید
@throttle_classes([OtpVerifyRateThrottle])
def login_otp(request):
    """ورود مشتری با شماره موبایل + کد تایید (بدون رمز)."""
    serializer = VerifyOtpSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    phone = otp.verify_otp(serializer.validated_data["phone"], serializer.validated_data["code"], "login")

    user = User.objects.filter(phone=phone).first()
    if user is None:
        from apps.common.exceptions import BusinessRuleError as _Bre
        raise _Bre("این شماره ثبت‌نام نکرده است؛ ابتدا ثبت‌نام کنید", 404)
    if not user.is_active:
        from apps.common.exceptions import BusinessRuleError as _Bre
        raise _Bre("حساب شما غیرفعال شده است", 403)

    # شماره تایید شد → وضعیت تایید روی حساب ثبت می‌شود
    if not user.phone_verified:
        user.phone_verified = True
        user.save(update_fields=["phone_verified", "updated_at"])

    token = services.create_access_token(user.id)
    return Response({
        "access_token": token,
        "token_type": "bearer",
        "user": UserBriefSerializer(user).data,
    })


@api_view(["POST"])
@permission_classes([IsActiveUser])
def logout(request):
    """خروج — JWT بی‌حالت است؛ کاربر توکن را در کلاینت دور می‌اندازد."""
    return Response({"message": "با موفقیت خارج شدید"})


@api_view(["PUT", "PATCH"])
@permission_classes([IsActiveUser])
def update_me(request):
    """ویرایش پروفایل (نام/نام خانوادگی) — شماره تماس با کد تایید تغییر می‌کند و اینجا عمداً قفل است."""
    serializer = AccountUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    first_name = serializer.validated_data["first_name"].strip()
    last_name = serializer.validated_data["last_name"].strip()
    user = request.user
    user.first_name = first_name
    user.last_name = last_name
    user.full_name = f"{first_name} {last_name}".strip()
    user.save(update_fields=["first_name", "last_name", "full_name", "updated_at"])
    return Response(MeSerializer(user).data)
