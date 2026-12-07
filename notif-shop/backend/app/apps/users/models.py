"""مدل کاربران — هم ادمین‌ها و هم مشتریان عادی."""
from sqlalchemy import Boolean, Column, String
from app.db.base import Base, TimestampMixin

# نقش‌های مجاز سیستم (هم‌راستا با پنل مدیریت فرانت)
VALID_ROLES = ["super_admin", "admin", "editor", "marketer", "support", "customer"]
ADMIN_ROLES = {"super_admin", "admin"}


class User(Base, TimestampMixin):
    __tablename__ = "users"

    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="customer", nullable=False)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
