"""ذخیره فایل‌های آپلودی با اعتبارسنجی فرمت و حجم — مشترک بین اپ‌های products و banners."""
import os
import uuid
from fastapi import HTTPException, UploadFile

from app.core.config import settings

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}


async def save_upload(file: UploadFile, subdir: str) -> dict:
    """فایل را اعتبارسنجی و در uploads/<subdir> ذخیره می‌کند."""
    ext = (file.filename or "upload.jpg").rsplit(".", 1)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="فرمت مجاز: JPG, PNG, WebP")

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"حداکثر حجم مجاز {settings.MAX_UPLOAD_SIZE_MB} مگابایت است")

    target_dir = os.path.join(settings.UPLOAD_DIR, subdir)
    os.makedirs(target_dir, exist_ok=True)
    filename = f"{subdir}_{uuid.uuid4().hex[:12]}.{ext}"
    path = os.path.join(target_dir, filename)
    with open(path, "wb") as f:
        f.write(content)
    return {"url": f"/uploads/{subdir}/{filename}", "filename": filename}
