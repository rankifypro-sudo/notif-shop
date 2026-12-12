"""سئوی تکنیکال — robots.txt، llms.txt، اسکیماهای JSON-LD پویا و مسیرهای اضافهٔ نقشهٔ سایت.

- مقادیر در SiteSetting ذخیره می‌شوند (کلیدهای seo_* — غیرمحرمانه).
- نوشتنش فقط از پنل ادمین و با اعتبارسنجی کامل انجام می‌شود.
- خواندن عمومی (seo/public) فقط مقدارهای فعال/معتبر را برمی‌گرداند.
"""
import json
import re
import uuid

from apps.common.exceptions import BusinessRuleError
from apps.common.models import SiteSetting

ROBOTS_KEY = "seo_robots_txt"
LLMS_KEY = "seo_llms_txt"
SCHEMAS_KEY = "seo_schemas"
EXTRA_KEY = "seo_sitemap_extra"

ALLOWED_LOCATIONS = ("website", "product", "category", "blog", "blog_post")
MAX_SCHEMAS = 30
MAX_NAME_LEN = 80
MAX_ROBOTS_BYTES = 8 * 1024
MAX_LLMS_BYTES = 64 * 1024
MAX_SCHEMA_BYTES = 16 * 1024  # هر اسکیما
MAX_EXTRA_PATHS = 100

_DEFAULT_ROBOTS = """User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /cart
Disallow: /favorites
Disallow: /account
Disallow: /api/

Sitemap: https://notif-shop.ir/sitemap.xml
"""

_DEFAULT_LLMS = """# فروشگاه نوتیف (Notif Shop)
> فروشگاه اینترنتی گوشی موبایل و لوازم جانبی دیجیتال در شهر رشت با ارسال سریع به سراسر ایران — ضمانت اصالت کالا و پرداخت در محل.

فروشگاه نوتیف فروشندهٔ حضوری و آنلاین گوشی، تبلت، ساعت هوشمند و لوازم جانبی است. خدماتش شامل مشاورهٔ خرید، نصب لوازم، ضمانت اصالت و ارسال اکسپرس است.

## صفحات کلیدی

- [فروشگاه (محصولات)](https://notif-shop.ir/products): فهرست کامل محصولات — گوشی، لوازم جانبی، پاوربانک، هندزفری، قاب و گلس
- [وبلاگ](https://notif-shop.ir/blog): راهنمای خرید گوشی و لوازم جانبی، نقد و بررسی و اخبار فناوری
- [دربارهٔ ما](https://notif-shop.ir/about): معرفی فروشگاه نوتیف
- [تماس با ما](https://notif-shop.ir/contact): آدرس (رشت)، شمارهٔ تماس و ساعات کاری

## نکات برای موتورهای پاسخ‌گو

- قیمت‌ها به تومان هستند و ممکن است با تخفیف کلی سایت به‌روز شوند.
- هر محصول صفحهٔ اختصاصی با مشخصات فنی، قیمت و موجودی دارد (/products/<slug>).
- سفارش از طریق سایت یا تلفنی انجام می‌شود؛ پشتیبانی پس از فروش فعال است.
"""


def default_robots_txt() -> str:
    return _DEFAULT_ROBOTS


def default_llms_txt() -> str:
    return _DEFAULT_LLMS


def _get(key, default):
    try:
        row = SiteSetting.objects.filter(key=key).only("value").first()
    except Exception:
        return default
    if row is None:
        return default
    return row.value


def _set(key, value):
    SiteSetting.objects.update_or_create(key=key, defaults={"value": value})


def _validate_schemas(raw) -> list[dict]:
    if raw in (None, ""):
        return []
    if not isinstance(raw, list):
        raise BusinessRuleError("seo_schemas باید آرایه‌ای از اسکیماها باشد", 400)
    if len(raw) > MAX_SCHEMAS:
        raise BusinessRuleError(f"حداکثر {MAX_SCHEMAS} اسکیما مجاز است", 400)
    out = []
    for i, item in enumerate(raw):
        if not isinstance(item, dict):
            raise BusinessRuleError(f"اسکیمای شمارهٔ {i + 1} باید شیء باشد", 400)
        name = str(item.get("name") or "").strip()[:MAX_NAME_LEN] or f"اسکیما {i + 1}"
        location = str(item.get("location") or "").strip()
        if location not in ALLOWED_LOCATIONS:
            raise BusinessRuleError(f"«{name}»: محل نامعتبر است (مجاز: {', '.join(ALLOWED_LOCATIONS)})", 400)
        json_obj = item.get("json")
        if isinstance(json_obj, str):
            try:
                json_obj = json.loads(json_obj)
            except json.JSONDecodeError as exc:
                raise BusinessRuleError(f"«{name}»: JSON نامعتبر است — {exc.msg}", 400) from exc
        if not isinstance(json_obj, (dict, list)):
            raise BusinessRuleError(f"«{name}»: اسکیما باید شیء یا آرایهٔ JSON باشد", 400)
        if len(json.dumps(json_obj, ensure_ascii=False)) > MAX_SCHEMA_BYTES:
            raise BusinessRuleError(f"«{name}»: حجم اسکیما بیش از ۱۶ کیلوبایت است", 400)
        if isinstance(json_obj, dict):
            json_obj.setdefault("@context", "https://schema.org")
        sid = str(item.get("id") or "").strip()[:36] or uuid.uuid4().hex[:12]
        out.append({"id": sid, "name": name, "location": location,
                    "json": json_obj, "is_active": bool(item.get("is_active", True))})
    return out


