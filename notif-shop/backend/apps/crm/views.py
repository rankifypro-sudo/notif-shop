"""API مدیریت ارتباط با مشتری (CRM) — همه endpointها فقط برای ادمین."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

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


@api_view(["POST"])
@permission_classes([IsAdminRole])
def crm_sync_orders(request):
    """بازسازی آمار مشتریان CRM از روی همهٔ سفارشات (idempotent)."""
    return Response(services.sync_customers_from_orders())
