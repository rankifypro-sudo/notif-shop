"""منطق کسب‌وکار وبلاگ — نوشته‌ها + دسته‌بندی‌ها + برچسب‌ها."""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.apps.blog.models import BlogCategory, BlogPost, BlogTag
from app.apps.blog.schemas import BlogCreate, BlogUpdate
from app.apps.seo.service import calculate_seo_score


# ─────────────────────────── نوشته‌ها ───────────────────────────
def list_posts(db: Session, published_only: bool = False, search: str | None = None) -> list[BlogPost]:
    q = db.query(BlogPost).order_by(BlogPost.created_at.desc())
    if published_only:
        q = q.filter(BlogPost.is_published.is_(True))
    if search:
        q = q.filter(BlogPost.title.ilike(f"%{search}%"))
    return q.all()


def get_post_by_slug(db: Session, slug: str, count_view: bool = True) -> BlogPost:
    post = db.query(BlogPost).filter(BlogPost.slug == slug).first()
    if not post:
        raise HTTPException(status_code=404, detail="نوشته یافت نشد")
    if count_view:
        post.views = (post.views or 0) + 1
        db.commit()
        db.refresh(post)
    return post


def get_post(db: Session, post_id: int) -> BlogPost:
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="نوشته یافت نشد")
    return post


def _apply_seo(post: BlogPost) -> None:
    result = calculate_seo_score({
        "name": post.title, "slug": post.slug,
        "content": post.content or "",
        "meta_title": post.meta_title or "", "meta_description": post.meta_description or "",
        "focus_keyword": post.focus_keyword or "",
        "image": post.image or "", "gallery": post.gallery or [],
        "tags": post.tags or [], "canonical_url": post.canonical_url or "",
        "og_title": post.og_title or "", "og_description": post.og_description or "",
        "schema_brand": post.category or "",
    })
    post.seo_score = result["seo_score"]


def create_post(db: Session, data: BlogCreate) -> BlogPost:
    if db.query(BlogPost).filter(BlogPost.slug == data.slug).first():
        raise HTTPException(status_code=400, detail="این اسلاگ قبلاً استفاده شده است")
    post = BlogPost(**data.model_dump())
    _apply_seo(post)
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


def update_post(db: Session, post_id: int, data: BlogUpdate) -> BlogPost:
    post = get_post(db, post_id)
    payload = data.model_dump(exclude_unset=True)
    if "slug" in payload and payload["slug"] != post.slug:
        if db.query(BlogPost).filter(BlogPost.slug == payload["slug"]).first():
            raise HTTPException(status_code=400, detail="این اسلاگ قبلاً استفاده شده است")
    for key, value in payload.items():
        setattr(post, key, value)
    _apply_seo(post)
    db.commit()
    db.refresh(post)
    return post


def delete_post(db: Session, post_id: int) -> None:
    db.delete(get_post(db, post_id))
    db.commit()


# ─────────────────────────── دسته‌بندی‌ها ───────────────────────────
def list_categories(db: Session) -> list[BlogCategory]:
    return db.query(BlogCategory).order_by(BlogCategory.id).all()


def create_category(db: Session, data) -> BlogCategory:
    if db.query(BlogCategory).filter((BlogCategory.slug == data.slug) | (BlogCategory.name == data.name)).first():
        raise HTTPException(status_code=400, detail="این دسته‌بندی قبلاً ثبت شده است")
    category = BlogCategory(**data.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def delete_category(db: Session, category_id: int) -> None:
    category = db.query(BlogCategory).filter(BlogCategory.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="دسته‌بندی یافت نشد")
    db.delete(category)
    db.commit()


# ─────────────────────────── برچسب‌ها ───────────────────────────
def list_tags(db: Session) -> list[BlogTag]:
    return db.query(BlogTag).order_by(BlogTag.id).all()


def create_tag(db: Session, data) -> BlogTag:
    if db.query(BlogTag).filter((BlogTag.slug == data.slug) | (BlogTag.name == data.name)).first():
        raise HTTPException(status_code=400, detail="این برچسب قبلاً ثبت شده است")
    tag = BlogTag(**data.model_dump())
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return tag


def delete_tag(db: Session, tag_id: int) -> None:
    tag = db.query(BlogTag).filter(BlogTag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="برچسب یافت نشد")
    db.delete(tag)
    db.commit()
