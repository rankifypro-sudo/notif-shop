"""منطق کسب‌وکار CRM — مشتریان + یادداشت‌ها + آمار."""
from fastapi import HTTPException
from sqlalchemy import cast, or_, String
from sqlalchemy.orm import Session

from app.apps.crm.models import Customer, CustomerNote
from app.apps.crm.schemas import CustomerCreate, CustomerUpdate, NoteCreate


def list_customers(db: Session, search: str | None = None, tag: str | None = None) -> list[Customer]:
    q = db.query(Customer).order_by(Customer.created_at.desc())
    if search:
        like = f"%{search}%"
        q = q.filter(or_(Customer.name.ilike(like), Customer.phone.ilike(like), Customer.email.ilike(like)))
    if tag:
        # فیلتر روی JSON array در Postgres/SQLite (ذخیره‌شده به‌صورت متن)
        q = q.filter(Customer.tags.is_not(None)).filter(cast(Customer.tags, String).ilike(f"%{tag}%"))
    return q.all()


def get_customer(db: Session, customer_id: int) -> Customer:
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="مشتری یافت نشد")
    return customer


def create_customer(db: Session, data: CustomerCreate) -> Customer:
    if data.email and db.query(Customer).filter(Customer.email == data.email).first():
        raise HTTPException(status_code=400, detail="این ایمیل قبلاً ثبت شده است")
    customer = Customer(**data.model_dump())
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


def update_customer(db: Session, customer_id: int, data: CustomerUpdate) -> Customer:
    customer = get_customer(db, customer_id)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(customer, key, value)
    db.commit()
    db.refresh(customer)
    return customer


def delete_customer(db: Session, customer_id: int) -> None:
    customer = get_customer(db, customer_id)
    db.query(CustomerNote).filter(CustomerNote.customer_id == customer_id).delete()
    db.delete(customer)
    db.commit()


def list_notes(db: Session, customer_id: int) -> list[CustomerNote]:
    get_customer(db, customer_id)  # اگر مشتری نباشد 404
    return (
        db.query(CustomerNote)
        .filter(CustomerNote.customer_id == customer_id)
        .order_by(CustomerNote.created_at.desc())
        .all()
    )


def add_note(db: Session, customer_id: int, data: NoteCreate) -> CustomerNote:
    get_customer(db, customer_id)
    note = CustomerNote(customer_id=customer_id, **data.model_dump())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


def crm_stats(db: Session) -> dict:
    total = db.query(Customer).count()
    active = db.query(Customer).filter(Customer.status == "active").count()
    vip = db.query(Customer).filter(Customer.score >= 80).count()
    return {"total": total, "active": active, "vip": vip, "inactive": total - active}
