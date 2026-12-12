"""
API محصولات و دسته‌بندی‌ها.

- مسیرهای عمومی (GET): لیست/جزئیات (برای فرانت فروشگاه)
- مسیرهای مدیریتی (POST/PUT/DELETE/آپلود): نیازمند توکن ادمین
"""
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes, throttle_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.exceptions import BusinessRuleError
from apps.common.permissions import IsAdminRole
from apps.common.uploads import save_upload
from apps.common.throttling import LikeRateThrottle, ReviewsRateThrottle
from apps.products import services
from apps.products.serializers import (
    AttributeCreateSerializer, AttributeSerializer,
    CategoryCreateSerializer, CategorySerializer, CategoryUpdateSerializer,
    ProductCreateSerializer, ProductResponseSerializer, ProductUpdateSerializer,
    VariationCreateSerializer, VariationSerializer,
)


def _int_param(request, name):
    raw = request.query_params.get(name)
    if raw is None or raw == "":
        return None
    try:
        return int(raw)
    except ValueError:
        return None


class ProductCollection(APIView):
    """GET /products (عمومی) | POST /products (ادمین)."""

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAdminRole()]

    def get(self, request):
        from apps.common import site_settings
        from apps.common.exceptions import BusinessRuleError  # noqa: F401  (سازگاری)
        page = max(1, _int_param(request, "page") or 1)
        limit = min(100, max(1, _int_param(request, "limit") or 12))
        featured_raw = request.query_params.get("featured")
        featured = None if featured_raw is None else featured_raw.lower() in ("1", "true", "yes")
        is_admin = IsAdminRole().has_permission(request, None)

        discounted_raw = (request.query_params.get("discounted") or "").lower()
        only_discounted = discounted_raw in ("1", "true", "yes")
        include_drafts = is_admin and (request.query_params.get("include_drafts") or "").lower() in ("1", "true", "yes")

        items, total, pages = services.list_products(
            page=page, limit=limit,
            category=request.query_params.get("category"),
            search=request.query_params.get("search"),
            featured=featured,
            brand=request.query_params.get("brand"),
            min_price=_int_param(request, "min_price"),
            max_price=_int_param(request, "max_price"),
            sort=request.query_params.get("sort") or "newest",
            only_discounted=only_discounted,
            include_drafts=include_drafts,
        )
        context = {} if is_admin else {"global_discount": site_settings.get_active_global_discount()}
        return Response({
            "items": ProductResponseSerializer(items, many=True, context=context).data,
            "total": total, "page": page, "pages": pages,
        })

    def post(self, request):
        serializer = ProductCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = services.create_product(serializer.validated_data)
        return Response(ProductResponseSerializer(product).data, status=status.HTTP_201_CREATED)


class ProductDetail(APIView):
    """GET /products/<id|slug> (عمومی) | PUT/DELETE /products/<id> (ادمین)."""

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAdminRole()]

    def _product_id(self, identifier: str) -> int:
        if not str(identifier).isdigit():
            raise BusinessRuleError("محصول یافت نشد", 404)
        return int(identifier)

    def get(self, request, identifier: str):
        from apps.common import site_settings
        is_admin = IsAdminRole().has_permission(request, None)
        product = services.get_product(identifier, include_drafts=is_admin)
        context = {} if is_admin else {"global_discount": site_settings.get_active_global_discount()}
        return Response(ProductResponseSerializer(product, context=context).data)

    def put(self, request, identifier: str):
        serializer = ProductUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
        if "category" in serializer.validated_data and "category_id" in request.data:
            data["category"] = serializer.validated_data["category"]  # source=category
        product = services.update_product(self._product_id(identifier), data)
        return Response(ProductResponseSerializer(product).data)

    def delete(self, request, identifier: str):
        services.delete_product(self._product_id(identifier))
        return Response({"message": "محصول با موفقیت حذف شد"})


