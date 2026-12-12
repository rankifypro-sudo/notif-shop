"""سریالایزرهای احراز هویت — قرارداد پاسخ دقیقاً هم‌جنس نسخهٔ قبلی است."""
from rest_framework import serializers

from apps.users.models import User


class LoginSerializer(serializers.Serializer):
    email = serializers.CharField(max_length=255)
    password = serializers.CharField(max_length=128, write_only=True)


class UserBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "full_name", "role", "is_admin"]


class MeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "full_name", "first_name", "last_name",
                  "role", "is_admin", "phone", "phone_verified", "is_active"]


class RequestOtpSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)
    purpose = serializers.ChoiceField(choices=["login", "register"], default="login")


class VerifyOtpSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)
    code = serializers.CharField(max_length=5, min_length=5)
    purpose = serializers.ChoiceField(choices=["login", "register"], default="login")


class RegisterSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)
    code = serializers.CharField(max_length=5, min_length=5)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)


class AccountUpdateSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
