"""منطق کسب‌وکار محصولات — فیلترینگ، صفحه‌بندی، محاسبهٔ سئو، متغیرها."""
import math

from django.db.models import Avg, Count, Q

from apps.common.exceptions import BusinessRuleError
from apps.products.models import Category, Product, ProductAttribute, ProductVariation
from apps.seo.services import calculate_seo_score

# ─────────────────────────── دسته‌بندی‌ها ───────────────────────────
def _published_count_annotation():
    from django.db.models import Count, Q
    return Count(
        "products",
        filter=Q(products__is_active=True, products__status="published"),
        distinct=True,
    )


def list_categories():
    """لیست دسته‌ها با تعداد واقعی محصولات منتشرشده (زنده محاسبه می‌شود)."""
    return Category.objects.annotate(_published_pc=_published_count_annotation()).order_by("id")


def get_category_by_slug(slug: str) -> Category:
    category = Category.objects.annotate(
        _published_pc=_published_count_annotation()
    ).filter(slug=slug).first()
    if not category:
        raise BusinessRuleError("دسته‌بندی یافت نشد", 404)
    return category


def create_category(validated: dict) -> Category:
    if Category.objects.filter(Q(slug=validated["slug"]) | Q(name=validated["name"])).exists():
        raise BusinessRuleError("دسته‌بندی با این نام/اسلاگ قبلاً ثبت شده است", 400)
    return Category.objects.create(**validated)


def update_category(category_id: int, validated: dict) -> Category:
    category = Category.objects.filter(pk=category_id).first()
    if not category:
        raise BusinessRuleError("دسته‌بندی یافت نشد", 404)
    for key, value in validated.items():
        setattr(category, key, value)
    category.save()
    return category


def delete_category(category_id: int) -> None:
    category = Category.objects.filter(pk=category_id).first()
    if not category:
        raise BusinessRuleError("دسته‌بندی یافت نشد", 404)
    if category.products.exists():
        raise BusinessRuleError("این دسته‌بندی دارای محصول است؛ ابتدا محصولات را منتقل کنید", 400)
    category.delete()


# ─────────────────────────── محصولات ───────────────────────────
_SORT = {
    "cheapest": "price",
    "expensive": "-price",
    "popular": "-reviews_count",
    "newest": "-created_at",
}


def list_products(*, page: int, limit: int, category: str | None, search: str | None,
                  featured, brand: str | None, min_price, max_price, sort: str | None,
                  only_discounted: bool = False, include_drafts: bool = False):
    qs = Product.objects.filter(is_active=True).select_related("category").prefetch_related("attributes", "variations")
    if not include_drafts:
        qs = qs.filter(status=Product.STATUS_PUBLISHED)
    else:
        qs = qs.filter(status__in=[Product.STATUS_PUBLISHED, Product.STATUS_DRAFT])

    if category:
        qs = qs.filter(category__slug=category)
    if search:
        qs = qs.filter(name__icontains=search)
    if featured is not None:
        qs = qs.filter(is_featured=featured)
    if brand:
        qs = qs.filter(brand=brand)
    if min_price is not None:
        qs = qs.filter(price__gte=min_price)
    if max_price is not None:
        qs = qs.filter(price__lte=max_price)
    if only_discounted:
        from apps.common import site_settings
        if site_settings.get_active_global_discount() > 0:
            pass  # با تخفیف کلی، همهٔ محصولات تخفیف‌دار محسوب می‌شوند
        else:
            qs = qs.filter(discount__gt=0)

    qs = qs.order_by(_SORT.get(sort or "newest", "-created_at"))

    total = qs.count()
    start = (page - 1) * limit
    items = list(qs[start:start + limit])
    pages = math.ceil(total / limit) if total else 1
    return items, total, pages


def get_product(identifier: str, include_drafts: bool = False) -> Product:
    qs = Product.objects.select_related("category").prefetch_related("attributes", "variations")
    product = qs.filter(pk=int(identifier)).first() if str(identifier).isdigit() else qs.filter(slug=identifier).first()
    if not product:
        raise BusinessRuleError("محصول یافت نشد", 404)
    if not include_drafts and getattr(product, "status", "published") != Product.STATUS_PUBLISHED:
        raise BusinessRuleError("محصول یافت نشد", 404)
    return product


def _apply_seo(product: Product, payload: dict) -> None:
    """امتیاز سئو را از روی محتوای نهایی محصول محاسبه و در خودش ذخیره می‌کند."""
    # برند محصول نقش «schema_brand» را بازی می‌کند (امتیاز Schema.org)
    schema_brand = (payload.get("brand") if payload else None) or getattr(product, "brand", "") or ""
    result = calculate_seo_score({**payload,
                                  "schema_brand": schema_brand,
                                  "full_description": product.full_description or "",
                                  "image": product.image or "", "gallery": product.gallery or [],
                                  "tags": product.tags or []})
    product.seo_score = result["seo_score"]
    product.readability_score = result["readability_score"]


