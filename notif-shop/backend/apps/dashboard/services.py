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
from apps.notifbot.models import Lead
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
        "total_visitors": PageView.objects.filter(
            created_at__gte=today_start
        ).values("session_key").distinct().count(),
        "visitors_30d": PageView.objects.filter(
            created_at__gte=now - timedelta(days=30)
        ).values("session_key").distinct().count(),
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


# ───────────────────────── اعلان‌های پنل مدیریت ─────────────────────────
NOTIF_SEEN_KEY = "notif_last_seen_at"


def _notif_last_seen():
    """آخرین باری که ادمین اعلان‌ها را دیده (ISO). اگر هیچ‌وقت → None."""
    from apps.common.models import SiteSetting
    try:
        row = SiteSetting.objects.filter(key=NOTIF_SEEN_KEY).only("value").first()
    except Exception:
        return None
    if row is None:
        return None
    raw = (row.value or {}).get("ts") if isinstance(row.value, dict) else row.value
    if isinstance(raw, str) and raw.strip():
        try:
            from django.utils.dateparse import parse_datetime
            dt = parse_datetime(raw)
            if dt is not None:
                if timezone.is_naive(dt):
                    dt = timezone.make_aware(dt, timezone.get_current_timezone())
                return dt
        except Exception:
            return None
    return None


def get_notifications(limit: int = 30) -> dict:
    """
    فید واقعی اعلان‌ها — بدون جدول اضافه؛ از دادهٔ زندهٔ دیتابیس ساخته می‌شود:
    سفارش‌های در انتظار + موجودی کم/صفر + سرنخ‌های جدید «فروشندهٔ بی‌نظیر».
    """
    items = []

    for o in Order.objects.filter(status=OrderStatus.pending.value).order_by("-created_at")[:10]:
        items.append({
            "id": f"order-{o.pk}",
            "type": "order",
            "title": f"سفارش جدید {o.order_number}",
            "body": f"{o.customer_name} — {int(o.total_amount):,} تومان",
            "at": o.created_at.isoformat(),
            "href": "/admin/orders",
        })

    for p in (Product.objects.filter(is_active=True, stock__lte=F("low_stock_threshold"))
              .order_by("stock")[:10]):
        items.append({
            "id": f"stock-{p.pk}",
            "type": "stock",
            "title": ("ناموجود: " if p.stock <= 0 else "موجودی کم: ") + (p.name or "محصول")[:60],
            "body": f"مانده: {p.stock} عدد",
            "at": p.updated_at.isoformat(),
            "href": "/admin/products",
        })

    for l in Lead.objects.filter(status="new").order_by("-created_at")[:10]:
        body = (l.note or l.phone or "").strip().replace("\n", " — ")
        items.append({
            "id": f"lead-{l.pk}",
            "type": "lead",
            "title": f"درخواست تماس: {l.name or l.phone or 'مشتری'}"[:80],
            "body": body[:140],
            "at": l.created_at.isoformat(),
            "href": "/admin/notifbot",
        })

    items.sort(key=lambda x: x["at"], reverse=True)
    items = items[:limit]

    last_seen = _notif_last_seen()
    if last_seen is None:
        unread = len(items)
    else:
        unread = 0
        for it in items:
            from django.utils.dateparse import parse_datetime
            dt = parse_datetime(it["at"])
            if dt is not None and timezone.is_naive(dt):
                dt = timezone.make_aware(dt, timezone.get_current_timezone())
            if dt is not None and dt > last_seen:
                unread += 1

    return {
        "items": items,
        "unread_count": unread,
        "last_seen": last_seen.isoformat() if last_seen else None,
    }


def mark_notifications_seen() -> dict:
    from apps.common.models import SiteSetting
    now = timezone.now().isoformat()
    SiteSetting.objects.update_or_create(
        key=NOTIF_SEEN_KEY,
        defaults={"value": {"ts": now}},
    )
    return {"ok": True, "last_seen": now}


# ───────────────────────── آنالیتیکس (بازدید + فروش دانه‌بندی‌شده) ─────────────────────────
import jdatetime
import re
from collections import defaultdict
from datetime import timedelta

from django.db.models import Avg, Count

from apps.common.exceptions import BusinessRuleError
from apps.dashboard.models import PageView

_SESSION_RE = re.compile(r"^[A-Za-z0-9_-]{8,64}$")
_FA_WEEKDAYS = ["دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه", "یکشنبه"]  # weekday(): Mon=0


def _clean_path(raw: str) -> str:
    path = (raw or "").strip().split("?")[0].split("#")[0]
    if not path.startswith("/"):
        path = "/" + path
    return path[:300] or "/"


def track_pageview(path: str, session: str, referrer: str = "") -> dict:
    path = _clean_path(path)
    if path.startswith(("/admin", "/api")):
        return {"ok": True, "skipped": True}
    if not _SESSION_RE.match((session or "").strip()):
        raise BusinessRuleError("شناسهٔ نشست نامعتبر است", 400)
    PageView.objects.create(path=path, session_key=session.strip(), referrer=(referrer or "")[:300])
    return {"ok": True}


