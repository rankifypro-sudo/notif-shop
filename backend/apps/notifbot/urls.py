from django.urls import path

from . import views, admin_views

urlpatterns = [
    # عمومی
    path("config", views.config, name="notifbot-config"),
    path("chat", views.chat, name="notifbot-chat"),
    path("feedback", views.feedback, name="notifbot-feedback"),
    path("health", views.health, name="notifbot-health"),
    path("live/start", views.live_start, name="notifbot-live-start"),
    path("live/send", views.live_send, name="notifbot-live-send"),
    path("live/poll", views.live_poll, name="notifbot-live-poll"),
    path("tg", views.telegram_webhook, name="notifbot-tg"),
    path("bale/<str:secret>", views.bale_webhook, name="notifbot-bale"),
    # مدیریتی
    path("admin/stats", admin_views.stats, name="notifbot-admin-stats"),
    path("admin/resync", admin_views.resync, name="notifbot-admin-resync"),
    path("admin/items", admin_views.items, name="notifbot-admin-items"),
    path("admin/bale/test", admin_views.bale_test, name="notifbot-admin-bale-test"),
    path("admin/bale/set-webhook", admin_views.bale_set_webhook, name="notifbot-admin-bale-set-webhook"),
    path("admin/leads", admin_views.leads_list, name="notifbot-admin-leads"),
    path("admin/leads/<int:lead_id>/done", admin_views.lead_done, name="notifbot-admin-lead-done"),
    path("admin/llm/test", admin_views.llm_test, name="notifbot-admin-llm-test"),
    path("admin/tg/set-webhook", admin_views.tg_set_webhook, name="notifbot-admin-tg-set-webhook"),
    path("admin/chat-logs", admin_views.chat_logs, name="notifbot-admin-chat-logs"),
]
