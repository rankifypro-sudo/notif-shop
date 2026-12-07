"""منطق احراز هویت: بررسی ایمیل/رمز و ساخت JWT."""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.apps.users.models import User
from app.core.security import create_access_token, verify_password


def authenticate(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        # پیام یکسان برای ایمیل و رمز اشتباه → جلوگیری از user enumeration
        raise HTTPException(status_code=401, detail="ایمیل یا رمز عبور اشتباه است")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="حساب شما غیرفعال شده است")
    return user


def issue_token(user: User) -> str:
    return create_access_token(user.id)
