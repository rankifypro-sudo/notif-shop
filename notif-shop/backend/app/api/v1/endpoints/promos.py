from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.models.promo import Promo

router = APIRouter(prefix="/promos", tags=["پروموشن"])

class PromoCreate(BaseModel):
    title: str
    subtitle: Optional[str] = None
    tag: Optional[str] = None
    cta_text: Optional[str] = None
    cta_link: Optional[str] = None
    image: Optional[str] = None
    image_alt: Optional[str] = None
    is_active: bool = True
    sort_order: int = 0
    bg_gradient: str = "from-teal-900 via-teal-800 to-teal-900"
    title_color: str = "from-yellow-300 via-orange-300 to-yellow-200"
    enter_effect: str = "-translate-x-32"
    show_timer: bool = False
    timer_hours: int = 7
    duration: int = 5

class PromoResponse(PromoCreate):
    id: int
    class Config:
        from_attributes = True

@router.get("", response_model=list[PromoResponse])
def list_promos(db: Session = Depends(get_db)):
    return db.query(Promo).order_by(Promo.sort_order).all()

@router.get("/active", response_model=list[PromoResponse])
def active_promos(db: Session = Depends(get_db)):
    return db.query(Promo).filter(Promo.is_active == True).order_by(Promo.sort_order).all()

@router.post("", response_model=PromoResponse, status_code=201)
def create_promo(data: PromoCreate, db: Session = Depends(get_db)):
    promo = Promo(**data.model_dump())
    db.add(promo)
    db.commit()
    db.refresh(promo)
    return promo

@router.put("/{promo_id}", response_model=PromoResponse)
def update_promo(promo_id: int, data: PromoCreate, db: Session = Depends(get_db)):
    promo = db.query(Promo).get(promo_id)
    if not promo:
        raise HTTPException(status_code=404, detail="پرومو یافت نشد")
    for k, v in data.model_dump().items():
        setattr(promo, k, v)
    db.commit()
    db.refresh(promo)
    return promo

@router.delete("/{promo_id}")
def delete_promo(promo_id: int, db: Session = Depends(get_db)):
    promo = db.query(Promo).get(promo_id)
    if not promo:
        raise HTTPException(status_code=404, detail="پرومو یافت نشد")
    db.delete(promo)
    db.commit()
    return {"message": "پرومو حذف شد"}

@router.patch("/{promo_id}/toggle", response_model=PromoResponse)
def toggle_promo(promo_id: int, db: Session = Depends(get_db)):
    promo = db.query(Promo).get(promo_id)
    if not promo:
        raise HTTPException(status_code=404, detail="پرومو یافت نشد")
    promo.is_active = not promo.is_active
    db.commit()
    db.refresh(promo)
    return promo
