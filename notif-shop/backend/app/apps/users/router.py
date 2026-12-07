"""API مدیریت کاربران — همه endpointها فقط برای ادمین."""
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.db.session import get_db
from app.apps.users import service
from app.apps.users.schemas import UserCreate, UserUpdate, UserResponse

router = APIRouter(prefix="/users", tags=["کاربران"])


@router.get("", response_model=list[UserResponse], summary="لیست کاربران")
def list_users(
    role: Optional[str] = Query(None, description="فیلتر بر اساس نقش"),
    search: Optional[str] = Query(None, description="جستجو در نام/ایمیل/موبایل"),
    _: object = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return service.list_users(db, role=role, search=search)


@router.get("/{user_id}", response_model=UserResponse, summary="مشاهده کاربر")
def get_user(user_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.get_user(db, user_id)


@router.post("", response_model=UserResponse, status_code=201, summary="ایجاد کاربر")
def create_user(data: UserCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_user(db, data)


@router.put("/{user_id}", response_model=UserResponse, summary="ویرایش کاربر")
def update_user(user_id: int, data: UserUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_user(db, user_id, data)


@router.patch("/{user_id}/toggle", summary="فعال/غیرفعال‌سازی کاربر")
def toggle_user(user_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    user = service.toggle_user(db, user_id)
    return {"id": user.id, "is_active": user.is_active}


@router.delete("/{user_id}", summary="حذف کاربر (غیر ادمین)")
def delete_user(user_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_user(db, user_id)
    return {"message": "کاربر حذف شد"}
