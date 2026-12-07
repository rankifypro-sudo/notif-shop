"""مدل بنر — تصویر، جایگاه نمایش، ترتیب و آمار کلیک/نمایش."""
from sqlalchemy import Boolean, Column, Integer, String, Text
from app.db.base import Base, TimestampMixin


class Banner(Base, TimestampMixin):
    __tablename__ = "banners"

    title = Column(String(255), nullable=False)
    subtitle = Column(String(255), nullable=True)
    image = Column(String(500), nullable=False)
    link = Column(String(500), nullable=True)
    # جایگاه‌ها: hero | sidebar | promo
    placement = Column(String(50), nullable=False, default="hero")
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    # سئو
    alt_text = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)

    # آمار
    clicks = Column(Integer, default=0)
    impressions = Column(Integer, default=0)