def dwell_pageview(path: str, session: str, ms) -> dict:
    path = _clean_path(path)
    if path.startswith(("/admin", "/api")):
        return {"ok": True, "skipped": True}
    if not _SESSION_RE.match((session or "").strip()):
        raise BusinessRuleError("شناسهٔ نشست نامعتبر است", 400)
    try:
        ms = int(ms)
    except (TypeError, ValueError):
        raise BusinessRuleError("زمان نامعتبر است", 400)
    ms = max(0, min(ms, 7_200_000))  # حداکثر ۲ ساعت
    session = session.strip()
    row = PageView.objects.filter(path=path, session_key=session).order_by("-created_at").first()
    if row is None:
        PageView.objects.create(path=path, session_key=session, dwell_ms=ms)
        return {"ok": True, "created": True}
    if ms > row.dwell_ms:
        row.dwell_ms = ms
        row.save(update_fields=["dwell_ms"])
    return {"ok": True}


def analytics_overview(days: int = 30) -> dict:
    days = max(1, min(int(days or 30), 365))
    now = timezone.now()
    since = now - timedelta(days=days)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    rows = PageView.objects.filter(created_at__gte=since)
    visitors = rows.values("session_key").distinct().count()
    pageviews = rows.count()
    dwell_avg = int(rows.filter(dwell_ms__gt=0).aggregate(a=Avg("dwell_ms"))["a"] or 0)
    today_visitors = (
        PageView.objects.filter(created_at__gte=today_start)
        .values("session_key").distinct().count()
    )
    top = (
        rows.values("path")
        .annotate(views=Count("id"), visitors=Count("session_key", distinct=True), avg_ms=Avg("dwell_ms"))
        .order_by("-views")[:10]
    )
    return {
        "range_days": days,
        "visitors": visitors,
        "pageviews": pageviews,
        "today_visitors": today_visitors,
        "avg_dwell_ms": dwell_avg,
        "top_pages": [
            {
                "path": r["path"],
                "views": int(r["views"]),
                "visitors": int(r["visitors"]),
                "avg_dwell_ms": int(r["avg_ms"] or 0),
            }
            for r in top
        ],
    }


def _profit_map(range_start):
    """سود هر سفارش (فروش − هزینهٔ کالا) برای سفارش‌های غیرلغوشدهٔ بازهٔ داده‌شده.

    دو‌مرحله‌ای (بدون JOIN روی محصول) تا کالاهای حذف‌شده هم از دست نروند.
    """
    from apps.orders.models import OrderItem

    items = list(
        OrderItem.objects.exclude(order__status=OrderStatus.cancelled.value)
        .filter(order__created_at__date__gte=range_start)
        .values("order_id", "product_id", "price", "quantity")
    )
    if not items:
        return {}
    pids = {i["product_id"] for i in items if i["product_id"]}
    costs = {}
    if pids:
        for pid, cost in Product.objects.filter(pk__in=pids).values_list("id", "cost_price"):
            costs[pid] = int(cost or 0)
    profit = defaultdict(int)
    for i in items:
        rev = int(i["price"] or 0) * int(i["quantity"] or 0)
        cost = costs.get(i["product_id"], 0) * int(i["quantity"] or 0)
        profit[i["order_id"]] += rev - cost
    return dict(profit)


