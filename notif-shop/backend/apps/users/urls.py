from django.urls import path

from apps.users import views

urlpatterns = [
    path("favorites", views.favorites_collection, name="favorites-collection"),
    path("favorites/<int:product_id>", views.favorite_detail, name="favorites-detail"),
    path("", views.users_collection, name="users-collection"),
    path("<int:user_id>", views.user_detail, name="users-detail"),
    path("<int:user_id>/toggle", views.toggle_user, name="users-toggle"),
]
