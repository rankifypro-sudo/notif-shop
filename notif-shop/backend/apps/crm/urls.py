from django.urls import path

from apps.crm import views

urlpatterns = [
    path("customers", views.customers_collection, name="crm-customers"),
    path("customers/<int:customer_id>", views.customer_detail, name="crm-customer-detail"),
    path("customers/<int:customer_id>/notes", views.customer_notes, name="crm-customer-notes"),
    path("stats", views.crm_stats, name="crm-stats"),
    path("chat/ai", views.chat_ai, name="crm-chat-ai"),
    path("chat/support", views.chat_support, name="crm-chat-support"),
    path("chat/messages", views.chat_messages, name="crm-chat-messages"),
]
