"""API وبلاگ — نوشته‌ها + دسته‌بندی + برچسب (همگی زیر /api/v1/blog)."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole
from apps.common.exceptions import BusinessRuleError
from apps.blog import services


def _require_admin(request):
    """اگر درخواست‌کننده ادمین نبود، پاسخ 403 برمی‌گرداند؛ وگرنه None."""
    if not IsAdminRole().has_permission(request, None):
        return Response({"detail": "دسترسی ادمین لازم است"}, status=403)
    return None
from apps.blog.serializers import (
    BlogCategoryCreateSerializer, BlogCategorySerializer,
    BlogPostCreateSerializer, BlogPostSerializer, BlogPostUpdateSerializer,
    BlogTagCreateSerializer, BlogTagSerializer,
)


# ─────────────────────────── نوشته‌ها ───────────────────────────
@api_view(["GET", "POST"])
def blog_posts(request):
    """GET /blog/posts (عمومی) | POST /blog/posts (ادمین)."""
    if request.method == "POST":
        return _create_post(request)
    published_only = str(request.query_params.get("published_only", "false")).lower() in ("1", "true", "yes")
    if not IsAdminRole().has_permission(request, None):
        published_only = True  # مهمان‌ها فقط نوشته‌های منتشرشده را می‌بینند
    search = request.query_params.get("search")
    return Response(BlogPostSerializer(services.list_posts(published_only=published_only, search=search), many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_post_by_slug(request, slug: str):
    # شمارش بازدید فقط وقتی که کلاینت صریحاً درخواست کند (مثلاً خودِ صفحهٔ مقاله)؛
    # متادیتای سرور و اسکرین‌شات‌ها با ?count_view=0 شمارش نمی‌کنند.
    count = request.query_params.get("count_view", "1") != "0"
    post = services.get_post_by_slug(slug, count_view=count)
    if not post.is_published and not IsAdminRole().has_permission(request, None):
        raise BusinessRuleError("نوشته یافت نشد", 404)
    return Response(BlogPostSerializer(post).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_post(request, post_id: int):
    post = services.get_post(post_id)
    if not post.is_published and not IsAdminRole().has_permission(request, None):
        raise BusinessRuleError("نوشته یافت نشد", 404)
    return Response(BlogPostSerializer(post).data)


def _create_post(request):
    """منطق مشترک ایجاد نوشته (فقط ادمین)."""
    denied = _require_admin(request)
    if denied is not None:
        return denied
    serializer = BlogPostCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(BlogPostSerializer(services.create_post(serializer.validated_data)).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAdminRole])
def create_post(request):
    return _create_post(request)


@api_view(["PUT"])
@permission_classes([IsAdminRole])
def update_post(request, post_id: int):
    serializer = BlogPostUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = {k: v for k, v in serializer.validated_data.items() if k in request.data}
    return Response(BlogPostSerializer(services.update_post(post_id, data)).data)


@api_view(["DELETE"])
@permission_classes([IsAdminRole])
def delete_post(request, post_id: int):
    services.delete_post(post_id)
    return Response({"message": "نوشته حذف شد"})


# ─────────────────────────── دسته‌بندی نوشته ───────────────────────────
@api_view(["GET", "POST"])
@permission_classes([])
def blog_categories(request):
    if request.method == "GET":
        return Response(BlogCategorySerializer(services.list_categories(), many=True).data)
    denied = _require_admin(request)
    if denied is not None:
        return denied
    serializer = BlogCategoryCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(BlogCategorySerializer(services.create_category(serializer.validated_data)).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@permission_classes([IsAdminRole])
def delete_blog_category(request, category_id: int):
    services.delete_category(category_id)
    return Response({"message": "دسته‌بندی حذف شد"})


# ─────────────────────────── برچسب نوشته ───────────────────────────
@api_view(["GET", "POST"])
@permission_classes([])
def blog_tags(request):
    if request.method == "GET":
        return Response(BlogTagSerializer(services.list_tags(), many=True).data)
    denied = _require_admin(request)
    if denied is not None:
        return denied
    serializer = BlogTagCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(BlogTagSerializer(services.create_tag(serializer.validated_data)).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@permission_classes([IsAdminRole])
def delete_blog_tag(request, tag_id: int):
    services.delete_tag(tag_id)
    return Response({"message": "برچسب حذف شد"})
