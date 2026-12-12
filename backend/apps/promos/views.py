"""API پروموشن‌ها — لیست فقط برای ادمین؛ CRUD برای ادمین."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole
from apps.promos import services
from apps.promos.serializers import PromoCreateSerializer, PromoSerializer, PromoUpdateSerializer


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def promos_collection(request):
    if request.method == "GET":
        return Response(PromoSerializer(services.list_promos(), many=True).data)
    serializer = PromoCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(PromoSerializer(services.create_promo(serializer.validated_data)).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def promos_active(request):
    return Response(PromoSerializer(services.list_promos(active_only=True), many=True).data)


@api_view(["PUT", "DELETE"])
@permission_classes([IsAdminRole])
def promo_detail(request, promo_id: int):
    if request.method == "PUT":
        serializer = PromoUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
        return Response(PromoSerializer(services.update_promo(promo_id, data)).data)
    services.delete_promo(promo_id)
    return Response({"message": "پرومو حذف شد"})


@api_view(["PATCH"])
@permission_classes([IsAdminRole])
def toggle_promo(request, promo_id: int):
    return Response(PromoSerializer(services.toggle_promo(promo_id)).data)


# ─── کد تخفیف ───────────────────────────────────────────────
from apps.promos.serializers import (
    DiscountCodeCreateSerializer,
    DiscountCodeSerializer,
    DiscountCodeUpdateSerializer,
    DiscountValidateSerializer,
)


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def discount_codes_collection(request):
    if request.method == "GET":
        return Response(DiscountCodeSerializer(services.list_discount_codes(), many=True).data)
    serializer = DiscountCodeCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(DiscountCodeSerializer(services.create_discount_code(serializer.validated_data)).data, status=status.HTTP_201_CREATED)


@api_view(["PUT", "DELETE"])
@permission_classes([IsAdminRole])
def discount_code_detail(request, code_id: int):
    if request.method == "PUT":
        serializer = DiscountCodeUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
        return Response(DiscountCodeSerializer(services.update_discount_code(code_id, data)).data)
    services.delete_discount_code(code_id)
    return Response({"message": "کد تخفیف حذف شد"})


@api_view(["PATCH"])
@permission_classes([IsAdminRole])
def toggle_discount_code(request, code_id: int):
    return Response(DiscountCodeSerializer(services.toggle_discount_code(code_id)).data)


from apps.common.throttling import DiscountValidateRateThrottle


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([DiscountValidateRateThrottle])
def discount_validate(request):
    """اعتبارسنجی کد تخفیف نسبت به مبلغ سبد (عمومی)."""
    serializer = DiscountValidateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    dc, amount = services.validate_discount(
        serializer.validated_data["code"],
        serializer.validated_data["total"],
        serializer.validated_data.get("phone"),
    )
    data = DiscountCodeSerializer(dc).data
    data["discount_amount"] = amount
    data["final_total"] = serializer.validated_data["total"] - amount
    return Response(data)
