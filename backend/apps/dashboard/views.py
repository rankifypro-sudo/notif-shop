"""API داشبورد مدیر — آمار واقعی از دیتابیس."""
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole
from apps.dashboard import services
from apps.common.throttling import TrackingRateThrottle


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


# ───────────────────────── آنالیتیکس (عمومی/ادمین) ─────────────────────────
@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([TrackingRateThrottle])
def track_pageview(request):
    """ثبت بازدید صفحهٔ استورفرانت (عمومی)."""
    return Response(services.track_pageview(
        request.data.get("path", ""),
        request.data.get("session", ""),
        request.data.get("referrer", ""),
    ))


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([TrackingRateThrottle])
def dwell_pageview(request):
    """ثبت «دول تایم» یک صفحه (beacon هنگام خروج/مخفی‌شدن تب)."""
    return Response(services.dwell_pageview(
        request.data.get("path", ""),
        request.data.get("session", ""),
        request.data.get("ms"),
    ))


@api_view(["GET"])
@permission_classes([IsAdminRole])
def analytics_overview(request):
    try:
        days = int(request.query_params.get("days", 30))
    except (TypeError, ValueError):
        days = 30
    return Response(services.analytics_overview(days))


@api_view(["GET"])
@permission_classes([IsAdminRole])
def sales_series_view(request):
    return Response(services.sales_series(request.query_params.get("granularity", "month")))


@api_view(["GET"])
@permission_classes([IsAdminRole])
def sales_compare_view(request):
    return Response(services.sales_compare())
