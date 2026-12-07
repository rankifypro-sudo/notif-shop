from pydantic import BaseModel, Field
from typing import Optional

class BlogCreate(BaseModel):
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: Optional[str] = None
    image: Optional[str] = None
    image_alt: Optional[str] = None
    gallery: Optional[list[str]] = None
    category: Optional[str] = None
    tags: Optional[list[str]] = None
    read_time: Optional[str] = None
    is_published: bool = False
    # SEO
    focus_keyword: Optional[str] = Field(None, max_length=100)
    meta_title: Optional[str] = Field(None, max_length=70)
    meta_description: Optional[str] = Field(None, max_length=160)
    meta_keywords: Optional[str] = None
    canonical_url: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    og_image: Optional[str] = None
    robots_meta: str = "index, follow"

class BlogUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    image: Optional[str] = None
    image_alt: Optional[str] = None
    gallery: Optional[list[str]] = None
    category: Optional[str] = None
    tags: Optional[list[str]] = None
    read_time: Optional[str] = None
    is_published: Optional[bool] = None
    focus_keyword: Optional[str] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    canonical_url: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    og_image: Optional[str] = None
    robots_meta: Optional[str] = None

class BlogResponse(BlogCreate):
    id: int
    views: int
    seo_score: int
    class Config:
        from_attributes = True

class BlogCategoryCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

class BlogCategoryResponse(BlogCategoryCreate):
    id: int
    class Config:
        from_attributes = True

class BlogTagCreate(BaseModel):
    name: str
    slug: str
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

class BlogTagResponse(BlogTagCreate):
    id: int
    class Config:
        from_attributes = True
