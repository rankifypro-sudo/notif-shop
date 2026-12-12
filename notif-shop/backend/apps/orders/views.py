"""API سفارشات — ثبت سفارش عمومی؛ مدیریت سفارش‌ها فقط برای ادمین."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsAdminRole, IsActiveUser
from apps.common.throttling import OrderCreateRateThrottle
from apps.orders import services, tipax
from apps.orders.serializers import (
    OrderCreateSerializer, OrderResponseSerializer, OrderStatusUpdateSerializer,
)


class OrderCollection(APIView):
    """POST /orders (عمومی — چک‌اوت) | GET /orders (ادمین)."""

    throttle_classes = [OrderCreateRateThrottle]

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "POST" else [IsAdminRole()]

    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user if getattr(request.user, "is_active", False) else None
        order = services.create_order(serializer.validated_data, user=user)
        return Response(OrderResponseSerializer(order).data, status=status.HTTP_201_CREATED)

    def get(self, request):
        limit_raw = request.query_params.get("limit")
        try:
            limit = int(limit_raw) if limit_raw else None
        except ValueError:
            limit = None
        if limit is not None:
            limit = max(1, min(500, limit))
        orders = services.list_orders(
            status=request.query_params.get("status"),
            search=request.query_params.get("search"),
            limit=limit,
        )
        return Response(OrderResponseSerializer(orders, many=True).data)


@api_view(["GET", "DELETE"])
@permission_classes([IsAdminRole])
def order_detail(request, order_id: int):
    if request.method == "GET":
        return Response(OrderResponseSerializer(services.get_order(order_id)).data)
    services.delete_order(order_id)
    return Response({"message": "سفارش حذف شد"})


@api_view(["GET"])
@permission_classes([IsActiveUser])
def my_orders(request):
    """سفارش‌های خود مشتری (بر اساس user FK یا شماره تلفن حساب)."""
    return Response(OrderResponseSerializer(services.list_my_orders(request.user), many=True).data)


@api_view(["POST"])
@permission_classes([IsActiveUser])
def cancel_my_order(request, order_id: int):
    """لغو سفارش توسط خود مشتری — تا قبل از شروع پردازش + نوتیف به بله/پیامک."""
    order = services.cancel_my_order(request.user, order_id)
    return Response(OrderResponseSerializer(order).data)


@api_view(["PATCH"])
@permission_classes([IsAdminRole])
def update_status(request, order_id: int):
    serializer = OrderStatusUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    order = services.update_status(order_id, serializer.validated_data["status"])
    return Response(OrderResponseSerializer(order).data)
@api_view(["POST"])
@permission_classes([IsAdminRole])
def tipax_test_connection(request):
    """تست اتصال تیپاکس — توکن + موجودی اعتبار. هرگز اعتبارنامه را برنمی‌گرداند."""
    cfg = tipax.resolve_config()
    if not cfg["enabled"]:
        return Response({"ok": False, "error": "ابتدا «ارسال با تیپاکس» را فعال و ذخیره کنید، سپس تست کنید."}, status=400)
    missing = tipax.missing_keys(cfg)
    if missing:
        return Response({"ok": False, "error": f"تنظیمات تیپاکس ناقص است: {', '.join(missing)}"}, status=400)
    try:
        snap = tipax.credit_snapshot(cfg)
    except tipax.TipaxError as exc:
        return Response({"ok": False, "error": str(exc)}, status=400)
    return Response({"ok": True, "credit": snap.get("credit"), "environment": cfg["environment"]})


@api_view(["GET"])
@permission_classes([IsAdminRole])
def tipax_cities(request):
    """لیست شهرها/استان‌های تیپاکس برای انتخاب شهر مقصد — با کش ۶ ساعتهٔ فرآیندی."""
    global _TIPAX_CITIES_CACHE
    now = __import__("time").time()
    cached = _TIPAX_CITIES_CACHE.get("cities")
    if cached and now - _TIPAX_CITIES_CACHE.get("at", 0) < 6 * 3600:
        return Response({"cities": cached})
    cfg = tipax.resolve_config()
    missing = tipax.missing_keys(cfg)
    if missing:
        return Response({"cities": [], "error": f"تنظیمات تیپاکس ناقص است: {', '.join(missing)}"}, status=400)
    try:
        cities = tipax.cities_plus_state(cfg)
    except tipax.TipaxError as exc:
        return Response({"cities": [], "error": str(exc)}, status=400)
    _TIPAX_CITIES_CACHE = {"cities": cities, "at": now}
    return Response({"cities": cities})


_TIPAX_CITIES_CACHE: dict = {}


@api_view(["POST"])
@permission_classes([IsAdminRole])
def tipax_register_order(request, order_id: int):
    """ثبت سفارش در تیپاکس (توسط ادمین از پنل سفارش) — شناسهٔ شهر مقصد لازم است."""
    destination_city_id = request.data.get("destination_city_id")
    try:
        destination_city_id = int(destination_city_id)
    except (TypeError, ValueError):
        return Response({"ok": False, "error": "شناسهٔ شهر مقصد تیپاکس را انتخاب کنید"}, status=400)

    order = services.get_order(order_id)
    if order.shipping_method != "tipax":
        return Response({"ok": False, "error": "این سفارش با روش «تیپاکس» ثبت نشده است"}, status=400)

    cfg = tipax.resolve_config()
    if not cfg["enabled"]:
        return Response({"ok": False, "error": "«ارسال با تیپاکس» در تنظیمات فروشگاه غیرفعال است"}, status=400)
    missing = tipax.missing_keys(cfg)
    if missing:
        return Response({"ok": False, "error": f"تنظیمات تیپاکس ناقص است: {', '.join(missing)}"}, status=400)

    try:
        result = tipax.register_order(order, destination_city_id)
    except tipax.TipaxError as exc:
        order.tipax_sync_error = str(exc)
        order.save(update_fields=["tipax_sync_error"])
        return Response({"ok": False, "error": str(exc)}, status=400)

    order.tipax_order_id = result.get("order_id", "")
    order.tipax_trace_code = result.get("trace_code", "")
    order.tipax_sync_error = "" if (order.tipax_order_id or order.tipax_trace_code) else "ثبت شد اما کد رهگیری در پاسخ تیپاکس دیده نشد"
    order.save(update_fields=["tipax_order_id", "tipax_trace_code", "tipax_sync_error"])
    return Response({
        "ok": True,
        "tipax_order_id": order.tipax_order_id,
        "tipax_trace_code": order.tipax_trace_code,
        "message": "سفارش در تیپاکس ثبت شد" if not order.tipax_sync_error else order.tipax_sync_error,
    })
