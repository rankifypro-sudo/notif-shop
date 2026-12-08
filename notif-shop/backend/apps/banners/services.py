"""منطق کسب‌وکار بنرها — کش ۶۰ثانیه‌ای لیست فعال + ابطال پس از نوشتار."""
import os

from django.conf import settings
from django.db import models, transaction

from apps.common import cache
from apps.common.exceptions import BusinessRuleError
from apps.banners.models import VALID_PLACEMENTS, Banner

_CACHE_PREFIX = "banners:active"


def _cache_key(placement):
    return f"{_CACHE_PREFIX}:{placement}"


def invalidate_banners_cache():
    """ابطال کش فهرست بنرهای فعال برای همه جایگاه‌های شناخته‌شده."""
    for placement in (*VALID_PLACEMENTS, "all"):
        cache.cache_delete(_cache_key(placement))


def list_banners(placement: str | None = None):
    qs = Banner.objects.order_by("sort_order", "id")
    if placement:
        qs = qs.filter(placement=placement)
    return list(qs)


def active_banners(placement: str = "hero"):
    """بنرهای فعال یک جایگاه (مرتب بر اساس sort_order) با کش ۶۰ ثانیه‌ای."""
    key = _cache_key(placement)
    cached = cache.cache_get(key)
    if cached is not None:
        return cached  # لیست دیکشنری از کش

    banners = list(Banner.objects.filter(is_active=True, placement=placement).order_by("sort_order", "id"))
    from apps.banners.serializers import BannerSerializer

    data = BannerSerializer(banners, many=True).data
    cache.cache_set(key, list(data), ttl=60)
    return banners  # QuerySet → view سریال می‌کند


def get_banner(banner_id: int) -> Banner:
    banner = Banner.objects.filter(pk=banner_id).first()
    if not banner:
        raise BusinessRuleError("بنر یافت نشد", 404)
    return banner


def create_banner(validated: dict) -> Banner:
    banner = Banner.objects.create(**validated)
    invalidate_banners_cache()
    return banner


def update_banner(banner_id: int, validated: dict) -> Banner:
    banner = get_banner(banner_id)
    for key, value in validated.items():
        setattr(banner, key, value)
    banner.save()
    invalidate_banners_cache()
    return banner


def toggle_banner(banner_id: int) -> Banner:
    banner = get_banner(banner_id)
    banner.is_active = not banner.is_active
    banner.save(update_fields=["is_active", "updated_at"])
    invalidate_banners_cache()
    return banner


def delete_banner(banner_id: int) -> None:
    banner = get_banner(banner_id)
    image_paths = [banner.image]
    banner.delete()
    invalidate_banners_cache()
    # حذف فایل تصویر بنر از دیسک (اگر محلی بود)
    for path in image_paths:
        if not path:
            continue
        rel = path.replace("/uploads/", "", 1) if path.startswith("/uploads/") else path.lstrip("/")
        absolute = os.path.join(settings.MEDIA_ROOT, rel)
        try:
            if os.path.exists(absolute):
                os.remove(absolute)
        except OSError:
            pass  # حذف فایل نباید عملیات اصلی را fail کند


def track_event(banner_id: int, event: str) -> None:
    """کلیک/نمایش را ثبت می‌کند؛ بنر ناموجود خطا نیست (رفتار نسخهٔ قبلی)."""
    field = "clicks" if event == "click" else "impressions"
    Banner.objects.filter(pk=banner_id).update(**{field: models.F(field) + 1})


def reorder_banners(items: list[dict]) -> None:
    """دریافت [{id, sort_order}] و اعمال در یک تراکنش؛ بنر ناموجود نادیده گرفته می‌شود."""
    parsed = []
    for i, item in enumerate(items):
        try:
            parsed.append((int(item["id"]), int(item["sort_order"])))
        except (KeyError, TypeError, ValueError):
            raise BusinessRuleError(f"آیتم شمارهٔ {i + 1} نامعتبر است (id و sort_order عددی لازم است)", 400)
    with transaction.atomic():
        for banner_id, sort_order in parsed:
            Banner.objects.filter(pk=banner_id).update(sort_order=sort_order)
    invalidate_banners_cache()
