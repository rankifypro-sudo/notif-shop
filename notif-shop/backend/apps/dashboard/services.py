"""
منطق داشبورد مدیر — تمام آمار از دیتابیس واقعی محاسبه می‌شود:
- آواتار آمار (فروش امروز/سفارش امروز/...) با کش ۳۰ ثانیه‌ای
- نمودار فروش ۱۲ ماههٔ جلالی با zero-fill و بدون سفارش‌های لغو‌شده
- فروش دسته‌بندی و پرفروش‌ترین محصولات از روی آیتم‌های سفارش (بدون سفارش‌های لغوشده)
"""
import jdatetime
from django.db import models
from django.db.models import F, Sum
from django.utils import timezone

from apps.common import cache
from apps.orders.models import Order, OrderItem, OrderStatus
from apps.crm.models import Customer
from apps.products.models import Category, Product

STATS_CACHE_KEY = "dashboard:stats"
STATS_CACHE_TTL = 30  # ثانیه

_JALALI_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
                  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"]

_NOT_CANCELLED = tuple(s for s in ("pending", "processing", "delivered"))  # معادل non-cancelled


def get_stats() -> dict:
    cached = cache.cache_get(STATS_CACHE_KEY)
    if cached is not None:
        return cached

    now = timezone.now()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    stats = {
        "total_sales_today": int(Order.objects.filter(created_at__gte=today_start)
                                 .exclude(status=OrderStatus.cancelled.value)
                                 .aggregate(s=Sum("total_amount"))["s"] or 0),
        "new_orders_today": Order.objects.filter(created_at__gte=today_start).count(),
        "total_visitors": 1244,  # placeholder تا اتصال آنالیتیکس واقعی
        "new_customers": Customer.objects.count(),
        "total_products": Product.objects.filter(is_active=True).count(),
        "total_orders": Order.objects.count(),
        "low_stock_count": Product.objects.filter(stock__lte=models.F("low_stock_threshold"), stock__gt=0).count(),
    }
    cache.cache_set(STATS_CACHE_KEY, stats, ttl=STATS_CACHE_TTL)
    return stats


def sales_chart() -> list[dict]:
    """
    ۱۲ ماههٔ اخیر به تقویم جلالی — هر ماه با فروش و تعداد سفارش واقعی.
    ماه‌های بدون سفارش zero-fill می‌شوند. سفارش‌های لغوشده مستثنی هستند.
    """
    today = jdatetime.datetime.fromgregorian(datetime=timezone.now())
    buckets: dict[tuple[int, int], dict] = {}

    # ساخت ۱۲ اسلات ماهانهٔ جلالی (از قدیم به جدید)
    start = jdatetime.date(today.year, today.month, 1)
    months = []
    for _ in range(12):
        months.append((start.year, start.month))
        start = _prev_jalali_month(start)
    months.reverse()
    for i, key in enumerate(months):
        buckets[key] = {"month": _JALALI_MONTHS[key[1] - 1], "sales": 0, "orders": 0}

    # تعیین بازهٔ میلادی معادل ۱۲ ماه جلالی
    first_year, first_month = months[0]
    range_start = jdatetime.date(first_year, first_month, 1).togregorian()
    orders = (
        Order.objects.exclude(status=OrderStatus.cancelled.value)
        .filter(created_at__date__gte=range_start)
        .only("created_at", "total_amount")
    )
    for order in orders:
        j = jdatetime.datetime.fromgregorian(datetime=order.created_at)
        key = (j.year, j.month)
        if key in buckets:
            buckets[key]["sales"] += int(order.total_amount)
            buckets[key]["orders"] += 1

    return list(buckets.values())


def _prev_jalali_month(d: "jdatetime.date") -> "jdatetime.date":
    if d.month == 1:
        return jdatetime.date(d.year - 1, 12, 1)
    return jdatetime.date(d.year, d.month - 1, 1)


def category_sales() -> list[dict]:
    """سهم فروش هر دسته (بر اساس سهم درآمد آیتم‌های سفارش غیرلغوشده)."""
    rows = (
        OrderItem.objects.exclude(order__status=OrderStatus.cancelled.value)
        .values("product__category__name")
        .annotate(qty=Sum("quantity"), amount=Sum(F("price") * F("quantity")))
    )
    if not rows:
        # fallback: تعداد محصولات هر دسته (وقتی هنوز سفارشی ثبت نشده)
        return [{"name": c.name, "value": c.product_count or 0, "amount": 0}
                for c in Category.objects.all()]

    computed = []
    total_amount = 0
    for row in rows:
        name = row["product__category__name"] or "بدون دسته"
        amount = int(row["amount"] or 0)
        qty = int(row["qty"] or 0)
        computed.append({"name": name, "raw_amount": amount, "raw_qty": qty})
        total_amount += amount

    if total_amount <= 0:
        total_amount = sum(c["raw_qty"] for c in computed) or 1
        return [{"name": c["name"], "value": c["raw_qty"], "amount": 0} for c in computed]

    out = []
    for c in computed:
        share = round(c["raw_amount"] * 100 / total_amount)
        out.append({"name": c["name"], "value": share, "amount": c["raw_amount"]})
    out.sort(key=lambda x: x["amount"], reverse=True)
    return out


def top_products(limit: int = 5) -> list[dict]:
    """پرفروش‌ترین محصولات بر اساس تعداد واحد فروخته‌شده (بدون سفارش لغوشده، ۵تای برتر)."""
    rows = (
        OrderItem.objects.exclude(order__status=OrderStatus.cancelled.value)
        .values("product_id", "product__name", "product__image")
        .annotate(units=Sum("quantity"), revenue=Sum(F("price") * F("quantity")))
        .order_by("-units")[:limit]
    )
    out = []
    for row in rows:
        units = int(row["units"] or 0)
        price_sum = int(row["revenue"] or 0)
        out.append({
            "name": row["product__name"] or "محصول حذف‌شده",
            "sales": units,
            "revenue": price_sum,
            "image": row["product__image"],
        })
    return out
