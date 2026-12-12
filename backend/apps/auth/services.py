"""
منطق احراز هویت — ساخت و اعتبارسنجی JWT با PyJWT (الگوریتم HS256 با SECRET_KEY پروژه).
رمز عبورها با هش‌کننده‌های پیش‌فرض جنگو (PBKDF2) هش می‌شوند.
"""
from datetime import datetime, timezone

import secrets

import jwt
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password

# هش جعلی برای مقایسهٔ زمانی یکنواخت وقتی کاربر وجود ندارد (جلوگیری از user enumeration با timing)
_DUMMY_HASH = make_password(secrets.token_urlsafe(24))


def hash_password(raw_password: str) -> str:
    """هش کردن رمز عبور خام."""
    return make_password(raw_password)


def verify_password(raw_password: str, hashed_password: str | None) -> bool:
    """بررسی تطابق رمز خام با هش ذخیره‌شده؛ در خطا False (بدون کرش).

    اگر کاربر وجود ندارد، به‌جای پرش از هش‌کردن، با هش جعلی مقایسه می‌شود
    تا تفاوت زمانی قابل سوءاستفاده نباشد.
    """
    try:
        return check_password(raw_password, hashed_password or _DUMMY_HASH)
    except Exception:
        return False


def create_access_token(user_id) -> str:
    """ساخت JWT با subject = شناسهٔ کاربر (همان قرارداد نسخهٔ قبلی: sub + exp)."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iat": int(now.timestamp()),
        "exp": int(now.timestamp()) + settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> dict | None:
    """بازکردن JWT؛ در صورت نامعتبر بودن None برمی‌گرداند."""
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
    except Exception:
        return None
