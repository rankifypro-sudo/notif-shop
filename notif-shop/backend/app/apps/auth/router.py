"""API احراز هویت: لاگین و اطلاعات کاربر جاری."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.apps.auth import service
from app.apps.auth.schemas import LoginRequest, MeResponse, TokenResponse, UserBrief

router = APIRouter(prefix="/auth", tags=["احراز هویت"])


@router.post("/login", response_model=TokenResponse, summary="ورود (ادمین/پرسنل)")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = service.authenticate(db, data.email, data.password)
    token = service.issue_token(user)
    return TokenResponse(access_token=token, user=UserBrief.model_validate(user))


@router.get("/me", response_model=MeResponse, summary="اطلاعات کاربر لاگین‌شده")
def me(user=Depends(get_current_user)):
    return MeResponse.model_validate(user)
