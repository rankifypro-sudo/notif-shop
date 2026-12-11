"""API داشبورد مدیر — آمار واقعی از دیتابیس."""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole
from apps.dashboard import services


@api_view(["GET"])
@permission_classes([IsAdminRole])
def stats(request):
    return Response(services.get_stats())


@api_view(["GET"])
@permission_classes([IsAdminRole])
def sales_chart(request):
    return Response(services.sales_chart())


@api_view(["GET"])
@permission_classes([IsAdminRole])
def category_sales(request):
    return Response(services.category_sales())


@api_view(["GET"])
@permission_classes([IsAdminRole])
def notifications(request):
    return Response(services.get_notifications())


@api_view(["POST"])
@permission_classes([IsAdminRole])
def notifications_seen(request):
    return Response(services.mark_notifications_seen())


@api_view(["GET"])
@permission_classes([IsAdminRole])
def top_products(request):
    try:
        limit = int(request.query_params.get("limit", 5))
    except ValueError:
        limit = 5
    limit = max(1, min(20, limit))
    return Response(services.top_products(limit=limit))