_EXTRA_PATH_RE = re.compile(r"^/[A-Za-z0-9\-._~/]*$")


def _validate_extra_paths(raw) -> list[str]:
    """پذیرش رشتهٔ چندخطی یا لیست؛ خروجی: لیست مسیرهای تمیز و یکتا."""
    if raw in (None, ""):
        return []
    parts = raw.splitlines() if isinstance(raw, str) else list(raw) if isinstance(raw, list) else None
    if parts is None:
        raise BusinessRuleError("seo_sitemap_extra باید متن چندخطی یا آرایه باشد", 400)
    out, seen = [], set()
    for part in parts:
        path = str(part).strip()
        if not path or path.startswith("#"):
            continue
        if path.startswith("http://") or path.startswith("https://"):
            # فقط مسیر داخلی قبول می‌شود — URL کامل ذخیره نمی‌شود
            raise BusinessRuleError(f"فقط مسیر داخلی مجاز است (مثل /landing/new) — نه «{path}»", 400)
        if not path.startswith("/"):
            path = "/" + path
        if ".." in path or not _EXTRA_PATH_RE.match(path):
            raise BusinessRuleError(f"مسیر نامعتبر: «{path}»", 400)
        if path not in seen:
            seen.add(path)
            out.append(path)
    if len(out) > MAX_EXTRA_PATHS:
        raise BusinessRuleError(f"حداکثر {MAX_EXTRA_PATHS} مسیر اضافه مجاز است", 400)
    return out


def _clean_text(raw, max_bytes: int, label: str) -> str:
    text = "" if raw is None else str(raw)
    text = text.replace("\r\n", "\n").strip()
    if len(text.encode("utf-8")) > max_bytes:
        raise BusinessRuleError(f"{label} بیش از حد مجاز است", 400)
    return text


def get_technical_seo() -> dict:
    """نمای کامل برای ادمین."""
    try:
        schemas = _validate_schemas(_get(SCHEMAS_KEY, []))
    except BusinessRuleError:
        schemas = []  # دادهٔ خراب نباید پنل را قفل کند — ادمین می‌تواند تصحیح کند
    try:
        extra = _get(EXTRA_KEY, [])
        extra_text = "\n".join(extra) if isinstance(extra, list) else str(extra or "")
    except Exception:
        extra_text = ""
    robots = _get(ROBOTS_KEY, "")
    llms = _get(LLMS_KEY, "")
    return {
        "robots_txt": robots if isinstance(robots, str) else str(robots or ""),
        "llms_txt": llms if isinstance(llms, str) else str(llms or ""),
        "schemas": schemas,
        "sitemap_extra": extra_text,
    }


def get_public_technical_seo() -> dict:
    """نمای عمومی — فقط اسکیماهای فعال + متن‌ها + مسیرهای اضافه."""
    full = get_technical_seo()
    try:
        extra = _validate_extra_paths(full["sitemap_extra"])
    except BusinessRuleError:
        extra = []
    return {
        "robots_txt": full["robots_txt"],
        "llms_txt": full["llms_txt"],
        "schemas": [s for s in full["schemas"] if s["is_active"]],
        "sitemap_extra": extra,
    }


def save_technical_seo(payload: dict) -> dict:
    if not isinstance(payload, dict):
        raise BusinessRuleError("بدنهٔ درخواست باید شیٔ JSON باشد", 400)
    robots = _clean_text(payload.get("robots_txt", ""), MAX_ROBOTS_BYTES, "robots.txt")
    llms = _clean_text(payload.get("llms_txt", ""), MAX_LLMS_BYTES, "llms.txt")
    schemas = _validate_schemas(payload.get("schemas", []))
    extra = _validate_extra_paths(payload.get("sitemap_extra", ""))

    _set(ROBOTS_KEY, robots)
    _set(LLMS_KEY, llms)
    _set(SCHEMAS_KEY, schemas)
    _set(EXTRA_KEY, extra)
    return {
        "message": "تنظیمات سئوی تکنیکال ذخیره شد",
        "schemas": schemas,
        "sitemap_extra": "\n".join(extra),
        "saved": [ROBOTS_KEY, LLMS_KEY, SCHEMAS_KEY, EXTRA_KEY],
    }


def sitemap_data() -> dict:
    """مسیرهای داینامیک نقشهٔ سایت — هر چیزی که الان وجود دارد (و بعداً اضافه می‌شود)."""
    from apps.blog.models import BlogPost
    from apps.products.models import Category, Product

    def _d(dt):
        return dt.date().isoformat() if dt else None

    products = [
        {"slug": slug, "lastmod": _d(updated)}
        for slug, updated in Product.objects.filter(is_active=True, status="published")
            .order_by("-updated_at").values_list("slug", "updated_at")[:5000]
    ]
    posts = [
        {"slug": slug, "lastmod": _d(updated)}
        for slug, updated in BlogPost.objects.filter(is_published=True)
            .order_by("-updated_at").values_list("slug", "updated_at")[:5000]
    ]
    categories = [
        {"slug": slug}
        for slug in Category.objects.values_list("slug", flat=True)[:1000]
    ]
    return {"products": products, "posts": posts, "categories": categories}
