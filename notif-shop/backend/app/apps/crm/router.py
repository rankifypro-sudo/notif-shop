"""API مدیریت ارتباط با مشتری (CRM) — همه endpointها فقط برای ادمین."""
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.db.session import get_db
from app.apps.crm import service
from app.apps.crm.schemas import (
    CustomerCreate, CustomerResponse, CustomerUpdate, NoteCreate, NoteResponse,
)

router = APIRouter(prefix="/crm", tags=["CRM"])


@router.get("/customers", response_model=list[CustomerResponse], summary="لیست مشتریان")
def list_customers(
    search: Optional[str] = Query(None, description="جستجو در نام/موبایل/ایمیل"),
    tag: Optional[str] = Query(None, description="فیلتر برچسب"),
    _: object = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return service.list_customers(db, search=search, tag=tag)


@router.get("/customers/{customer_id}", response_model=CustomerResponse, summary="جزئیات مشتری")
def get_customer(customer_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.get_customer(db, customer_id)


@router.post("/customers", response_model=CustomerResponse, status_code=201, summary="افزودن مشتری")
def create_customer(data: CustomerCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_customer(db, data)


@router.put("/customers/{customer_id}", response_model=CustomerResponse, summary="ویرایش مشتری")
def update_customer(customer_id: int, data: CustomerUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_customer(db, customer_id, data)


@router.delete("/customers/{customer_id}", summary="حذف مشتری (+یادداشت‌ها)")
def delete_customer(customer_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_customer(db, customer_id)
    return {"message": "مشتری حذف شد"}


@router.get("/customers/{customer_id}/notes", response_model=list[NoteResponse], summary="یادداشت‌های مشتری")
def list_notes(customer_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.list_notes(db, customer_id)


@router.post("/customers/{customer_id}/notes", response_model=NoteResponse, status_code=201, summary="افزودن یادداشت")
def add_note(customer_id: int, data: NoteCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.add_note(db, customer_id, data)


@router.get("/stats", summary="آمار CRM")
def crm_stats(_: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.crm_stats(db)
