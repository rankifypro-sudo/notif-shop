from sqlalchemy import Column, String, Integer, Boolean, Text, JSON
from .base import Base, TimestampMixin

class BlogPost(Base, TimestampMixin):
    __tablename__ = "blog_posts"
    title          = Column(String(255), nullable=False)
    slug           = Column(String(255), nullable=False, unique=True, index=True)
    excerpt        = Column(String(500), nullable=True)
    content        = Column(Text, nullable=True)
    image          = Column(String(500), nullable=True)
    image_alt      = Column(String(255), nullable=True)
    gallery        = Column(JSON, nullable=True)
    category       = Column(String(100), nullable=True)
    tags           = Column(JSON, nullable=True)
    read_time      = Column(String(20), nullable=True)
    views          = Column(Integer, default=0)
    is_published   = Column(Boolean, default=False)
    # SEO
    focus_keyword    = Column(String(100), nullable=True)
    meta_title       = Column(String(70), nullable=True)
    meta_description = Column(String(160), nullable=True)
    meta_keywords    = Column(String(500), nullable=True)
    canonical_url    = Column(String(500), nullable=True)
    og_title         = Column(String(100), nullable=True)
    og_description   = Column(String(200), nullable=True)
    og_image         = Column(String(500), nullable=True)
    robots_meta      = Column(String(100), default="index, follow")
    seo_score        = Column(Integer, default=0)

class BlogCategory(Base, TimestampMixin):
    __tablename__ = "blog_categories"
    name             = Column(String(100), nullable=False, unique=True)
    slug             = Column(String(100), nullable=False, unique=True)
    description      = Column(Text, nullable=True)
    meta_title       = Column(String(70), nullable=True)
    meta_description = Column(String(160), nullable=True)

class BlogTag(Base, TimestampMixin):
    __tablename__ = "blog_tags"
    name             = Column(String(100), nullable=False, unique=True)
    slug             = Column(String(100), nullable=False, unique=True)
    meta_title       = Column(String(70), nullable=True)
    meta_description = Column(String(160), nullable=True)
