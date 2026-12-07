"""API وبلاگ — نوشته‌ها + دسته‌بندی نوشته + برچسب نوشته (همگی زیر /api/v1/blog)."""
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.db.session import get_db
from app.apps.blog import service
from app.apps.blog.schemas import (
    BlogCategoryCreate, BlogCategoryResponse, BlogCreate, BlogResponse,
    BlogTagCreate, BlogTagResponse, BlogUpdate,
)

router = APIRouter(prefix="/blog", tags=["وبلاگ"])


# ─────────────────────────── نوشته‌ها ───────────────────────────
@router.get("/posts", response_model=list[BlogResponse], summary="لیست نوشته‌ها")
def list_posts(
    published_only: bool = False,
    search: Optional[str] = Query(None, description="جستجو در عنوان"),
    db: Session = Depends(get_db),
):
    return service.list_posts(db, published_only=published_only, search=search)


@router.get("/posts/slug/{slug}", response_model=BlogResponse, summary="مشاهده نوشته با اسلاگ")
def get_post_by_slug(slug: str, db: Session = Depends(get_db)):
    return service.get_post_by_slug(db, slug, count_view=True)


@router.get("/posts/{post_id}", response_model=BlogResponse, summary="مشاهده نوشته با شناسه")
def get_post(post_id: int, db: Session = Depends(get_db)):
    return service.get_post(db, post_id)


@router.post("/posts", response_model=BlogResponse, status_code=201, summary="ایجاد نوشته")
def create_post(data: BlogCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_post(db, data)


@router.put("/posts/{post_id}", response_model=BlogResponse, summary="ویرایش نوشته")
def update_post(post_id: int, data: BlogUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_post(db, post_id, data)


@router.delete("/posts/{post_id}", summary="حذف نوشته")
def delete_post(post_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_post(db, post_id)
    return {"message": "نوشته حذف شد"}


# ─────────────────────────── دسته‌بندی نوشته ───────────────────────────
@router.get("/categories", response_model=list[BlogCategoryResponse], summary="لیست دسته‌بندی نوشته‌ها")
def list_categories(db: Session = Depends(get_db)):
    return service.list_categories(db)


@router.post("/categories", response_model=BlogCategoryResponse, status_code=201, summary="ایجاد دسته‌بندی")
def create_category(data: BlogCategoryCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_category(db, data)


@router.delete("/categories/{category_id}", summary="حذف دسته‌بندی")
def delete_category(category_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_category(db, category_id)
    return {"message": "دسته‌بندی حذف شد"}


# ─────────────────────────── برچسب نوشته ───────────────────────────
@router.get("/tags", response_model=list[BlogTagResponse], summary="لیست برچسب‌های نوشته")
def list_tags(db: Session = Depends(get_db)):
    return service.list_tags(db)


@router.post("/tags", response_model=BlogTagResponse, status_code=201, summary="ایجاد برچسب")
def create_tag(data: BlogTagCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_tag(db, data)


@router.delete("/tags/{tag_id}", summary="حذف برچسب")
def delete_tag(tag_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_tag(db, tag_id)
    return {"message": "برچسب حذف شد"}
