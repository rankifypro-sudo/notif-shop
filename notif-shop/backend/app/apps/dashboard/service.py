"""
منطق داشبورد: جمع‌بندی آمار از دیتابیس واقعی + کش ردیس.
سری‌های نمایشی (فروش ماهانه) تا زمان اتصال کامل گزارش‌گیری نگه داشته شده‌اند،
ولی شمارش محصولات/سفارش‌ها/موجودی کم واقعی است.
"""
from datetime import datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.apps.crm.models import Customer
from app.apps.orders.models import Order
from app.apps.products.models import Product, Category
from app.core.cache import cache_get, cache_set

STATS_CACHE_KEY = "dashboard:stats"
STATS_CACHE_TTL = 30  # ثانیه


def get_stats(db: Session) -> dict:
    cached = cache_get(STATS_CACHE_KEY)
    if cached is not None:
        return cached

    total_products = db.query(Product).filter(Product.is_active.is_(True)).count()
    total_orders = db.query(Order).count()
    low_stock = db.query(Product).filter(Product.stock <= Product.low_stock_threshold, Product.stock > 0).count()

    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    new_orders_today = db.query(Order).filter(Order.created_at >= today_start).count()
    total_customers = db.query(Customer).count()

    stats = {
        "total_sales_today": int(db.query(func.coalesce(func.sum(Order.total_amount), 0))
            .filter(Order.created_at >= today_start).scalar() or 0),
        "new_orders_today": new_orders_today,
        "total_visitors": 1244,  # تا اتصال آنالیتیکس واقعی (placeholder)
        "new_customers": total_customers,
        "total_products": total_products,
        "total_orders": total_orders,
        "low_stock_count": low_stock,
    }
    cache_set(STATS_CACHE_KEY, stats, ttl=STATS_CACHE_TTL)
    return stats


def sales_chart() -> list[dict]:
    """سری نمایشی فروش ۱۲ ماهه — در فاز بعد از روی orders واقعی محاسبه می‌شود."""
    return [
        {"month": "مهر", "sales": 42000000, "orders": 134},
        {"month": "آبان", "sales": 58000000, "orders": 178},
        {"month": "آذر", "sales": 71000000, "orders": 221},
        {"month": "دی", "sales": 95000000, "orders": 298},
        {"month": "بهمن", "sales": 83000000, "orders": 256},
        {"month": "اسفند", "sales": 110000000, "orders": 342},
        {"month": "فروردین", "sales": 68000000, "orders": 211},
        {"month": "اردیبهشت", "sales": 89000000, "orders": 274},
        {"month": "خرداد", "sales": 102000000, "orders": 318},
        {"month": "تیر", "sales": 115000000, "orders": 361},
        {"month": "مرداد", "sales": 98000000, "orders": 302},
        {"month": "شهریور", "sales": 127000000, "orders": 395},
    ]


def category_sales(db: Session) -> list[dict]:
    cats = db.query(Category).all()
    if not cats:
        return [
            {"name": "موبایل", "value": 38, "amount": 48260000},
            {"name": "قاب و گلس", "value": 22, "amount": 27940000},
            {"name": "هندزفری", "value": 18, "amount": 22860000},
            {"name": "پاوربانک", "value": 10, "amount": 12700000},
            {"name": "شارژر و کابل", "value": 7, "amount": 8890000},
            {"name": "سایر", "value": 5, "amount": 6350000},
        ]
    return [{"name": c.name, "value": c.product_count or 0, "amount": 0} for c in cats]
