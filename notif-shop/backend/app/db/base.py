"""
کلاس پایه مدل‌ها (SQLAlchemy 2.x Declarative) + میکسین متادیتای مشترک.
همه مدل‌های پروژه از این Base ارث می‌برند تا create_all و relationshipها یکجا مدیریت شوند.
"""
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    """شناسه خودکار + زمان ایجاد/به‌روزرسانی برای همه جداول."""

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
