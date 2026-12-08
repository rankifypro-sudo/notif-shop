"""سریالایزرهای وبلاگ — هم‌شکل نسخهٔ قبلی."""
from rest_framework import serializers

from apps.blog.models import BlogCategory, BlogPost, BlogTag

_POST_FIELDS = [
    "title", "slug", "excerpt", "content", "image", "image_alt", "gallery",
    "category", "tags", "read_time", "is_published",
    "focus_keyword", "meta_title", "meta_description", "meta_keywords",
    "canonical_url", "og_title", "og_description", "og_image", "robots_meta",
]


class BlogPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = ["id", *_POST_FIELDS, "views", "seo_score", "created_at", "updated_at"]


class BlogPostCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = _POST_FIELDS
        extra_kwargs = {
            "is_published": {"default": False},
            "robots_meta": {"default": "index, follow"},
            "slug": {"validators": []},  # تکراری → 400 در سرویس
        }


class BlogPostUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = _POST_FIELDS
        extra_kwargs = {name: {"required": False} for name in _POST_FIELDS}


class BlogCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogCategory
        fields = ["id", "name", "slug", "description", "meta_title", "meta_description"]


class BlogCategoryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogCategory
        fields = ["name", "slug", "description", "meta_title", "meta_description"]
        extra_kwargs = {"name": {"validators": []}, "slug": {"validators": []}}


class BlogTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogTag
        fields = ["id", "name", "slug", "meta_title", "meta_description"]


class BlogTagCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogTag
        fields = ["name", "slug", "meta_title", "meta_description"]
        extra_kwargs = {"name": {"validators": []}, "slug": {"validators": []}}
