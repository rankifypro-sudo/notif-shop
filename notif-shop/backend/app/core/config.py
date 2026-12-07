"""
تنظیمات مرکزی پروژه — همه مقادیر از طریق متغیرهای محیطی (فایل .env) قابل تنظیم هستند.
در محیط production مقادیر حساس (SECRET_KEY، DATABASE_URL و ...) حتماً باید در .env مقداردهی شوند.
"""
from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent  # پوشه backend/


class Settings(BaseSettings):
    # ─── عمومی ───
    PROJECT_NAME: str = "Notif Shop API"
    VERSION: str = "2.0.0"
    API_V1_PREFIX: str = "/api/v1"

    # ─── دیتابیس (PostgreSQL در داکر) ───
    # نمونه حالت داکر:   postgresql+psycopg://notif:notif@db:5432/notif_shop
    # نمونه حالت محلی:  postgresql+psycopg://notif:notif@localhost:5432/notif_shop
    DATABASE_URL: str = "postgresql+psycopg://notif:notif@localhost:5432/notif_shop"

    # ─── ردیس (کش) ───
    REDIS_URL: str = "redis://localhost:6379/0"
    CACHE_DEFAULT_TTL: int = 60  # ثانیه

    # ─── امنیت / احراز هویت ───
    SECRET_KEY: str = "change-this-secret-key-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # ۲۴ ساعت

    # ─── کاربر ادمین پیش‌فرض (هنگام seed ساخته می‌شود) ───
    ADMIN_EMAIL: str = "admin@notif-shop.ir"
    ADMIN_PASSWORD: str = "admin123456"
    ADMIN_FULL_NAME: str = "ادمین نوتیف"

    # ─── آپلود فایل‌ها ───
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    MAX_UPLOAD_SIZE_MB: int = 5

    # ─── CORS ───
    # در production آدرس دقیق فرانت را بگذارید (مثلاً https://notif-shop.ir)
    CORS_ORIGINS: list[str] = ["*"]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    """تنظیمات را یک‌بار بخوان و کش کن (Singleton)."""
    return Settings()


settings = get_settings()
