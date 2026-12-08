"""API مدیریت ارتباط با مشتری (CRM) — همه endpointها فقط برای ادمین."""
from rest_framework import status
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from rest_framework.permissions import AllowAny
from apps.common.permissions import IsAdminRole
from apps.crm import services
from apps.crm.serializers import (
    CustomerCreateSerializer, CustomerResponseSerializer, CustomerUpdateSerializer,
    NoteCreateSerializer, NoteResponseSerializer, note_to_dict,
)


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def customers_collection(request):
    if request.method == "GET":
        customers = services.list_customers(
            search=request.query_params.get("search"),
            tag=request.query_params.get("tag"),
        )
        return Response(CustomerResponseSerializer(customers, many=True).data)
    serializer = CustomerCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = {k: v for k, v in serializer.validated_data.items()}
    if data.get("email") == "":
        data["email"] = None
    customer = services.create_customer(data)
    return Response(CustomerResponseSerializer(customer).data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "DELETE"])
@permission_classes([IsAdminRole])
def customer_detail(request, customer_id: int):
    if request.method == "GET":
        return Response(CustomerResponseSerializer(services.get_customer(customer_id)).data)
    if request.method == "PUT":
        serializer = CustomerUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
        if data.get("email") == "":
            data["email"] = None
        customer = services.update_customer(customer_id, data)
        return Response(CustomerResponseSerializer(customer).data)
    services.delete_customer(customer_id)
    return Response({"message": "مشتری حذف شد"})


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def customer_notes(request, customer_id: int):
    if request.method == "GET":
        notes = services.list_notes(customer_id)
        return Response([note_to_dict(n) for n in notes])
    serializer = NoteCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    note = services.add_note(customer_id, serializer.validated_data)
    return Response(note_to_dict(note), status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAdminRole])
def crm_stats(request):
    return Response(services.crm_stats())


# ─── چت سایت (عمومی) ───────────────────────────────────────
from apps.crm import chat as chat_service


class _ChatSerializer(serializers.Serializer):
    session_key = serializers.CharField(max_length=64)
    message = serializers.CharField(max_length=1500)
    name = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")


@api_view(["POST"])
@permission_classes([AllowAny])
def chat_ai(request):
    """POST /crm/chat/ai — پیام به دستیار فروش هوشمند (GapGPT)."""
    serializer = _ChatSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    result = chat_service.send_ai(data["session_key"], data["message"])
    return Response({**result, "messages": chat_service.list_messages(data["session_key"], "ai")})


@api_view(["POST"])
@permission_classes([AllowAny])
def chat_support(request):
    """POST /crm/chat/support — پیام به پشتیبان آنلاین (پل بله)."""
    serializer = _ChatSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    result = chat_service.send_support(data["session_key"], data["message"], data.get("name", ""), data.get("phone", ""))
    return Response({**result, "messages": chat_service.list_messages(data["session_key"], "support")})


@api_view(["GET"])
@permission_classes([AllowAny])
def chat_messages(request):
    """GET /crm/chat/messages?session_key=…&channel=ai|support — تاریخچه + sync بله."""
    session_key = request.query_params.get("session_key", "")
    channel = request.query_params.get("channel", "ai")
    messages = chat_service.list_messages(session_key, channel)
    return Response({"messages": messages, "support_online": chat_service.support_configured()})
