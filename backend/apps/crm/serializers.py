"""سریالایزرهای CRM — هم‌شکل نسخهٔ قبلی (+ created_at)."""
from rest_framework import serializers

from apps.crm.models import Customer, CustomerNote


class CustomerCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    email = serializers.EmailField(required=False, allow_null=True, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_null=True, allow_blank=True)
    address = serializers.CharField(max_length=500, required=False, allow_null=True, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_null=True, allow_blank=True)
    tags = serializers.ListField(child=serializers.CharField(), required=False, allow_null=True)
    source = serializers.CharField(max_length=100, required=False, allow_null=True, allow_blank=True)
    score = serializers.IntegerField(min_value=0, max_value=100, default=0)


class CustomerUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255, required=False)
    email = serializers.EmailField(required=False, allow_null=True, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_null=True, allow_blank=True)
    address = serializers.CharField(max_length=500, required=False, allow_null=True, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_null=True, allow_blank=True)
    tags = serializers.ListField(child=serializers.CharField(), required=False, allow_null=True)
    status = serializers.ChoiceField(choices=["active", "inactive"], required=False)
    source = serializers.CharField(max_length=100, required=False, allow_null=True, allow_blank=True)
    score = serializers.IntegerField(min_value=0, max_value=100, required=False)


class CustomerResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = [
            "id", "name", "email", "phone", "address", "city", "tags",
            "status", "source", "total_orders", "total_spent", "last_order", "score", "created_at",
        ]


class NoteCreateSerializer(serializers.Serializer):
    text = serializers.CharField()
    author = serializers.CharField(max_length=100, default="ادمین")


class NoteResponseSerializer(serializers.ModelSerializer):
    customer_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = CustomerNote
        fields = ["id", "customer_id", "text", "author", "created_at"]


def note_to_dict(note: CustomerNote) -> dict:
    return {
        "id": note.id,
        "customer_id": note.customer_id,
        "text": note.text,
        "author": note.author,
        "created_at": note.created_at.isoformat() if note.created_at else None,
    }
