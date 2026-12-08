"""سریالایزرهای اپ سفارشات — خروجی دقیقاً هم‌شکل نسخهٔ قبلی."""
from rest_framework import serializers

from apps.orders.models import VALID_STATUSES, Order, OrderItem


class OrderItemCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(required=False, allow_null=True)
    price = serializers.IntegerField(min_value=0)
    quantity = serializers.IntegerField(min_value=1, default=1)


class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=255)
    customer_phone = serializers.CharField(max_length=20)
    customer_address = serializers.CharField(max_length=500, required=False, allow_null=True, allow_blank=True)
    discount_code = serializers.CharField(max_length=50, required=False, allow_blank=True, default="")
    items = OrderItemCreateSerializer(many=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("سفارش باید حداقل یک آیتم داشته باشد")
        return value


class OrderItemResponseSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField()
    product_image = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ["id", "product_id", "product_name", "product_image", "price", "quantity"]


class OrderResponseSerializer(serializers.ModelSerializer):
    items = OrderItemResponseSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "order_number", "customer_name", "customer_phone", "customer_address",
            "total_amount", "discount_code", "discount_amount", "status", "items", "created_at",
        ]


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=VALID_STATUSES)


def order_queryset():
    """کوئری پایهٔ سفارشات با آیتم‌ها و محصول هر آیتم — بدون N+1."""
    return Order.objects.prefetch_related("items__product").order_by("-created_at")
