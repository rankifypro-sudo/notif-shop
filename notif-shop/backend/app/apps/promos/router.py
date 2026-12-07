"""API پروموشن‌ها — لیست عمومی؛ CRUD برای ادمین."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.db.session import get_db
from app.apps.promos import service
from app.apps.promos.schemas import PromoCreate, PromoResponse, PromoUpdate

router = APIRouter(prefix="/promos", tags=["پروموشن"])


@router.get("", response_model=list[PromoResponse], summary="لیست پروموشن‌ها")
def list_promos(db: Session = Depends(get_db)):
    return service.list_promos(db)


@router.get("/active", response_model=list[PromoResponse], summary="پروموشن‌های فعال")
def active_promos(db: Session = Depends(get_db)):
    return service.list_promos(db, active_only=True)


@router.post("", response_model=PromoResponse, status_code=201, summary="ایجاد پروموشن")
def create_promo(data: PromoCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_promo(db, data)


@router.put("/{promo_id}", response_model=PromoResponse, summary="ویرایش پروموشن")
def update_promo(promo_id: int, data: PromoUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_promo(db, promo_id, data)


@router.patch("/{promo_id}/toggle", response_model=PromoResponse, summary="فعال/غیرفعال")
def toggle_promo(promo_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.toggle_promo(db, promo_id)


@router.delete("/{promo_id}", summary="حذف پروموشن")
def delete_promo(promo_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_promo(db, promo_id)
    return {"message": "پرومو حذف شد"}
