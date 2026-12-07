"""
نقطه ورود اصلی FastAPI — Notif Shop API v2

معماری: هر قابلیت یک «اپ» مستقل در app/apps دارد (auth, users, products, ...).
هر اپ شامل: models / schemas / service / router / tests / README.md
"""
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.db.init_db import init_database, seed_data
from app.db.session import SessionLocal

# مسیرهای API — فقط routerهای رسمی هر اپ اینجا ثبت می‌شوند
from app.apps.auth.router import router as auth_router
from app.apps.users.router import router as users_router
from app.apps.products.router import router as products_router, categories_router
from app.apps.orders.router import router as orders_router
from app.apps.banners.router import router as banners_router
from app.apps.promos.router import router as promos_router
from app.apps.blog.router import router as blog_router
from app.apps.crm.router import router as crm_router
from app.apps.dashboard.router import router as dashboard_router
from app.apps.seo.router import router as seo_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """در زمان استارت: جدول‌ها و داده‌های اولیه (در صورت در دسترس بودن دیتابیس)."""
    try:
        init_database()
        db = SessionLocal()
        try:
            seed_data(db)
        finally:
            db.close()
        print("✅ دیتابیس آماده است")
    except Exception as exc:  # دیتابیس در دسترس نیست — اپ با /health اطلاع می‌دهد
        print(f"⚠️ اتصال به دیتابیس برقرار نشد: {exc}")
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── CORS ───
_wildcard = settings.CORS_ORIGINS == ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=not _wildcard,  # "*" با credentials مجاز نیست
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── فایل‌های استاتیک (آپلودها) ───
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# ─── ثبت روترهای همه اپ‌ها ───
for router in (
    auth_router, users_router, products_router, categories_router,
    orders_router, banners_router, promos_router, blog_router,
    crm_router, dashboard_router, seo_router,
):
    app.include_router(router, prefix=settings.API_V1_PREFIX)


@app.get("/", summary="ریشه سرویس")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": "/docs",
        "api": settings.API_V1_PREFIX,
    }


@app.get("/health", summary="سلامت سرویس + دیتابیس")
def health():
    """وضعیت واقعی اتصال دیتابیس را گزارش می‌دهد (برای Docker healthcheck)."""
    from sqlalchemy import text
    from app.db.session import engine

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        db_status = "ok"
    except Exception:
        db_status = "unavailable"
    return {"status": "ok", "database": db_status}
