from django.urls import path

from apps.seo import views

urlpatterns = [
    path("analyze", views.analyze, name="seo-analyze"),
    path("technical", views.technical_seo, name="seo-technical"),
    path("public", views.public_technical_seo, name="seo-public"),
    path("sitemap-data", views.sitemap_data_view, name="seo-sitemap-data"),
]
