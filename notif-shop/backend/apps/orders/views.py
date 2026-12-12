"""API سفارشات — ثبت سفارش عمومی؛ مدیریت سفارش‌ها فقط برای ادمین."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsAdminRole, IsActiveUser
from apps.common.throttling import OrderCreateRateThrottle
from apps.orders import services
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
