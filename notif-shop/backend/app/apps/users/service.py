"""منطق کسب‌وکار کاربران — Routerها فقط HTTP را می‌شناسند، اینجا تصمیم‌گیری انجام می‌شود."""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.apps.users.models import ADMIN_ROLES, User
from app.apps.users.schemas import UserCreate, UserUpdate
from app.core.security import hash_password


def list_users(db: Session, role: str | None = None, search: str | None = None) -> list[User]:
    q = db.query(User)
    if role:
        if role in ADMIN_ROLES:
            q = q.filter(User.is_admin.is_(True))
        else:
            q = q.filter(User.role == role)
    if search:
        like = f"%{search}%"
        q = q.filter((User.full_name.ilike(like)) | (User.email.ilike(like)) | (User.phone.ilike(like)))
    return q.order_by(User.created_at.desc()).all()


def get_user(db: Session, user_id: int) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="کاربر یافت نشد")
    return user


def create_user(db: Session, data: UserCreate) -> User:
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="این ایمیل قبلاً ثبت شده است")
    user = User(
        full_name=data.full_name,
        email=data.email,
        phone=data.phone,
        role=data.role,
        hashed_password=hash_password(data.password),
        is_active=data.is_active,
        is_admin=data.role in ADMIN_ROLES,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def update_user(db: Session, user_id: int, data: UserUpdate) -> User:
    user = get_user(db, user_id)
    payload = data.model_dump(exclude_unset=True)
    if "password" in payload and payload["password"]:
        user.hashed_password = hash_password(payload.pop("password"))
    else:
        payload.pop("password", None)
    if "role" in payload:
        user.is_admin = payload["role"] in ADMIN_ROLES
    for key, value in payload.items():
        setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return user


def toggle_user(db: Session, user_id: int) -> User:
    user = get_user(db, user_id)
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user


def delete_user(db: Session, user_id: int) -> None:
    user = get_user(db, user_id)
    if user.is_admin:
        raise HTTPException(status_code=403, detail="کاربران ادمین را نمی‌توان حذف کرد")
    db.delete(user)
    db.commit()
