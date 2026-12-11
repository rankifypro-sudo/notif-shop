"""
تنظیمات مرکزی پروژه — Notif Shop API v3 (جنگو)

همهٔ مقادیر حساس/محیطی از طریق متغیرهای محیطی (فایل .env در توسعه) خوانده می‌شوند.
در production حتماً SECRET_KEY و DATABASE_URL را در .env مقداردهی کنید.
"""
import json
import os
import socket
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")  # فقط در توسعه؛ در production متغیرها واقعی تزریق می‌شوند


def _env(key: str, default: str = "") -> str:
    return os.environ.get(key, default)


def _env_list(key: str, default):
    """پارس مقادیر لیستی از env: یا JSON array یا جداشده با کاما."""
    raw = os.environ.get(key)
    if not raw:
        return list(default)
    raw = raw.strip()
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, list):
            return parsed
    except json.JSONDecodeError:
        pass
    return [part.strip() for part in raw.split(",") if part.strip()]


# ─── عمومی ───
PROJECT_NAME = "Notif Shop API"
VERSION = "3.0.0"
API_V1_PREFIX = "/api/v1"

SECRET_KEY = _env("SECRET_KEY", "change-this-secret-key-in-production")
DEBUG = _env("DEBUG", "false").lower() in ("1", "true", "yes", "on")
ALLOWED_HOSTS = _env_list("ALLOWED_HOSTS", ["*"])

# ─── زمان/زبان ───
LANGUAGE_CODE = "fa-ir"
TIME_ZONE = "Asia/Tehran"
USE_TZ = True
USE_I18N = False

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"
TEMPLATES = []  # این سرویس API خالص است — هیچ تمپلیتی رندر نمی‌شود
# مسیرهای API بدون اسلش پایانی‌اند (قرارداد فرانت) — تغییرمسیر اسلش ممنوع
APPEND_SLASH = False
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

# ─── دیتابیس (پیش‌فرض sqlite برای توسعه؛ در داکر PostgreSQL) ───
def _parse_database_url(url: str) -> dict:
    url = (url or "").strip()
    if not url or url.startswith("sqlite"):
        # sqlite:///db.sqlite3 (نسبی به ریشه پروژه) | sqlite:///:memory: | sqlite://
        path = url.split("///", 1)[-1] if "///" in url else "db.sqlite3"
        if not path:
            path = "db.sqlite3"
        if path == ":memory:":
            name = ":memory:"
        elif os.path.isabs(path):
            name = path
        else:
            name = str(BASE_DIR / path)
        return {"ENGINE": "django.db.backends.sqlite3", "NAME": name,
                "OPTIONS": {"timeout": 20}}
    # postgres:// | postgresql:// | postgresql+psycopg://
    cleaned = url.replace("postgresql+psycopg://", "postgresql://", 1).replace("postgres://", "postgresql://", 1)
    p = urlparse(cleaned)
    return {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": (p.path or "/notif_shop").lstrip("/"),
        "USER": p.username or "notif",
        "PASSWORD": p.password or "notif",
        "HOST": p.hostname or "localhost",
        "PORT": str(p.port or 5432),
        "CONN_MAX_AGE": 60,
        "CONN_HEALTH_CHECKS": True,
        "OPTIONS": {"connect_timeout": 5},
    }


DATABASES = {"default": _parse_database_url(_env("DATABASE_URL", "sqlite:///db.sqlite3"))}

# ─── کش (Redis اختیاری؛ در صورت عدم دسترسی به‌طور خودکار حافظه محلی استفاده می‌شود) ───
def _build_cache() -> dict:
    url = _env("REDIS_URL")
    if url:
        try:
            p = urlparse(url)
            with socket.create_connection((p.hostname or "127.0.0.1", p.port or 6379), timeout=1.5):
                pass
            return {"default": {"BACKEND": "django.core.cache.backends.redis.RedisCache",
                                "LOCATION": url}}
        except OSError:
            print("⚠️ Redis در دسترس نیست؛ کش با حافظه محلی (locmem) جایگزین شد")
    return {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache",
                        "LOCATION": "notif-locmem"}}


CACHES = _build_cache()
CACHE_DEFAULT_TTL = int(_env("CACHE_DEFAULT_TTL", "60"))  # ثانیه

# ─── اپ‌های پروژه (۱۰ اپ + مشترک‌ها) — بدون django.contrib.auth/admin ───
# ورود و مجوزها کاملاً سفارشی‌اند (apps.auth + apps.common) چون اپ «auth» نام اختصاصی پروژه است.
INSTALLED_APPS = [
    "rest_framework",
    "corsheaders",
    "django_filters",
    "apps.common",
    "apps.auth",
    "apps.users",
    "apps.products",
    "apps.orders",
    "apps.banners",
    "apps.promos",
    "apps.blog",
    "apps.crm",
    "apps.dashboard",
    "apps.seo",
    "apps.notifbot",
]

# ─── CORS ───
CORS_ORIGINS = _env_list("CORS_ORIGINS", ["*"])
CORS_ALLOW_ALL_ORIGINS = CORS_ORIGINS == ["*"]
if not CORS_ALLOW_ALL_ORIGINS:
    CORS_ALLOWED_ORIGINS = CORS_ORIGINS
CORS_ALLOW_CREDENTIALS = not CORS_ALLOW_ALL_ORIGINS  # «*» با credentials مجاز نیست
CORS_ALLOW_METHODS = ["*"]
CORS_ALLOW_HEADERS = ["*"]

# ─── DRF ───
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["apps.auth.authentication.JWTAuthentication"],
    # پیش‌فرض باز است؛ endpointهای مدیریتی خودشان IsAdminRole می‌گذارند (همان الگوی FastAPI)
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "EXCEPTION_HANDLER": "apps.common.exception.api_exception_handler",
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "UNAUTHENTICATED_USER": None,  # کاربر ناشناس None باشد تا چک مجوزها ساده بماند
}

# ─── آپلود فایل‌ها ───
MEDIA_ROOT = BASE_DIR / "uploads"
MAX_UPLOAD_SIZE_MB = int(_env("MAX_UPLOAD_SIZE_MB", "5"))
ALLOWED_UPLOAD_EXTENSIONS = ("jpg", "jpeg", "png", "webp")

# ─── احراز هویت (JWT) ───
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(_env("ACCESS_TOKEN_EXPIRE_MINUTES", str(60 * 24)))  # ۲۴ ساعت

# ─── کاربر ادمین پیش‌فرض (دستور manage.py seed_demo می‌سازد) ───
ADMIN_EMAIL = _env("ADMIN_EMAIL", "admin@notif-shop.ir")
ADMIN_PASSWORD = _env("ADMIN_PASSWORD", "admin123456")
ADMIN_FULL_NAME = _env("ADMIN_FULL_NAME", "ادمین نوتیف")

# ─── لاگ حداقلی ───
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "INFO"},
}

PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher",
]
