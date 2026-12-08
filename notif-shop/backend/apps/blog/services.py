"""منطق کسب‌وکار وبلاگ — نوشته‌ها + دسته‌بندی‌ها + برچسب‌ها."""
from django.db.models import F

from apps.common.exceptions import BusinessRuleError
from apps.blog.models import BlogCategory, BlogPost, BlogTag
from apps.seo.services import calculate_seo_score


# ─────────────────────────── نوشته‌ها ───────────────────────────
def list_posts(published_only: bool = False, search: str | None = None):
    qs = BlogPost.objects.order_by("-created_at")
    if published_only:
        qs = qs.filter(is_published=True)
    if search:
        qs = qs.filter(title__icontains=search)
    return list(qs)


def get_post(post_id: int) -> BlogPost:
    post = BlogPost.objects.filter(pk=post_id).first()
    if not post:
        raise BusinessRuleError("نوشته یافت نشد", 404)
    return post


def get_post_by_slug(slug: str, count_view: bool = True) -> BlogPost:
    post = BlogPost.objects.filter(slug=slug).first()
    if not post:
        raise BusinessRuleError("نوشته یافت نشد", 404)
    if count_view:
        # افزایش اتمی شمارندهٔ بازدید (بدون race condition)
        BlogPost.objects.filter(pk=post.pk).update(views=F("views") + 1)
        post.refresh_from_db(fields=["views"])
    return post


def _apply_seo(post: BlogPost) -> None:
    result = calculate_seo_score({
        "name": post.title, "slug": post.slug,
        "content": post.content or "",
        "meta_title": post.meta_title or "", "meta_description": post.meta_description or "",
        "focus_keyword": post.focus_keyword or "",
        "image": post.image or "", "gallery": post.gallery or [],
        "tags": post.tags or [], "canonical_url": post.canonical_url or "",
        "og_title": post.og_title or "", "og_description": post.og_description or "",
        "schema_brand": post.category or "",
    })
    post.seo_score = result["seo_score"]


def create_post(validated: dict) -> BlogPost:
    if BlogPost.objects.filter(slug=validated["slug"]).exists():
        raise BusinessRuleError("این اسلاگ قبلاً استفاده شده است", 400)
    post = BlogPost(**validated)
    _apply_seo(post)
    post.save()
    return post


def update_post(post_id: int, validated: dict) -> BlogPost:
    post = get_post(post_id)
    slug = validated.get("slug")
    if slug and slug != post.slug:
        if BlogPost.objects.filter(slug=slug).exclude(pk=post.pk).exists():
            raise BusinessRuleError("این اسلاگ قبلاً استفاده شده است", 400)
    for key, value in validated.items():
        setattr(post, key, value)
    _apply_seo(post)
    post.save()
    return post


def delete_post(post_id: int) -> None:
    get_post(post_id).delete()


# ─────────────────────────── دسته‌بندی‌ها ───────────────────────────
def list_categories():
    return list(BlogCategory.objects.order_by("id"))


def create_category(validated: dict) -> BlogCategory:
    if BlogCategory.objects.filter(slug=validated["slug"]).exists() or BlogCategory.objects.filter(name=validated["name"]).exists():
        raise BusinessRuleError("این دسته‌بندی قبلاً ثبت شده است", 400)
    return BlogCategory.objects.create(**validated)


def delete_category(category_id: int) -> None:
    category = BlogCategory.objects.filter(pk=category_id).first()
    if not category:
        raise BusinessRuleError("دسته‌بندی یافت نشد", 404)
    category.delete()


# ─────────────────────────── برچسب‌ها ───────────────────────────
def list_tags():
    return list(BlogTag.objects.order_by("id"))


def create_tag(validated: dict) -> BlogTag:
    if BlogTag.objects.filter(slug=validated["slug"]).exists() or BlogTag.objects.filter(name=validated["name"]).exists():
        raise BusinessRuleError("این برچسب قبلاً ثبت شده است", 400)
    return BlogTag.objects.create(**validated)


def delete_tag(tag_id: int) -> None:
    tag = BlogTag.objects.filter(pk=tag_id).first()
    if not tag:
        raise BusinessRuleError("برچسب یافت نشد", 404)
    tag.delete()
