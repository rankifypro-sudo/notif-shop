from django.urls import path

from apps.blog import views

urlpatterns = [
    # نوشته‌ها
    path("posts", views.blog_posts, name="blog-posts"),
    path("posts/slug/<str:slug>", views.get_post_by_slug, name="blog-post-slug"),
    path("posts/<int:post_id>", views.get_post, name="blog-post-detail"),
    # دسته‌بندی‌ها و برچسب‌ها
    path("categories", views.blog_categories, name="blog-categories"),
    path("categories/<int:category_id>", views.delete_blog_category, name="blog-category-detail"),
    path("tags", views.blog_tags, name="blog-tags"),
    path("tags/<int:tag_id>", views.delete_blog_tag, name="blog-tag-detail"),
]
