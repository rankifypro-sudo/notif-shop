"""ذخیره فایل‌های آپلودی با اعتبارسنجی فرمت و حجم — مشترک بین products و banners."""
import os
import uuid

from django.conf import settings

from apps.common.exceptions import BusinessRuleError


def save_upload(uploaded_file, subdir: str) -> dict:
    """فایل جنگو (UploadedFile) را اعتبارسنجی و در uploads/<subdir> ذخیره می‌کند."""
    filename = getattr(uploaded_file, "name", "") or "upload"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in settings.ALLOWED_UPLOAD_EXTENSIONS:
        raise BusinessRuleError("فرمت مجاز: JPG, PNG, WebP", 400)

    size = getattr(uploaded_file, "size", 0) or 0
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if size > max_bytes:
        raise BusinessRuleError(f"حداکثر حجم مجاز {settings.MAX_UPLOAD_SIZE_MB} مگابایت است", 400)

    target_dir = os.path.join(settings.MEDIA_ROOT, subdir)
    os.makedirs(target_dir, exist_ok=True)
    new_name = f"{subdir}_{uuid.uuid4().hex[:12]}.{ext}"
    path = os.path.join(target_dir, new_name)

    with open(path, "wb") as fh:
        for chunk in uploaded_file.chunks():
            fh.write(chunk)
    return {"url": f"/uploads/{subdir}/{new_name}", "filename": new_name}
