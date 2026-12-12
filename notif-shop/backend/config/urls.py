"""
ریشهٔ URLهای پروژه — همهٔ APIها زیر /api/v1 و بدون هیچ آدرس /admin (تصمیم پروژه:
پنل مدیریت کاملاً جدا و اختصاصی فرانت‌اند است).
"""
from django.urls import include, path, re_path

from apps.common import views as common_views
from apps.common import settings_views
from apps.products.urls import categories_urlpatterns, product_urlpatterns
from apps.products import views as product_views
from apps.orders import views as order_views
from apps.banners import views as banner_views
from apps.promos import views as promo_views
from apps.users import views as user_views

API_PREFIX = "api/v1/"

urlpatterns = [
    # ریشه و سلامت سرویس
    path("", common_views.root, name="root"),
    path("health", common_views.health, name="health"),

    # تنظیمات سایت (عمومی + ادمین)
    path(f"{API_PREFIX}settings/public", settings_views.public_settings, name="settings-public"),
    path(f"{API_PREFIX}settings/admin", settings_views.admin_settings, name="settings-admin"),
    path(f"{API_PREFIX}settings/upload-image", settings_views.upload_setting_image, name="settings-upload-image"),
    path(f"{API_PREFIX}settings/upload-logo", settings_views.upload_logo, name="settings-upload-logo"),

    # اپ‌های API نسخهٔ ۱
    path(f"{API_PREFIX}auth/", include("apps.auth.urls")),
    path(f"{API_PREFIX}users/", include("apps.users.urls")),
    path(f"{API_PREFIX}products/", include(product_urlpatterns)),
    path(f"{API_PREFIX}categories/", include(categories_urlpatterns)),
    path(f"{API_PREFIX}orders/", include("apps.orders.urls")),
    path(f"{API_PREFIX}banners/", include("apps.banners.urls")),
    path(f"{API_PREFIX}promos/", include("apps.promos.urls")),
    path(f"{API_PREFIX}blog/", include("apps.blog.urls")),
    path(f"{API_PREFIX}crm/", include("apps.crm.urls")),
    path(f"{API_PREFIX}dashboard/", include("apps.dashboard.urls")),
    path(f"{API_PREFIX}analytics/", include("apps.dashboard.analytics_urls")),
    path(f"{API_PREFIX}seo/", include("apps.seo.urls")),
    path(f"{API_PREFIX}notifbot/", include("apps.notifbot.urls")),

    # aliasهای بدون اسلش پایانی برای کالکشن‌ها (قرارداد فرانت) — منطق viewها مشترک است
    path(f"{API_PREFIX}products", product_views.ProductCollection.as_view(), name="products-collection-alias"),
    path(f"{API_PREFIX}categories", product_views.CategoryCollection.as_view(), name="categories-collection-alias"),
    path(f"{API_PREFIX}orders", order_views.OrderCollection.as_view(), name="orders-collection-alias"),
    path(f"{API_PREFIX}banners", banner_views.banners_collection, name="banners-collection-alias"),
    path(f"{API_PREFIX}promos", promo_views.promos_collection, name="promos-collection-alias"),
    path(f"{API_PREFIX}users", user_views.users_collection, name="users-collection-alias"),

    # سرو ایمن فایل‌های آپلودشده
    re_path(r"^uploads/(?P<path>.+)$", common_views.serve_upload, name="uploads"),
]
