"""سریالایزرهای محصولات — خروجی دقیقاً هم‌شکل نسخهٔ قبلی است."""
from rest_framework import serializers

from apps.products.models import ProductReview, Category, Product, ProductAttribute, ProductVariation


# ─── دسته‌بندی‌ها ───
class CategorySerializer(serializers.ModelSerializer):
    # product_count زنده محاسبه می‌شود (annotation از سرویس)؛ در نبود annotation، مقدار ذخیره‌شده.
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "icon", "product_count", "meta_title", "meta_description"]

    def get_product_count(self, obj) -> int:
        live = getattr(obj, "_published_pc", None)
        return int(live) if live is not None else (obj.product_count or 0)


class CategoryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug", "icon", "meta_title", "meta_description"]
        extra_kwargs = {"name": {"validators": []}, "slug": {"validators": []}}


class CategoryUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug", "icon", "product_count", "meta_title", "meta_description"]


# ─── متغیرهای محصول ───
class AttributeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductAttribute
        fields = ["id", "name", "options"]


class AttributeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductAttribute
        fields = ["name", "options"]


class VariationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariation
        fields = ["id", "sku", "price", "stock", "image", "attributes", "is_active"]


class VariationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariation
        fields = ["sku", "price", "stock", "image", "attributes", "is_active"]
        extra_kwargs = {"attributes": {"default": dict}}


# ─── محصول ───
class ProductCreateSerializer(serializers.ModelSerializer):
    # قرارداد: کلاینت category_id عددی می‌فرستد (مثل نسخهٔ قبلی)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", required=False, allow_null=True,
    )
    attributes = AttributeCreateSerializer(many=True, required=False)
    variations = VariationCreateSerializer(many=True, required=False)

    class Meta:
        model = Product
        fields = [
            "name", "slug", "description", "full_description", "sku", "barcode",
            "price", "original_price", "discount", "cost_price",
            "stock", "low_stock_threshold", "track_inventory", "weight",
            "image", "gallery", "video_url",
            "badge", "is_active", "is_featured", "is_new", "has_variations", "status",
            "category_id", "brand", "tags",
            "meta_title", "meta_description", "meta_keywords", "focus_keyword",
            "og_title", "og_description", "og_image",
            "twitter_title", "twitter_description", "twitter_image",
            "canonical_url", "robots_meta", "schema_type",
            "attributes", "variations",
        ]
        extra_kwargs = {"slug": {"validators": []}, "sku": {"validators": []}}

    def validate_discount(self, value):
        if value is not None and not (0 <= value <= 100):
            raise serializers.ValidationError("تخفیف باید بین ۰ تا ۱۰۰ باشد")
        return value


_PRODUCT_UPDATABLE = [
    "name", "slug", "description", "full_description", "sku", "barcode",
    "price", "original_price", "discount", "cost_price",
    "stock", "low_stock_threshold", "weight",
    "image", "gallery", "video_url", "specs",
    "badge", "is_active", "is_featured", "is_new", "status",
    "brand", "tags",
    "meta_title", "meta_description", "meta_keywords", "focus_keyword",
    "og_title", "og_description", "og_image",
    "twitter_title", "twitter_description", "twitter_image",
    "canonical_url", "robots_meta", "schema_type",
]


class ProductUpdateSerializer(serializers.ModelSerializer):
    # PUT جزئی هم پذیرفته می‌شود (معادل exclude_unset در نسخهٔ قبلی)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", required=False, allow_null=True,
    )

    class Meta:
        model = Product
        fields = [*_PRODUCT_UPDATABLE, "category_id"]
        extra_kwargs = {name: {"required": False} for name in _PRODUCT_UPDATABLE}


class ProductResponseSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    attributes = AttributeSerializer(many=True, read_only=True)
    variations = VariationSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "description", "full_description", "price", "original_price", "discount",
            "stock", "badge", "is_active", "is_featured", "is_new", "status",
            "rating", "reviews_count", "likes", "brand", "image", "gallery",
            "seo_score", "readability_score", "specs",
            "category", "attributes", "variations",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # فقط پاسخ‌های عمومی (که کانتکست global_discount را دریافت می‌کنند) قیمت را
        # با تخفیف برمی‌گردانند؛ ادمین (بدون این کانتکست) مقادیر خام را می‌بیند.
        if "global_discount" not in self.context:
            return data
        global_pct = int(self.context.get("global_discount") or 0)
        own = int(instance.discount or 0)
        eff = max(own, global_pct)
        if eff > 0:
            base = int(instance.price)
            data["original_price"] = max(int(instance.original_price or 0), base)
            data["price"] = round(base * (1 - eff / 100))
            data["discount"] = eff
        return data


class ReviewResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductReview
        fields = ["id", "product_id", "author_name", "text", "rating", "created_at"]


class ReviewCreateSerializer(serializers.Serializer):
    author_name = serializers.CharField(max_length=60, required=False, allow_blank=True, default="")
    text = serializers.CharField(max_length=1000)
    rating = serializers.IntegerField(min_value=1, max_value=5, required=False, allow_null=True)
