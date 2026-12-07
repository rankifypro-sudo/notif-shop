"""اسکیماهای کاربران (Pydantic v2)."""
from typing import Optional
from pydantic import BaseModel, ConfigDict, field_validator

from app.apps.users.models import VALID_ROLES


class UserCreate(BaseModel):
    full_name: str
    email: str
    phone: Optional[str] = None
    password: str
    role: str = "customer"
    is_active: bool = True

    @field_validator("role")
    @classmethod
    def role_must_be_valid(cls, v: str) -> str:
        if v not in VALID_ROLES:
            raise ValueError(f"نقش نامعتبر است. نقش‌های مجاز: {', '.join(VALID_ROLES)}")
        return v

    @field_validator("password")
    @classmethod
    def password_min_len(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("رمز عبور حداقل ۶ کاراکتر باشد")
        return v


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None  # فقط در صورت تغییر ارسال شود

    @field_validator("role")
    @classmethod
    def role_must_be_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_ROLES:
            raise ValueError(f"نقش نامعتبر است. نقش‌های مجاز: {', '.join(VALID_ROLES)}")
        return v


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    phone: Optional[str] = None
    role: str
    is_active: bool
    is_admin: bool
