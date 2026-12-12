"""
API بنرها — مدیریت (لیست/ایجاد/ویرایش/حذف/toggle/reorder) فقط ادمین؛
/active و کلیک/نمایش و جزئیات GET عمومی هستند.
"""
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes, throttle_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.exceptions import BusinessRuleError
from apps.common.permissions import IsAdminRole
from apps.common.uploads import save_upload
from apps.common.throttling import BannerStatsRateThrottle
from apps.banners import services
from apps.banners.models import VALID_PLACEMENTS
from apps.banners.serializers import BannerCreateSerializer, BannerSerializer, BannerUpdateSerializer


def _require_admin(request):
    """اگر درخواست‌کننده ادمین نبود پاسخ 403 برمی‌گرداند؛ وگرنه None."""
    if not IsAdminRole().has_permission(request, None):
        return Response({"detail": "دسترسی ادمین لازم است"}, status=403)
    return None


@api_view(["GET", "POST"])
def banners_collection(request):
    # GET/POST هر دو فقط برای ادمین (تصمیم فاز قبلی)
    denied = _require_admin(request)
    if denied is not None:
        return denied
    if request.method == "GET":
        placement = request.query_params.get("placement")
        return Response(BannerSerializer(services.list_banners(placement=placement), many=True).data)
    serializer = BannerCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    banner = services.create_banner(serializer.validated_data)
    return Response(BannerSerializer(banner).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def banners_active(request):
    placement = request.query_params.get("placement", "hero")
    if placement not in VALID_PLACEMENTS:
        raise BusinessRuleError(f"جایگاه نامعتبر. مقادیر مجاز: {', '.join(VALID_PLACEMENTS)}", 400)
    result = services.active_banners(placement=placement)
    if isinstance(result, list) and result and isinstance(result[0], dict):
        return Response(result)  # از کش (داده سریال‌شده)
    return Response(BannerSerializer(result, many=True).data)


@api_view(["GET", "PUT", "DELETE"])
def banner_detail(request, banner_id: int):
    if request.method == "GET":  # عمومی
        return Response(BannerSerializer(services.get_banner(banner_id)).data)
    denied = _require_admin(request)
    if denied is not None:
        return denied
    if request.method == "PUT":
        serializer = BannerUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
        return Response(BannerSerializer(services.update_banner(banner_id, data)).data)
    services.delete_banner(banner_id)
    return Response({"message": "بنر حذف شد"})


@api_view(["PATCH"])
@permission_classes([IsAdminRole])
def banner_toggle(request, banner_id: int):
    return Response(BannerSerializer(services.toggle_banner(banner_id)).data)


@api_view(["PATCH"])
@permission_classes([IsAdminRole])
def banner_reorder(request):
    if not isinstance(request.data, list):
        raise BusinessRuleError("بدنهٔ درخواست باید آرایه‌ای از {id, sort_order} باشد", 400)
    services.reorder_banners(request.data)
    return Response({"message": "ترتیب بنرها به‌روز شد"})


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([BannerStatsRateThrottle])
def banner_impression(request, banner_id: int):
    services.track_event(banner_id, "impression")
    return Response({"ok": True})


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([BannerStatsRateThrottle])
def banner_click(request, banner_id: int):
    services.track_event(banner_id, "click")
    return Response({"ok": True})


@api_view(["POST"])
@permission_classes([IsAdminRole])
@parser_classes([MultiPartParser])
def upload_banner_image(request):
    file = request.FILES.get("file")
    if file is None:
        return Response({"detail": "فایلی ارسال نشد"}, status=400)
    return Response(save_upload(file, "banners"))
