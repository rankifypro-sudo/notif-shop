from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.blog import BlogPost, BlogCategory, BlogTag
from app.schemas.blog import (
    BlogCreate, BlogUpdate, BlogResponse,
    BlogCategoryCreate, BlogCategoryResponse,
    BlogTagCreate, BlogTagResponse,
)
from app.services.seo_service import calculate_seo_score
import math

router = APIRouter(prefix="/blog", tags=["وبلاگ"])

# ━━━ Posts ━━━
@router.get("/posts", response_model=list[BlogResponse])
def list_posts(published_only: bool = False, db: Session = Depends(get_db)):
    q = db.query(BlogPost).order_by(BlogPost.created_at.desc())
    if published_only:
        q = q.filter(BlogPost.is_published == True)
    return q.all()

@router.get("/posts/{slug}", response_model=BlogResponse)
def get_post(slug: str, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.slug == slug).first()
    if not post:
        raise HTTPException(status_code=404, detail="نوشته یافت نشد")
    post.views += 1
    db.commit()
    return post

@router.post("/posts", response_model=BlogResponse, status_code=201)
def create_post(data: BlogCreate, db: Session = Depends(get_db)):
    if db.query(BlogPost).filter(BlogPost.slug == data.slug).first():
        raise HTTPException(status_code=400, detail="این اسلاگ قبلاً استفاده شده")
    post = BlogPost(**data.model_dump())
    # Auto SEO score
    seo = calculate_seo_score({
        "name": data.title, "slug": data.slug,
        "meta_title": data.meta_title or "", "meta_description": data.meta_description or "",
        "focus_keyword": data.focus_keyword or "", "full_description": data.content or "",
        "image": data.image or "", "gallery": data.gallery or [],
        "tags": data.tags or [], "canonical_url": data.canonical_url or "",
        "schema_brand": "", "og_title": data.og_title or "", "og_description": data.og_description or "",
    })
    post.seo_score = seo["seo_score"]
    db.add(post)
    db.commit()
    db.refresh(post)
    return post

@router.put("/posts/{post_id}", response_model=BlogResponse)
def update_post(post_id: int, data: BlogUpdate, db: Session = Depends(get_db)):
    post = db.query(BlogPost).get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="نوشته یافت نشد")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(post, k, v)
    # Recalculate SEO
    seo = calculate_seo_score({
        "name": post.title, "slug": post.slug,
        "meta_title": post.meta_title or "", "meta_description": post.meta_description or "",
        "focus_keyword": post.focus_keyword or "", "full_description": post.content or "",
        "image": post.image or "", "gallery": post.gallery or [],
        "tags": post.tags or [], "canonical_url": post.canonical_url or "",
        "schema_brand": "", "og_title": post.og_title or "", "og_description": post.og_description or "",
    })
    post.seo_score = seo["seo_score"]
    db.commit()
    db.refresh(post)
    return post

@router.delete("/posts/{post_id}")
def delete_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(BlogPost).get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="نوشته یافت نشد")
    db.delete(post)
    db.commit()
    return {"message": "نوشته حذف شد"}

# ━━━ Categories ━━━
@router.get("/categories", response_model=list[BlogCategoryResponse])
def list_blog_cats(db: Session = Depends(get_db)):
    return db.query(BlogCategory).all()

@router.post("/categories", response_model=BlogCategoryResponse, status_code=201)
def create_blog_cat(data: BlogCategoryCreate, db: Session = Depends(get_db)):
    cat = BlogCategory(**data.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat

@router.put("/categories/{cat_id}", response_model=BlogCategoryResponse)
def update_blog_cat(cat_id: int, data: BlogCategoryCreate, db: Session = Depends(get_db)):
    cat = db.query(BlogCategory).get(cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="دسته‌بندی یافت نشد")
    for k, v in data.model_dump().items():
        setattr(cat, k, v)
    db.commit()
    db.refresh(cat)
    return cat

@router.delete("/categories/{cat_id}")
def delete_blog_cat(cat_id: int, db: Session = Depends(get_db)):
    cat = db.query(BlogCategory).get(cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="دسته‌بندی یافت نشد")
    db.delete(cat)
    db.commit()
    return {"message": "دسته‌بندی حذف شد"}

# ━━━ Tags ━━━
@router.get("/tags", response_model=list[BlogTagResponse])
def list_blog_tags(db: Session = Depends(get_db)):
    return db.query(BlogTag).all()

@router.post("/tags", response_model=BlogTagResponse, status_code=201)
def create_blog_tag(data: BlogTagCreate, db: Session = Depends(get_db)):
    tag = BlogTag(**data.model_dump())
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return tag

@router.delete("/tags/{tag_id}")
def delete_blog_tag(tag_id: int, db: Session = Depends(get_db)):
    tag = db.query(BlogTag).get(tag_id)
    if not tag:
        raise HTTPException(status_code=404, detail="برچسب یافت نشد")
    db.delete(tag)
    db.commit()
    return {"message": "برچسب حذف شد"}
