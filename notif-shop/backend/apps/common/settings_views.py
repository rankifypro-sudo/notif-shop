"""API تنظیمات سایت — خواندن/نوشتن ادمین + پاسخ عمومی (فقط کلیدهای غیرحساس) + آپلود تصویر."""
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common import site_settings
from apps.common.exceptions import BusinessRuleError
from apps.common.permissions import IsAdminRole
from apps.common.uploads import save_upload


def _require_admin(request):
    if not IsAdminRole().has_permission(request, None):
        return Response({"detail": "دسترسی ادمین لازم است"}, status=403)
    return None


@api_view(["GET"])
@permission_classes([AllowAny])
def public_settings(request):
    """تنظیمات غیرحساس برای استورفرانت (عکس تماس با ما، آدرس، نقشه، بنر درباره ما، وضعیت پیامک)."""
    return Response(site_settings.public_settings())


@api_view(["GET", "PUT"])
def admin_settings(request):
    denied = _require_admin(request)
    if denied is not None:
        return denied
    if request.method == "GET":
        return Response(site_settings.admin_settings())
    if not isinstance(request.data, dict):
        raise BusinessRuleError("بدنهٔ درخواست باید شیٔ JSON باشد", 400)
    result = site_settings.save_settings(request.data)
    return Response({"message": "تنظیمات ذخیره شد", **result, "settings": site_settings.admin_settings()})


@api_view(["POST"])
@permission_classes([IsAdminRole])
@parser_classes([MultiPartParser])
def upload_setting_image(request):
    file = request.FILES.get("file")
    if file is None:
        return Response({"detail": "فایلی ارسال نشد"}, status=400)
    return Response(save_upload(file, "settings"))


@api_view(["POST"])
@permission_classes([IsAdminRole])
@parser_classes([MultiPartParser])
def upload_logo(request):
    """آپلود اختصاصی لوگوی سایت — همان اعتبارسنجی آپلود (JPG/PNG/WebP) با مسیر مجزای uploads/logo."""
    file = request.FILES.get("file")
    if file is None:
        return Response({"detail": "فایلی ارسال نشد"}, status=400)
    return Response(save_upload(file, "logo"))
