"""API بنرها — لیست عمومی با کش؛ مدیریت/آپلود/آمار برای ادمین."""
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.core.uploads import save_upload
from app.db.session import get_db
from app.apps.banners import service
from app.apps.banners.schemas import BannerCreate, BannerResponse, BannerReorderItem, BannerUpdate

router = APIRouter(prefix="/banners", tags=["بنرها"])


@router.get("", response_model=list[BannerResponse], summary="لیست بنرها (اختیاری: فیلتر جایگاه)")
def list_banners(placement: Optional[str] = None, db: Session = Depends(get_db)):
    return service.list_banners(db, placement=placement)


@router.get("/active", response_model=list[BannerResponse], summary="بنرهای فعال برای فروشگاه")
def active_banners(placement: str = "hero", db: Session = Depends(get_db)):
    return service.active_banners(db, placement=placement)


@router.get("/{banner_id}", response_model=BannerResponse, summary="جزئیات بنر")
def get_banner(banner_id: int, db: Session = Depends(get_db)):
    return service.get_banner(db, banner_id)


@router.post("", response_model=BannerResponse, status_code=201, summary="ایجاد بنر")
def create_banner(data: BannerCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_banner(db, data)


@router.put("/{banner_id}", response_model=BannerResponse, summary="ویرایش بنر")
def update_banner(banner_id: int, data: BannerUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_banner(db, banner_id, data)


@router.patch("/{banner_id}/toggle", response_model=BannerResponse, summary="فعال/غیرفعال")
def toggle_banner(banner_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.toggle_banner(db, banner_id)


@router.delete("/{banner_id}", summary="حذف بنر (+فایل لوکال)")
def delete_banner(banner_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_banner(db, banner_id)
    return {"message": "بنر حذف شد"}


@router.post("/{banner_id}/click", summary="ثبت کلیک بنر")
def track_click(banner_id: int, db: Session = Depends(get_db)):
    service.track_event(db, banner_id, "click")
    return {"ok": True}


@router.post("/{banner_id}/impression", summary="ثبت نمایش بنر")
def track_impression(banner_id: int, db: Session = Depends(get_db)):
    service.track_event(db, banner_id, "impression")
    return {"ok": True}


@router.post("/upload/image", summary="آپلود تصویر بنر")
async def upload_banner_image(file: UploadFile = File(...), _: object = Depends(get_admin_user)):
    return await save_upload(file, "banners")


@router.patch("/reorder", summary="تغییر ترتیب بنرها")
def reorder_banners(items: list[BannerReorderItem], _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.reorder_banners(db, items)
    return {"message": "ترتیب بنرها به‌روز شد"}