def sales_series(granularity: str = "month") -> dict:
    """فروش/سفارش/سود/میانگین سفارش + بازدیدکننده در هر bucket — صفر‌پر‌شدهٔ شمسی/میلادی."""
    if granularity not in ("day", "week", "month", "year"):
        raise BusinessRuleError("نوع دانه‌بندی نامعتبر است (day|week|month|year)", 400)

    now = timezone.now()
    today = now.date()
    today_j = jdatetime.date.fromgregorian(date=today)

    # ─── ساخت اسلات‌ها از قدیم به جدید ───
    slots = []  # (key, label, g_start, g_end)
    if granularity == "day":
        for i in range(13, -1, -1):
            d = today - timedelta(days=i)
            jd = jdatetime.date.fromgregorian(date=d)
            wd = _FA_WEEKDAYS[d.weekday()]
            slots.append((d.isoformat(), f"{wd} {jd.day} {_JALALI_MONTHS[jd.month - 1]}", d, d + timedelta(days=1)))
    elif granularity == "week":
        end = today + timedelta(days=1)  # نیمه‌باز
        for i in range(11, -1, -1):
            we = today + timedelta(days=1) - timedelta(days=7 * i)
            ws = we - timedelta(days=7)
            js, je = jdatetime.date.fromgregorian(date=ws), jdatetime.date.fromgregorian(date=we - timedelta(days=1))
            label = f"{js.day} {_JALALI_MONTHS[js.month - 1]} – {je.day} {_JALALI_MONTHS[je.month - 1]}"
            slots.append((ws.isoformat(), label, ws, we))
    elif granularity == "month":
        start = jdatetime.date(today_j.year, today_j.month, 1)
        months = []
        cursor = start
        for _ in range(12):
            months.append((cursor.year, cursor.month))
            cursor = _prev_jalali_month(cursor)
        months.reverse()
        for jy, jm in months:
            g0 = jdatetime.date(jy, jm, 1).togregorian()
            jn = jdatetime.date(jy + 1, 1, 1) if jm == 12 else jdatetime.date(jy, jm + 1, 1)
            slots.append((f"{jy}-{jm:02d}", f"{_JALALI_MONTHS[jm - 1]} {jy}", g0, jn.togregorian()))
    else:  # year
        for i in range(4, -1, -1):
            jy = today_j.year - i
            g0 = jdatetime.date(jy, 1, 1).togregorian()
            g1 = jdatetime.date(jy + 1, 1, 1).togregorian()
            slots.append((str(jy), str(jy), g0, g1))

    range_start = slots[0][2]
    orders = (
        Order.objects.exclude(status=OrderStatus.cancelled.value)
        .filter(created_at__date__gte=range_start, created_at__date__lt=slots[-1][3])
        .only("id", "created_at", "total_amount")
    )
    profit_map = _profit_map(range_start)

    buckets = {key: {"label": label, "sales": 0, "orders": 0, "profit": 0, "visitors": 0}
               for key, label, _s, _e in slots}
    slot_by_date = slots  # بازیابی سریع: برای هر تاریخ میلادی، اسلات منطبق را پیدا می‌کنیم

    def _slot_index(d):
        # اسلات‌ها مرتب‌اند؛ جستجوی خطی (حداکثر ۱۴)
        for idx, (_k, _l, s, e) in enumerate(slot_by_date):
            if s <= d < e:
                return idx
        return None

    for o in orders:
        idx = _slot_index(o.created_at.date())
        if idx is None:
            continue
        key = slots[idx][0]
        b = buckets[key]
        b["sales"] += int(o.total_amount)
        b["orders"] += 1
        b["profit"] += profit_map.get(o.id, 0)

    # بازدیدکننده‌های یکتای هر بازه (از روی session_key)
    for key, label, s, e in slots:
        b = buckets[key]
        b["visitors"] = (
            PageView.objects.filter(created_at__date__gte=s, created_at__date__lt=e)
            .values("session_key").distinct().count()
        )

    out = []
    for key, label, s, e in slots:
        b = buckets[key]
        out.append({
            "label": b["label"],
            "sales": int(b["sales"]),
            "orders": b["orders"],
            "profit": int(b["profit"]),
            "aov": (int(b["sales"]) // b["orders"]) if b["orders"] else 0,
            "visitors": int(b["visitors"]),
        })
    return {"granularity": granularity, "buckets": out}


def _month_kpis(g_start, g_end, profit_map):
    oqs = Order.objects.exclude(status=OrderStatus.cancelled.value).filter(
        created_at__date__gte=g_start, created_at__date__lt=g_end
    )
    sales = 0
    orders = 0
    profit = 0
    for o in oqs.only("id", "total_amount"):
        sales += int(o.total_amount)
        orders += 1
        profit += profit_map.get(o.id, 0)
    return {
        "sales": sales,
        "orders": orders,
        "profit": int(profit),
        "aov": (sales // orders) if orders else 0,
    }


def sales_compare() -> dict:
    """این ماه شمسی در برابر ماه قبل و همان ماهِ سال قبل — فروش/سفارش/سود/میانگین سفارش."""
    today_j = jdatetime.date.fromgregorian(date=timezone.now().date())
    cur_start = jdatetime.date(today_j.year, today_j.month, 1)
    prev_start = _prev_jalali_month(cur_start)
    year_ago_start = jdatetime.date(today_j.year - 1, today_j.month, 1)

    def _next_month(d):
        return jdatetime.date(d.year + 1, 1, 1) if d.month == 12 else jdatetime.date(d.year, d.month + 1, 1)

    g_cur0, g_cur1 = cur_start.togregorian(), _next_month(cur_start).togregorian()
    g_prev0, g_prev1 = prev_start.togregorian(), cur_start.togregorian()
    g_ya0, g_ya1 = year_ago_start.togregorian(), _next_month(year_ago_start).togregorian()

    profit_map = _profit_map(g_ya0)  # پوشش همهٔ سه بازه
    cur = _month_kpis(g_cur0, g_cur1, profit_map)
    prev = _month_kpis(g_prev0, g_prev1, profit_map)
    year_ago = _month_kpis(g_ya0, g_ya1, profit_map)

    def growth(c, p):
        return round((c - p) / p * 100, 1) if p else None

    def block(a, b):
        return {
            "sales_growth": growth(a["sales"], b["sales"]),
            "orders_growth": growth(a["orders"], b["orders"]),
            "profit_growth": growth(a["profit"], b["profit"]),
        }

    return {
        "current_month": {**cur, "label": f"{_JALALI_MONTHS[today_j.month - 1]} {today_j.year}"},
        "prev_month": {**prev, "label": f"{_JALALI_MONTHS[prev_start.month - 1]} {prev_start.year}"},
        "same_month_last_year": {**year_ago, "label": f"{_JALALI_MONTHS[today_j.month - 1]} {today_j.year - 1}"},
        "mom": block(cur, prev),
        "yoy": block(cur, year_ago),
    }