def create_product(validated: dict) -> Product:
    data = dict(validated)
    attributes = data.pop("attributes", [])
    variations = data.pop("variations", [])

    if Product.objects.filter(slug=data["slug"]).exists():
        raise BusinessRuleError("این اسلاگ قبلاً استفاده شده است", 400)

    product = Product(**data)
    _apply_seo(product, data)
    product.save()

    for attr in attributes:
        ProductAttribute.objects.create(product=product, **attr)
    if variations:
        product.has_variations = True
        for var in variations:
            ProductVariation.objects.create(product=product, **var)
        product.save(update_fields=["has_variations", "updated_at"])

    return product


def update_product(product_id: int, validated: dict) -> Product:
    product = get_product(str(product_id), include_drafts=True)
    for key, value in validated.items():
        setattr(product, key, value)

    # رشته‌های سادهٔ محصول برای محاسبهٔ سئو (FKها لازم نیستند)
    payload = {name: getattr(product, name) for name in
               ("name", "slug", "description", "full_description", "price", "image",
                "gallery", "tags", "meta_title", "meta_description", "focus_keyword",
                "og_title", "og_description", "canonical_url", "brand", "schema_type")}
    _apply_seo(product, payload)
    product.save()
    return product


def delete_product(product_id: int) -> None:
    product = get_product(str(product_id), include_drafts=True)
    product.delete()


# ─────────────────────────── صفات/تغییرات محصول ───────────────────────────
def add_attribute(product_id: int, validated: dict) -> ProductAttribute:
    product = get_product(str(product_id), include_drafts=True)
    return ProductAttribute.objects.create(product=product, **validated)


def add_variation(product_id: int, validated: dict) -> ProductVariation:
    product = get_product(str(product_id), include_drafts=True)
    product.has_variations = True
    product.save(update_fields=["has_variations", "updated_at"])
    return ProductVariation.objects.create(product=product, **validated)


def delete_variation(product_id: int, variation_id: int) -> None:
    variation = ProductVariation.objects.filter(pk=variation_id, product_id=product_id).first()
    if not variation:
        raise BusinessRuleError("متغیر یافت نشد", 404)
    variation.delete()


# ─── لایک و نظرات ────────────────────────────────────────────
import re as _re

from apps.common.exceptions import BusinessRuleError
from apps.products.models import Product, ProductReview

_SESSION_RE = _re.compile(r"^[A-Za-z0-9_-]{8,64}$")
_LIKE_COOLDOWN_SECONDS = 2  # فقط برای جلوگیری از دابل‌کلیک؛ لایک‌ها رایگان‌اند


def like_product(product_id: int, delta: int) -> dict:
    """افزایش/کاهش شمارندهٔ لایک به‌صورت اتمی. delta ∈ {+1, -1}."""
    from django.db.models import F

    if delta not in (+1, -1):
        raise BusinessRuleError("درخواست نامعتبر است", 400)
    if delta == -1:
        # کسر نباید از صفر کمتر شود
        Product.objects.filter(pk=product_id, likes__gt=0).update(likes=F("likes") - 1)
    else:
        Product.objects.filter(pk=product_id).update(likes=F("likes") + 1)
    row = Product.objects.filter(pk=product_id).values("likes").first()
    if row is None:
        raise BusinessRuleError("محصول یافت نشد", 404)
    return {"likes": int(row["likes"])}


def list_reviews(product_id: int, limit: int = 50) -> list[ProductReview]:
    get_product(str(product_id), include_drafts=True)  # 404 اگر محصول نباشد
    return list(ProductReview.objects.filter(product_id=product_id, is_active=True)[:limit])


def create_review(product_id: int, validated: dict) -> ProductReview:
    from django.db.models import F

    product = get_product(str(product_id), include_drafts=True)
    text = (validated.get("text") or "").strip()
    if not text:
        raise BusinessRuleError("متن نظر را بنویسید", 400)
    if len(text) > 1000:
        raise BusinessRuleError("نظر حداکثر ۱۰۰۰ کاراکتر می‌تواند باشد", 400)
    author = (validated.get("author_name") or "").strip() or "مهمان"
    rating = validated.get("rating")
    if rating is not None and not (1 <= int(rating) <= 5):
        raise BusinessRuleError("امتیاز باید بین ۱ تا ۵ باشد", 400)
    review = ProductReview.objects.create(
        product=product, author_name=author[:60], text=text, rating=rating,
    )
    Product.objects.filter(pk=product_id).update(reviews_count=F("reviews_count") + 1)
    return review
