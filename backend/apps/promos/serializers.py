"""سریالایزرهای پروموشن — هم‌شکل نسخهٔ قبلی."""
from rest_framework import serializers

from apps.promos.models import Promo

_BASE_FIELDS = [
    "title", "subtitle", "tag", "cta_text", "cta_link", "image", "image_alt",
    "is_active", "sort_order", "bg_gradient", "title_color", "enter_effect",
    "show_timer", "timer_hours", "duration",
]


class PromoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promo
        fields = ["id", *_BASE_FIELDS]


class PromoCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promo
        fields = _BASE_FIELDS
        extra_kwargs = {
            "is_active": {"default": True},
            "sort_order": {"default": 0},
            "bg_gradient": {"default": "from-teal-900 via-teal-800 to-teal-900"},
            "title_color": {"default": "from-yellow-300 via-orange-300 to-yellow-200"},
            "enter_effect": {"default": "-translate-x-32"},
            "show_timer": {"default": False},
            "timer_hours": {"default": 7},
            "duration": {"default": 5},
        }


class PromoUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promo
        fields = _BASE_FIELDS
        extra_kwargs = {name: {"required": False} for name in _BASE_FIELDS}


class DiscountCodeSerializer(serializers.Serializer):
    """خروجی کد تخفیف."""

    id = serializers.IntegerField(read_only=True)
    code = serializers.CharField()
    description = serializers.CharField(allow_blank=True, default="")
    discount_type = serializers.ChoiceField(choices=["percent", "amount"])
    discount_value = serializers.IntegerField()
    min_total = serializers.IntegerField()
    max_uses = serializers.IntegerField(allow_null=True)
    used_count = serializers.IntegerField(read_only=True)
    is_active = serializers.BooleanField()
    starts_at = serializers.DateTimeField(allow_null=True)
    expires_at = serializers.DateTimeField(allow_null=True)
    customer_id = serializers.IntegerField(allow_null=True)
    customer_name = serializers.SerializerMethodField()

    def get_customer_name(self, obj):
        customer = getattr(obj, "customer", None)
        if customer is None:
            try:
                from apps.crm.models import Customer
                customer = Customer.objects.filter(pk=getattr(obj, "customer_id", None)).first()
            except Exception:
                customer = None
        return customer.name if customer else None


class DiscountCodeCreateSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=50)
    description = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    discount_type = serializers.ChoiceField(choices=["percent", "amount"], default="percent")
    discount_value = serializers.IntegerField(min_value=1)
    min_total = serializers.IntegerField(min_value=0, default=0)
    max_uses = serializers.IntegerField(min_value=1, required=False, allow_null=True, default=None)
    is_active = serializers.BooleanField(default=True)
    starts_at = serializers.DateTimeField(required=False, allow_null=True, default=None)
    expires_at = serializers.DateTimeField(required=False, allow_null=True, default=None)
    customer_id = serializers.IntegerField(required=False, allow_null=True, default=None)

    def validate_customer_id(self, value):
        if value is None:
            return None
        from apps.crm.models import Customer
        if not Customer.objects.filter(pk=value).exists():
            raise serializers.ValidationError("مشتری CRM یافت نشد")
        return value

    def validate(self, attrs):
        if attrs.get("discount_type") == "percent" and attrs.get("discount_value", 0) > 100:
            raise serializers.ValidationError("درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد")
        starts = attrs.get("starts_at")
        expires = attrs.get("expires_at")
        if starts and expires and starts >= expires:
            raise serializers.ValidationError("«شروع اعتبار» باید قبل از «پایان اعتبار» باشد")
        return attrs


class DiscountCodeUpdateSerializer(DiscountCodeCreateSerializer):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.required = False


class DiscountValidateSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=50)
    total = serializers.IntegerField(min_value=0)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
