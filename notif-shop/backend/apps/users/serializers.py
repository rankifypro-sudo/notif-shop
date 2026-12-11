"""سریالایزرهای کاربران — خروجی دقیقاً هم‌شکل نسخهٔ قبلی (+ created_at اضافه)."""
from rest_framework import serializers

from apps.auth.services import hash_password
from apps.users.models import VALID_ROLES, User


class UserCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=255)
    email = serializers.EmailField(max_length=255)
    phone = serializers.CharField(max_length=20, required=False, allow_null=True, allow_blank=True)
    password = serializers.CharField(max_length=128, write_only=True)
    role = serializers.ChoiceField(choices=VALID_ROLES, default="customer")
    is_active = serializers.BooleanField(default=True)

    def validate_password(self, value):
        if len(value) < 6:
            raise serializers.ValidationError("رمز عبور حداقل ۶ کاراکتر باشد")
        return value


class UserUpdateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=255, required=False)
    phone = serializers.CharField(max_length=20, required=False, allow_null=True, allow_blank=True)
    role = serializers.ChoiceField(choices=VALID_ROLES, required=False)
    is_active = serializers.BooleanField(required=False)
    password = serializers.CharField(max_length=128, required=False, write_only=True)


class UserResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "full_name", "email", "phone", "role", "is_active", "is_admin", "created_at"]


def create_user_payload(validated: dict) -> User:
    """payload اعتبارسنجی‌شده → نمونه User (رمز هش می‌شود)."""
    return User(
        full_name=validated["full_name"],
        email=validated["email"],
        phone=validated.get("phone"),
        role=validated.get("role", "customer"),
        hashed_password=hash_password(validated["password"]),
        is_active=validated.get("is_active", True),
        is_admin=validated.get("role", "customer") in {"super_admin", "admin"},
    )


class FavoriteCreateSerializer(serializers.Serializer):
    """ورودی افزودن علاقه‌مندی — product_id الزامی است."""

    product_id = serializers.IntegerField(min_value=1)
