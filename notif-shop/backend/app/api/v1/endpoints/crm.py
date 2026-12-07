from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.models.crm import Customer, CustomerNote
import math

router = APIRouter(prefix="/crm", tags=["CRM"])

class CustomerCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    tags: Optional[list[str]] = None
    source: Optional[str] = None
    score: int = 0

class CustomerResponse(CustomerCreate):
    id: int
    status: str
    total_orders: int
    total_spent: int
    last_order: Optional[str] = None
    class Config:
        from_attributes = True

class NoteCreate(BaseModel):
    text: str
    author: str = "ادمین"

class NoteResponse(NoteCreate):
    id: int
    customer_id: int
    class Config:
        from_attributes = True

@router.get("/customers", response_model=list[CustomerResponse])
def list_customers(search: Optional[str] = None, tag: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Customer).order_by(Customer.created_at.desc())
    if search:
        q = q.filter((Customer.name.contains(search)) | (Customer.phone.contains(search)) | (Customer.email.contains(search)))
    return q.all()

@router.get("/customers/{cid}", response_model=CustomerResponse)
def get_customer(cid: int, db: Session = Depends(get_db)):
    c = db.query(Customer).get(cid)
    if not c: raise HTTPException(404, "مشتری یافت نشد")
    return c

@router.post("/customers", response_model=CustomerResponse, status_code=201)
def create_customer(data: CustomerCreate, db: Session = Depends(get_db)):
    c = Customer(**data.model_dump())
    db.add(c); db.commit(); db.refresh(c)
    return c

@router.put("/customers/{cid}", response_model=CustomerResponse)
def update_customer(cid: int, data: CustomerCreate, db: Session = Depends(get_db)):
    c = db.query(Customer).get(cid)
    if not c: raise HTTPException(404, "مشتری یافت نشد")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(c, k, v)
    db.commit(); db.refresh(c)
    return c

@router.delete("/customers/{cid}")
def delete_customer(cid: int, db: Session = Depends(get_db)):
    c = db.query(Customer).get(cid)
    if not c: raise HTTPException(404, "مشتری یافت نشد")
    db.delete(c); db.commit()
    return {"message": "مشتری حذف شد"}

# Notes
@router.get("/customers/{cid}/notes", response_model=list[NoteResponse])
def list_notes(cid: int, db: Session = Depends(get_db)):
    return db.query(CustomerNote).filter(CustomerNote.customer_id == cid).order_by(CustomerNote.created_at.desc()).all()

@router.post("/customers/{cid}/notes", response_model=NoteResponse, status_code=201)
def add_note(cid: int, data: NoteCreate, db: Session = Depends(get_db)):
    note = CustomerNote(customer_id=cid, **data.model_dump())
    db.add(note); db.commit(); db.refresh(note)
    return note

# Dashboard stats
@router.get("/stats")
def crm_stats(db: Session = Depends(get_db)):
    total = db.query(Customer).count()
    active = db.query(Customer).filter(Customer.status == "active").count()
    vip = db.query(Customer).filter(Customer.score >= 80).count()
    return {"total": total, "active": active, "vip": vip, "inactive": total - active}
