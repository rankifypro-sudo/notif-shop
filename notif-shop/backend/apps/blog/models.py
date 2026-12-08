"""مدل‌های وبلاگ: نوشته، دسته‌بندی و برچسب نوشته."""
from django.db import models

from apps.common.models import TimeStampModel


class BlogPost(TimeStampModel):
    title = models.CharField(max_length=255)
    slug = models.CharField(max_length=255, unique=True, db_index=True)
    excerpt = models.CharField(max_length=500, blank=True, null=True)
    content = models.TextField(blank=True, null=True)

    image = models.CharField(max_length=500, blank=True, null=True)
    image_alt = models.CharField(max_length=255, blank=True, null=True)
    gallery = models.JSONField(blank=True, null=True)

    category = models.CharField(max_length=100, blank=True, null=True)
    tags = models.JSONField(blank=True, null=True)
    read_time = models.CharField(max_length=20, blank=True, null=True)

    views = models.IntegerField(default=0)
    is_published = models.BooleanField(default=False)

    # سئو
    focus_keyword = models.CharField(max_length=100, blank=True, null=True)
    meta_title = models.CharField(max_length=70, blank=True, null=True)
    meta_description = models.CharField(max_length=160, blank=True, null=True)
    meta_keywords = models.CharField(max_length=500, blank=True, null=True)
    canonical_url = models.CharField(max_length=500, blank=True, null=True)
    og_title = models.CharField(max_length=100, blank=True, null=True)
    og_description = models.CharField(max_length=200, blank=True, null=True)
    og_image = models.CharField(max_length=500, blank=True, null=True)
    robots_meta = models.CharField(max_length=100, default="index, follow")
    seo_score = models.IntegerField(default=0)

    class Meta:
        db_table = "blog_posts"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class BlogCategory(TimeStampModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    meta_title = models.CharField(max_length=70, blank=True, null=True)
    meta_description = models.CharField(max_length=160, blank=True, null=True)

    class Meta:
        db_table = "blog_categories"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name


class BlogTag(TimeStampModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.CharField(max_length=100, unique=True)
    meta_title = models.CharField(max_length=70, blank=True, null=True)
    meta_description = models.CharField(max_length=160, blank=True, null=True)

    class Meta:
        db_table = "blog_tags"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name
