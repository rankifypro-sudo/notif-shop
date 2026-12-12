from django.urls import path

from apps.products import views

# مسیرهای محصولات — زیر /api/v1/products
product_urlpatterns = [
    path("", views.ProductCollection.as_view(), name="products-collection"),
    path("upload/image", views.upload_product_image, name="products-upload-image"),
    path("upload/gallery", views.upload_gallery, name="products-upload-gallery"),
    path("<int:product_id>/like", views.like_product, name="products-like"),
    path("<int:product_id>/reviews", views.product_reviews, name="products-reviews"),
    path("<int:product_id>/attributes", views.add_attribute, name="products-add-attribute"),
    path("<int:product_id>/variations", views.add_variation, name="products-add-variation"),
    path("<int:product_id>/variations/<int:variation_id>", views.delete_variation, name="products-delete-variation"),
    path("<str:identifier>", views.ProductDetail.as_view(), name="products-detail"),
]

# مسیرهای دسته‌بندی‌ها — زیر /api/v1/categories
categories_urlpatterns = [
    path("", views.CategoryCollection.as_view(), name="categories-collection"),
    path("<int:category_id>", views.CategoryDetail.as_view(), name="categories-detail"),
    path("<slug:slug>", views.CategoryPublicDetail.as_view(), name="categories-public-detail"),
]
