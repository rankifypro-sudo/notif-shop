"""منطق کسب‌وکار سفارشات: شماره سفارش خودکار، جمع مبالغ، تغییر وضعیت."""
import random
from datetime import datetime

from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from app.apps.orders.models import Order, OrderItem, OrderStatus
from app.apps.orders.schemas import OrderCreate

VALID_STATUSES = {s.value for s in OrderStatus}


def _generate_order_number(db: Session) -> str:
    """شماره سفارش: NO-<سال><شماره تصادفی یکتا>."""
    for _ in range(20):
        candidate = f"NO-{datetime.now().year}{random.randint(1000, 9999)}"
        if not db.query(Order).filter(Order.order_number == candidate).first():
            return candidate
    raise HTTPException(status_code=500, detail="تولید شماره سفارش ناموفق بود؛ دوباره تلاش کنید")


def list_orders(db: Session, status: str | None = None, search: str | None = None) -> list[Order]:
    q = db.query(Order).options(joinedload(Order.items)).order_by(Order.created_at.desc())
    if status:
        if status not in VALID_STATUSES:
            raise HTTPException(status_code=400, detail=f"وضعیت نامعتبر. مقادیر مجاز: {', '.join(sorted(VALID_STATUSES))}")
        q = q.filter(Order.status == status)
    if search:
        like = f"%{search}%"
        q = q.filter((Order.customer_name.ilike(like)) | (Order.order_number.ilike(like)) | (Order.customer_phone.ilike(like)))
    return q.all()


def get_order(db: Session, order_id: int) -> Order:
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="سفارش یافت نشد")
    return order


def create_order(db: Session, data: OrderCreate) -> Order:
    if not data.items:
        raise HTTPException(status_code=400, detail="سفارش باید حداقل یک آیتم داشته باشد")
    total = sum(item.price * item.quantity for item in data.items)
    order = Order(
        order_number=_generate_order_number(db),
        customer_name=data.customer_name,
        customer_phone=data.customer_phone,
        customer_address=data.customer_address,
        total_amount=total,
        status=OrderStatus.pending.value,
    )
    for item in data.items:
        order.items.append(OrderItem(product_id=item.product_id, price=item.price, quantity=item.quantity))
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def update_status(db: Session, order_id: int, status: str) -> Order:
    if status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"وضعیت نامعتبر. مقادیر مجاز: {', '.join(sorted(VALID_STATUSES))}")
    order = get_order(db, order_id)
    order.status = status
    db.commit()
    db.refresh(order)
    return order


def delete_order(db: Session, order_id: int) -> None:
    order = get_order(db, order_id)
    db.delete(order)
    db.commit()
