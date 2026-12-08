from django.urls import path

from apps.banners import views

urlpatterns = [
    path("", views.banners_collection, name="banners-collection"),
    path("active", views.banners_active, name="banners-active"),
    path("upload/image", views.upload_banner_image, name="banners-upload-image"),
    path("reorder", views.banner_reorder, name="banners-reorder"),
    path("<int:banner_id>", views.banner_detail, name="banners-detail"),
    path("<int:banner_id>/toggle", views.banner_toggle, name="banners-toggle"),
    path("<int:banner_id>/impression", views.banner_impression, name="banners-impression"),
    path("<int:banner_id>/click", views.banner_click, name="banners-click"),
]
