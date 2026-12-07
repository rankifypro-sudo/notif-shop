"""API سفارشات — ثبت سفارش عمومی؛ مدیریت سفارش‌ها فقط برای ادمین."""
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.db.session import get_db
from app.apps.orders import service
from app.apps.orders.schemas import OrderCreate, OrderResponse, OrderStatusUpdate

router = APIRouter(prefix="/orders", tags=["سفارشات"])


@router.post("", response_model=OrderResponse, status_code=201, summary="ثبت سفارش (چک‌اوت)")
def create_order(data: OrderCreate, db: Session = Depends(get_db)):
    """عمومی است تا مشتری بتواند از فرانت سفارش ثبت کند."""
    return service.create_order(db, data)


@router.get("", response_model=list[OrderResponse], summary="لیست سفارش‌ها")
def list_orders(
    status: Optional[str] = Query(None, description="pending | processing | delivered | cancelled"),
    search: Optional[str] = Query(None, description="جستجو در نام مشتری/شماره سفارش/موبایل"),
    _: object = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return service.list_orders(db, status=status, search=search)


@router.get("/{order_id}", response_model=OrderResponse, summary="جزئیات سفارش")
def get_order(order_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.get_order(db, order_id)


@router.patch("/{order_id}/status", response_model=OrderResponse, summary="تغییر وضعیت سفارش")
def update_status(order_id: int, data: OrderStatusUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_status(db, order_id, data.status)


@router.delete("/{order_id}", summary="حذف سفارش")
def delete_order(order_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_order(db, order_id)
    return {"message": "سفارش حذف شد"}
