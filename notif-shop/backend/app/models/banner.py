from sqlalchemy import Column, String, Integer, Boolean, Text
from .base import Base, TimestampMixin

class Banner(Base, TimestampMixin):
    __tablename__ = "banners"

    # ─── Basic ───
    title       = Column(String(255), nullable=False)
    subtitle    = Column(String(255), nullable=True)   # زیرعنوان
    image       = Column(String(500), nullable=False)  # آدرس تصویر
    link        = Column(String(500), nullable=True)   # لینک هدف
    placement   = Column(String(50),  nullable=False, default="hero")
    # placements: hero | sidebar_left | sidebar_right | promo
    sort_order  = Column(Integer, default=0)
    is_active   = Column(Boolean, default=True)

    # ─── SEO ───
    alt_text    = Column(String(255), nullable=True)   # Alt برای SEO
    description = Column(Text,        nullable=True)   # توضیح برای SEO

    # ─── Stats ───
    clicks      = Column(Integer, default=0)
    impressions = Column(Integer, default=0)
