"""تست‌های امنیتی مشترک — امضای فایل آپلود و رفتار نگاشت استثناها."""
import io

import pytest

from apps.common.uploads import _sniff_image, _ext_to_sig


def test_sniff_image_signatures():
    assert _sniff_image(b"\xff\xd8\xff\xe0" + b"\x00" * 12) == "jpeg"
    assert _sniff_image(b"\x89PNG\r\n\x1a\n" + b"\x00" * 8) == "png"
    assert _sniff_image(b"RIFF\x00\x00\x00\x00WEBP" + b"\x00" * 4) == "webp"
    assert _sniff_image(b"<?xml version=\"1.0\"?><html>") is None
    assert _sniff_image(b"GIF89a" + b"\x00" * 10) is None


def test_ext_to_sig():
    assert _ext_to_sig("jpg") == "jpeg"
    assert _ext_to_sig("jpeg") == "jpeg"
    assert _ext_to_sig("png") == "png"
    assert _ext_to_sig("webp") == "webp"
    assert _ext_to_sig("gif") == ""


@pytest.mark.django_db
def test_upload_rejects_mismatched_content(client, seed, admin_headers):
    """فایل .jpg که محتوای HTML دارد باید رد شود (magic bytes)."""
    fake = io.BytesIO(b"<html><script>alert(1)</script></html>")
    resp = client.post("/api/v1/banners/upload/image", {"file": ("evil.jpg", fake, "image/jpeg")},
                       format="multipart", **admin_headers)
    assert resp.status_code == 400


def test_throttled_exception_mapped_to_persian_429():
    from rest_framework.exceptions import Throttled
    from apps.common.exception import api_exception_handler
    resp = api_exception_handler(Throttled(wait=42), {})
    assert resp.status_code == 429
    assert "۴۲" in resp.data["detail"] or "42" in resp.data["detail"]
