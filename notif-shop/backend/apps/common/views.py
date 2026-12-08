"""ریشهٔ سرویس، health check و سرو فایل‌های آپلودشده."""
import mimetypes
import os

from django.conf import settings
from django.db import connection
from django.http import FileResponse, Http404, JsonResponse


def root(request):
    """ریشهٔ سرویس — نام پروژه و مسیرهای مهم."""
    return JsonResponse({
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "api": settings.API_V1_PREFIX,
    })


def health(request):
    """وضعیت خود سرویس + اتصال واقعی دیتابیس (برای healthcheck داکر)."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        db_status = "ok"
    except Exception:
        db_status = "unavailable"
    return JsonResponse({"status": "ok", "database": db_status})


def serve_upload(request, path: str):
    """سرو ایمن فایل‌های uploads/ — مسیر نرمال می‌شود و نمی‌تواند از MEDIA_ROOT بیرون بزند."""
    media_root = os.path.normpath(str(settings.MEDIA_ROOT))
    full_path = os.path.normpath(os.path.join(media_root, path))
    if not full_path.startswith(media_root + os.sep) or not os.path.isfile(full_path):
        raise Http404("فایل یافت نشد")
    content_type = mimetypes.guess_type(full_path)[0] or "application/octet-stream"
    fh = open(full_path, "rb")
    response = FileResponse(fh, content_type=content_type)
    response["X-Content-Type-Options"] = "nosniff"
    return response
