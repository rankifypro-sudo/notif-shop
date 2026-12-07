"""منطق کسب‌وکار بنرها + کش ردیس روی لیست بنرهای فعال (برای فرانت فروشگاه)."""
import os
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.apps.banners.models import Banner
from app.apps.banners.schemas import BannerCreate, BannerUpdate
from app.core.cache import cache_delete, cache_get, cache_set
from app.core.config import settings

ACTIVE_CACHE_KEY = "banners:active:{placement}"


def list_banners(db: Session, placement: str | None = None) -> list[Banner]:
    q = db.query(Banner).order_by(Banner.placement, Banner.sort_order)
    if placement:
        q = q.filter(Banner.placement == placement)
    return q.all()


def active_banners(db: Session, placement: str = "hero") -> list[Banner]:
    # کش ردیس (اگر در دسترس نباشد، مستقیم از دیتابیس می‌خواند)
    key = ACTIVE_CACHE_KEY.format(placement=placement)
    cached = cache_get(key)
    if cached is not None:
        return [Banner(**row) for row in cached]
    rows = (
        db.query(Banner)
        .filter(Banner.is_active.is_(True), Banner.placement == placement)
        .order_by(Banner.sort_order)
        .all()
    )
    cache_set(key, [_to_dict(b) for b in rows], ttl=60)
    return rows


def _to_dict(b: Banner) -> dict:
    return {c.name: getattr(b, c.name) for c in b.__table__.columns}


def get_banner(db: Session, banner_id: int) -> Banner:
    banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=404, detail="بنر یافت نشد")
    return banner


def create_banner(db: Session, data: BannerCreate) -> Banner:
    banner = Banner(**data.model_dump())
    db.add(banner)
    db.commit()
    db.refresh(banner)
    cache_delete("banners:active:*")
    return banner


def update_banner(db: Session, banner_id: int, data: BannerUpdate) -> Banner:
    banner = get_banner(db, banner_id)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(banner, key, value)
    db.commit()
    db.refresh(banner)
    cache_delete("banners:active:*")
    return banner


def toggle_banner(db: Session, banner_id: int) -> Banner:
    banner = get_banner(db, banner_id)
    banner.is_active = not banner.is_active
    db.commit()
    db.refresh(banner)
    cache_delete("banners:active:*")
    return banner


def delete_banner(db: Session, banner_id: int) -> None:
    banner = get_banner(db, banner_id)
    # اگر تصویر لوکال بود، فایل هم حذف شود
    if banner.image and banner.image.startswith("/uploads/"):
        path = os.path.join(settings.UPLOAD_DIR, banner.image.replace("/uploads/", "", 1))
        if os.path.exists(path):
            os.remove(path)
    db.delete(banner)
    db.commit()
    cache_delete("banners:active:*")


def track_event(db: Session, banner_id: int, event: str) -> None:
    banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not banner:
        return  # رد کردن کلیک/نمایش بنر ناموجود خطا نیست
    if event == "click":
        banner.clicks = (banner.clicks or 0) + 1
    else:
        banner.impressions = (banner.impressions or 0) + 1
    db.commit()


def reorder_banners(db: Session, items) -> None:
    for item in items:
        banner = db.query(Banner).filter(Banner.id == item.id).first()
        if banner:
            banner.sort_order = item.sort_order
    db.commit()
    cache_delete("banners:active:*")
