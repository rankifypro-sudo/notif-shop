from django.urls import path

from apps.seo import views

urlpatterns = [
    path("analyze", views.analyze, name="seo-analyze"),
]
