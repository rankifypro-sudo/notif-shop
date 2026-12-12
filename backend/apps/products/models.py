"""مدل‌های اپ محصولات: Category، Product، ProductAttribute و ProductVariation."""
from django.db import models

from apps.common.models import TimeStampModel


class Category(TimeStampModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.CharField(max_length=100, unique=True)
    icon = models.CharField(max_length=50, blank=True, null=True)
    product_count = models.IntegerField(default=0)
    meta_title = models.CharField(max_length=70, blank=True, null=True)
    meta_description = models.CharField(max_length=160, blank=True, null=True)

    class Meta:
        db_table = "categories"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name


class Product(TimeStampModel):
    # اطلاعات اصلی
    name = models.CharField(max_length=255)
    slug = models.CharField(max_length=255, unique=True, db_index=True)
    description = models.TextField(blank=True, null=True)
    full_description = models.TextField(blank=True, null=True)
    sku = models.CharField(max_length=50, unique=True, blank=True, null=True)
    barcode = models.CharField(max_length=50, blank=True, null=True)

    # قیمت‌گذاری (تومان)
    price = models.BigIntegerField()
    original_price = models.BigIntegerField(blank=True, null=True)
    discount = models.IntegerField(blank=True, null=True)
    cost_price = models.BigIntegerField(blank=True, null=True)

    # موجودی
    stock = models.IntegerField(default=0)
    low_stock_threshold = models.IntegerField(default=5)
    track_inventory = models.BooleanField(default=True)
    weight = models.FloatField(blank=True, null=True)

    # رسانه
    image = models.CharField(max_length=500, blank=True, null=True)
    gallery = models.JSONField(blank=True, null=True)
    video_url = models.CharField(max_length=500, blank=True, null=True)
    # مشخصات فنی محصول: [{"name": "حافظه داخلی", "value": "256GB"}, ...]
    specs = models.JSONField(blank=True, null=True, default=list)

    # وضعیت
    badge = models.CharField(max_length=50, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    is_new = models.BooleanField(default=False)
    # پیش‌نویس/منتشر شده — پیش‌نویس در استورفرانت دیده نمی‌شود
    STATUS_DRAFT = "draft"
    STATUS_PUBLISHED = "published"
    status = models.CharField(max_length=20, default=STATUS_PUBLISHED, db_index=True)

    # محصولات متغیر
    has_variations = models.BooleanField(default=False)

    # امتیاز/بازار
    rating = models.FloatField(default=0)
    reviews_count = models.IntegerField(default=0)
    likes = models.BigIntegerField(default=0)
    brand = models.CharField(max_length=100, blank=True, null=True)
    tags = models.JSONField(blank=True, null=True)

    category = models.ForeignKey(
        Category, on_delete=models.SET_NULL, blank=True, null=True, related_name="products"
    )

    # فیلدهای سئو
    meta_title = models.CharField(max_length=70, blank=True, null=True)
    meta_description = models.CharField(max_length=160, blank=True, null=True)
    meta_keywords = models.CharField(max_length=500, blank=True, null=True)
    focus_keyword = models.CharField(max_length=100, blank=True, null=True)
    og_title = models.CharField(max_length=100, blank=True, null=True)
    og_description = models.CharField(max_length=200, blank=True, null=True)
    og_image = models.CharField(max_length=500, blank=True, null=True)
    twitter_title = models.CharField(max_length=100, blank=True, null=True)
    twitter_description = models.CharField(max_length=200, blank=True, null=True)
    twitter_image = models.CharField(max_length=500, blank=True, null=True)
    canonical_url = models.CharField(max_length=500, blank=True, null=True)
    robots_meta = models.CharField(max_length=100, default="index, follow")
    schema_type = models.CharField(max_length=50, default="Product")
    seo_score = models.IntegerField(default=0)
    readability_score = models.IntegerField(default=0)

    class Meta:
        db_table = "products"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.name


class ProductAttribute(TimeStampModel):
    """صفت متغیر محصول، مثلاً «رنگ» با گزینه‌های ["قرمز", "آبی"]."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="attributes")
    name = models.CharField(max_length=100)
    options = models.JSONField()

    class Meta:
        db_table = "product_attributes"

    def __str__(self) -> str:
        return f"{self.product_id}: {self.name}"


class ProductVariation(TimeStampModel):
    """ترکیب انتخابی صفات، مثلاً {"رنگ": "آبی", "حافظه": "128GB"} با قیمت/موجودی خودش."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variations")
    sku = models.CharField(max_length=100, blank=True, null=True)
    price = models.BigIntegerField(blank=True, null=True)
    stock = models.IntegerField(default=0)
    image = models.CharField(max_length=500, blank=True, null=True)
    attributes = models.JSONField()
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "product_variations"

    def __str__(self) -> str:
        return f"{self.product_id} variation #{self.pk}"
class ProductReview(TimeStampModel):
    """نظر کاربران روی محصول — نمایشی در صفحهٔ محصول."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="reviews", db_index=True)
    author_name = models.CharField(max_length=60, default="مهمان")
    text = models.CharField(max_length=1000)
    rating = models.IntegerField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "product_reviews"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["product", "is_active", "-created_at"], name="review_product_active_idx")]

    def __str__(self) -> str:
        return f"نظر {self.author_name} روی {self.product_id}"
