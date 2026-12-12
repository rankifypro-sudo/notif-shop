from django.urls import path

from apps.crm import views

urlpatterns = [
    path("customers", views.customers_collection, name="crm-customers"),
    path("customers/<int:customer_id>", views.customer_detail, name="crm-customer-detail"),
    path("customers/<int:customer_id>/notes", views.customer_notes, name="crm-customer-notes"),
    path("stats", views.crm_stats, name="crm-stats"),
    path("sync-orders", views.crm_sync_orders, name="crm-sync-orders"),
]