# ─────────────────────────── محصولات (مدیریت) ───────────────────────────
@api_view(["POST"])
@permission_classes([IsAdminRole])
def add_attribute(request, product_id: int):
    serializer = AttributeCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    attr = services.add_attribute(product_id, serializer.validated_data)
    return Response(AttributeSerializer(attr).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAdminRole])
def add_variation(request, product_id: int):
    serializer = VariationCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    var = services.add_variation(product_id, serializer.validated_data)
    return Response(VariationSerializer(var).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@permission_classes([IsAdminRole])
def delete_variation(request, product_id: int, variation_id: int):
    services.delete_variation(product_id, variation_id)
    return Response({"message": "متغیر حذف شد"})


@api_view(["POST"])
@permission_classes([IsAdminRole])
@parser_classes([MultiPartParser])
def upload_product_image(request):
    file = request.FILES.get("file")
    if file is None:
        return Response({"detail": "فایلی ارسال نشد"}, status=400)
    return Response(save_upload(file, "products"))


@api_view(["POST"])
@permission_classes([IsAdminRole])
@parser_classes([MultiPartParser])
def upload_gallery(request):
    files = request.FILES.getlist("files") or request.FILES.getlist("file")
    urls = [save_upload(f, "products")["url"] for f in files]
    return Response({"urls": urls, "count": len(urls)})


# ─────────────────────────── دسته‌بندی‌ها ───────────────────────────
class CategoryCollection(APIView):
    """GET /categories (عمومی) | POST /categories (ادمین)."""

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAdminRole()]

    def get(self, request):
        return Response(CategorySerializer(services.list_categories(), many=True).data)

    def post(self, request):
        serializer = CategoryCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        category = services.create_category(serializer.validated_data)
        return Response(CategorySerializer(category).data, status=status.HTTP_201_CREATED)


class CategoryPublicDetail(APIView):
    """GET /categories/<slug> (عمومی) — جزئیات دسته برای صفحهٔ دسته‌بندی فروشگاه."""

    permission_classes = [AllowAny]

    def get(self, request, slug: str):
        category = services.get_category_by_slug(slug)
        return Response(CategorySerializer(category).data)


class CategoryDetail(APIView):
    """PUT/DELETE /categories/<id> (ادمین)."""

    permission_classes = [IsAdminRole]

    def put(self, request, category_id: int):
        serializer = CategoryUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # فقط فیلدهایی که واقعاً ارسال شده‌اند به‌روزرسانی می‌شوند
        data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
        return Response(CategorySerializer(services.update_category(category_id, data)).data)

    def delete(self, request, category_id: int):
        services.delete_category(category_id)
        return Response({"message": "دسته‌بندی حذف شد"})


# ───────────────────────── لایک و نظرات ─────────────────────────
@api_view(["POST", "DELETE"])
@permission_classes([AllowAny])
@throttle_classes([LikeRateThrottle])
def like_product(request, product_id: int):
    """لایک (POST) / خروج از لایک (DELETE) — عمومی؛ شمارنده اتمی."""
    delta = +1 if request.method == "POST" else -1
    return Response(services.like_product(product_id, delta))


@api_view(["GET", "POST"])
@permission_classes([AllowAny])
@throttle_classes([ReviewsRateThrottle])
def product_reviews(request, product_id: int):
    """GET: لیست نظرات · POST: ثبت نظر جدید — عمومی."""
    if request.method == "GET":
        rows = [
            {
                "id": r.id, "product_id": r.product_id, "author_name": r.author_name,
                "text": r.text, "rating": r.rating,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in services.list_reviews(product_id)
        ]
        return Response(rows)
    from apps.products.serializers import ReviewCreateSerializer
    serializer = ReviewCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    review = services.create_review(product_id, serializer.validated_data)
    return Response(
        {
            "id": review.id, "product_id": review.product_id, "author_name": review.author_name,
            "text": review.text, "rating": review.rating,
            "created_at": review.created_at.isoformat() if review.created_at else None,
        },
        status=201,
    )
