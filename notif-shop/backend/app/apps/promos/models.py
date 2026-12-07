"""مدل پروموشن — کارت‌های تبلیغاتی فروشگاه با تایمر و افکت ورودی."""
from sqlalchemy import Boolean, Column, Integer, String
from app.db.base import Base, TimestampMixin


class Promo(Base, TimestampMixin):
    __tablename__ = "promos"

    title = Column(String(255), nullable=False)
    subtitle = Column(String(255), nullable=True)
    tag = Column(String(50), nullable=True)
    cta_text = Column(String(100), nullable=True)
    cta_link = Column(String(500), nullable=True)
    image = Column(String(500), nullable=True)
    image_alt = Column(String(255), nullable=True)

    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

    # ظاهر (کلاس‌های Tailwind)
    bg_gradient = Column(String(200), default="from-teal-900 via-teal-800 to-teal-900")
    title_color = Column(String(200), default="from-yellow-300 via-orange-300 to-yellow-200")
    enter_effect = Column(String(100), default="-translate-x-32")

    # تایمر
    show_timer = Column(Boolean, default=False)
    timer_hours = Column(Integer, default=7)
    duration = Column(Integer, default=5)
