"""سریالایزرهای بنرها — هم‌شکل نسخهٔ قبلی (id..impressions + created_at)."""
from rest_framework import serializers

from apps.common.exceptions import BusinessRuleError
from apps.banners.models import VALID_PLACEMENTS, Banner

_FIELDS = [
    "title", "subtitle", "image", "link", "placement", "sort_order",
    "is_active", "alt_text", "description",
]


def _validate_placement(value):
    if value not in VALID_PLACEMENTS:
        raise serializers.ValidationError(
            f"جایگاه نامعتبر. مقادیر مجاز: {', '.join(VALID_PLACEMENTS)}"
        )
    return value


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ["id", *_FIELDS, "clicks", "impressions", "created_at", "updated_at"]


class BannerCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = _FIELDS
        extra_kwargs = {
            "placement": {"default": "hero"},
            "sort_order": {"default": 0},
            "is_active": {"default": True},
            "image": {"required": False, "allow_blank": True, "default": ""},
        }

    def validate_placement(self, value):
        return _validate_placement(value)


class BannerUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = _FIELDS
        extra_kwargs = {name: {"required": False} for name in _FIELDS}

    def validate_placement(self, value):
        return _validate_placement(value)


class BannerReorderItemSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    sort_order = serializers.IntegerField()
