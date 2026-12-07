"""منطق کسب‌وکار پروموشن‌ها."""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.apps.promos.models import Promo
from app.apps.promos.schemas import PromoCreate, PromoUpdate


def list_promos(db: Session, active_only: bool = False) -> list[Promo]:
    q = db.query(Promo).order_by(Promo.sort_order, Promo.id)
    if active_only:
        q = q.filter(Promo.is_active.is_(True))
    return q.all()


def get_promo(db: Session, promo_id: int) -> Promo:
    promo = db.query(Promo).filter(Promo.id == promo_id).first()
    if not promo:
        raise HTTPException(status_code=404, detail="پرومو یافت نشد")
    return promo


def create_promo(db: Session, data: PromoCreate) -> Promo:
    promo = Promo(**data.model_dump())
    db.add(promo)
    db.commit()
    db.refresh(promo)
    return promo


def update_promo(db: Session, promo_id: int, data: PromoUpdate) -> Promo:
    promo = get_promo(db, promo_id)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(promo, key, value)
    db.commit()
    db.refresh(promo)
    return promo


def toggle_promo(db: Session, promo_id: int) -> Promo:
    promo = get_promo(db, promo_id)
    promo.is_active = not promo.is_active
    db.commit()
    db.refresh(promo)
    return promo


def delete_promo(db: Session, promo_id: int) -> None:
    db.delete(get_promo(db, promo_id))
    db.commit()
