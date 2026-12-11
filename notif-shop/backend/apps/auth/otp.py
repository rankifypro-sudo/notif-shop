"""
منطق کد تایید موبایل (OTP):
- نرمال‌سازی و اعتبارسنجی شماره ایرانی (09xxxxxxxxx)
- تولید کد ۵ رقمی امن، ذخیره به‌صورت هش شده، انقضای ۵ دقیقه
- محدودیت نرخ ارسال: حداکثر یک کد در هر ۶۰ ثانیه به‌ازای هر شماره
- حداکثر ۵ تلاش اشتباه برای هر کد
"""
import hashlib
import hmac
import os
import re
import secrets
from datetime import timedelta

from django.conf import settings
from django.utils import timezone

from apps.auth.models import OtpCode
from apps.common.exceptions import BusinessRuleError
from apps.common.sms import send_otp_sms

OTP_TTL_SECONDS = 300        # عمر کد (۵ دقیقه)
OTP_RESEND_COOLDOWN = 60     # فاصله حداقلی بین ارسال‌ها (ثانیه)
OTP_MAX_ATTEMPTS = 5


def normalize_iranian_phone(raw: str) -> str | None:
    """فرم‌های رایج (09…، +989…، 0098…، 98…، 9…) را به 09xxxxxxxxx تبدیل می‌کند."""
    if not raw:
        return None
    digits = re.sub(r"\D", "", raw)
    if digits.startswith("0098"):
        digits = digits[2:]
    if digits.startswith("98") and len(digits) == 12:
        digits = "0" + digits[2:]
    elif len(digits) == 10 and digits.startswith("9"):
        digits = "0" + digits
    if re.fullmatch(r"09\d{9}", digits):
        return digits
    return None


def _hash_code(phone: str, code: str) -> str:
    """هش کد با SECRET_KEY پروژه — کد خام هرگز ذخیره نمی‌شود."""
    material = f"{phone}:{code}:{settings.SECRET_KEY}".encode()
    return hashlib.sha256(material).hexdigest()


def sms_is_console() -> bool:
    from apps.common import site_settings
    return site_settings.effective_sms_driver() in ("", "console")


def request_otp(phone: str, purpose: str = "login") -> dict:
    """تولید و ارسال کد. در نبود درگاه پیامک واقعی (console) کد در پاسخ برمی‌گردد (فقط توسعه)."""
    phone = normalize_iranian_phone(phone)
    if not phone:
        raise BusinessRuleError("شماره موبایل معتبر نیست (مثال: 09121234567)", 400)
    if purpose not in ("login", "register"):
        purpose = "login"

    # محدودیت نرخ ارسال: یک کد در هر دقیقه
    recent = OtpCode.objects.filter(
        phone=phone, consumed=False,
        created_at__gte=timezone.now() - timedelta(seconds=OTP_RESEND_COOLDOWN),
    )
    if recent.exists():
        raise BusinessRuleError(f"کد قبلاً ارسال شده است؛ لطفاً {OTP_RESEND_COOLDOWN} ثانیه صبر کنید", 429)

    code = f"{secrets.randbelow(100000):05d}"
    OtpCode.objects.filter(phone=phone, purpose=purpose, consumed=False).delete()
    OtpCode.objects.create(
        phone=phone,
        code_hash=_hash_code(phone, code),
        purpose=purpose,
        expires_at=timezone.now() + timedelta(seconds=OTP_TTL_SECONDS),
    )

    sent = send_otp_sms(phone, code)
    if not sent:
        raise BusinessRuleError("ارسال پیامک با خطا مواجه شد؛ لطفاً دقایقی دیگر تلاش کنید", 502)

    result = {"message": "کد تایید ارسال شد", "expires_in": OTP_TTL_SECONDS}
    if sms_is_console():
        result["dev_code"] = code  # کمک توسعه؛ در حالت kavenegar هرگز برگردانده نمی‌شود
    return result


def verify_otp(phone: str, code: str, purpose: str = "login") -> str:
    """تایید کد؛ در موفقیت شماره نرمال‌شده برمی‌گرداند، وگرنه BusinessRuleError."""
    phone = normalize_iranian_phone(phone)
    if not phone:
        raise BusinessRuleError("شماره موبایل معتبر نیست", 400)
    code = (code or "").strip()
    if not re.fullmatch(r"\d{5}", code):
        raise BusinessRuleError("کد تایید باید ۵ رقم باشد", 400)

    otp = (OtpCode.objects.filter(phone=phone, purpose=purpose, consumed=False)
           .order_by("-created_at").first())
    if not otp:
        raise BusinessRuleError("کدی برای این شماره ثبت نشده یا قبلاً مصرف شده است", 400)
    if otp.expires_at < timezone.now():
        otp.delete()
        raise BusinessRuleError("کد منقضی شده است؛ دوباره درخواست دهید", 400)
    if otp.attempts >= OTP_MAX_ATTEMPTS:
        otp.delete()
        raise BusinessRuleError("تعداد تلاش‌ها بیش از حد مجاز بود؛ دوباره درخواست دهید", 429)

    if not hmac.compare_digest(otp.code_hash, _hash_code(phone, code)):
        otp.attempts += 1
        otp.save(update_fields=["attempts", "updated_at"])
        raise BusinessRuleError("کد تایید اشتباه است", 400)

    otp.consumed = True
    otp.save(update_fields=["consumed", "updated_at"])
    return phone
