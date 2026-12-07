"""
وابستگی‌های مشترک FastAPI (Dependency Injection):
استخراج کاربر جاری از Bearer token و الزام نقش ادمین.
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.db.session import get_db

# HTTPBearer باعث می‌شود در /docs دکمه Authorize هم ظاهر شود
bearer_scheme = HTTPBearer(auto_error=True)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
):
    """کاربر لاگین‌شده را از توکن JWT برمی‌گرداند؛ در صورت مشکل 401 می‌دهد."""
    payload = decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="توکن نامعتبر یا منقضی شده است")

    # ایمپورت lazy تا چرخه ایمپورت بین core و apps پیش نیاید
    from app.apps.users.models import User

    user = db.query(User).filter(User.id == int(payload.get("sub", 0))).first()
    if not user or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="کاربر یافت نشد یا غیرفعال است")
    return user


def get_admin_user(user=Depends(get_current_user)):
    """فقط کاربران ادمین به endpointهای مدیریتی دسترسی دارند."""
    if not user.is_admin:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="دسترسی ادمین لازم است")
    return user
