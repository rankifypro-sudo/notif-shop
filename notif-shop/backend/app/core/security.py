"""
هش رمز عبور و مدیریت توکن‌های JWT — فقط توابع خالص، بدون وابستگی به دیتابیس.
"""
from datetime import datetime, timedelta, timezone
from typing import Any
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.core.config import settings

# رمز عبورها با bcrypt هش می‌شوند؛ متن خام هیچ‌گاه در دیتابیس ذخیره نمی‌شود.
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """هش کردن رمز عبور خام."""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """بررسی تطابق رمز خام با هش ذخیره‌شده."""
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # هش خراب/نامعتبر → به‌جای کرش، لاگین رد می‌شود
        return False


def create_access_token(subject: Any, expires_delta: timedelta | None = None) -> str:
    """ساخت JWT با subject دلخواه (مثلاً id کاربر)."""
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {"sub": str(subject), "exp": expire}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> dict | None:
    """بازکردن JWT؛ در صورت نامعتبر بودن None برمی‌گرداند."""
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
