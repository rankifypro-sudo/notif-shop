from django.urls import path

from apps.promos import views

urlpatterns = [
    path("", views.promos_collection, name="promos-collection"),
    path("active", views.promos_active, name="promos-active"),
    path("<int:promo_id>", views.promo_detail, name="promos-detail"),
    path("<int:promo_id>/toggle", views.toggle_promo, name="promos-toggle"),
    path("codes", views.discount_codes_collection, name="discount-codes-collection"),
    path("codes/validate", views.discount_validate, name="discount-codes-validate"),
    path("codes/<int:code_id>", views.discount_code_detail, name="discount-codes-detail"),
    path("codes/<int:code_id>/toggle", views.toggle_discount_code, name="discount-codes-toggle"),
]
