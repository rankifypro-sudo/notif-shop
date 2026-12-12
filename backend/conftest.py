"""
fixtureهای مشترک تست — pytest-django با دیتابیس تست ایزولهٔ جنگو (sqlite in-memory).
Docker/Postgres لازم نیست؛ هر تست داخل تراکنش ایزوله اجرا و rollback می‌شود.
"""
import pytest
from rest_framework.test import APIClient

from apps.banners.models import Banner
from apps.blog.models import BlogPost
from apps.auth.services import hash_password
from apps.orders.models import Order  # noqa: F401  (ثبت مدل)
from apps.products.models import Category
from apps.promos.models import Promo
from apps.users.models import User

ADMIN_EMAIL = "admin@notif-shop.ir"
ADMIN_PASSWORD = "admin123456"


@pytest.fixture()
def client():
    return APIClient()


@pytest.fixture()
def seed(db):
    """دادهٔ پایه: ادمین + چند دسته‌بندی + یک بنر/پرومو/نوشتهٔ وبلاگ."""
    User.objects.create(
        email=ADMIN_EMAIL, full_name="ادمین تست",
        hashed_password=hash_password(ADMIN_PASSWORD),
        is_admin=True, role="admin", is_active=True,
    )
    for name, slug, icon, count in [("موبایل", "mobile", "mobile", 45),
                                    ("هندزفری", "headphone", "headphone", 65),
                                    ("پاوربانک", "powerbank", "powerbank", 30)]:
        Category.objects.create(name=name, slug=slug, icon=icon, product_count=count)
    Banner.objects.create(title="بنر تست", image="/images/test.jpg", placement="hero", is_active=True)
    Promo.objects.create(title="جشنواره تست", is_active=True)
    BlogPost.objects.create(title="مقاله تست", slug="test-post", is_published=True)
    return db


@pytest.fixture()
def admin_headers(client, seed):
    """هدر احراز هویت ادمین (لاگین واقعی از طریق API)."""
    resp = client.post("/api/v1/auth/login",
                       {"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
                       format="json")
    assert resp.status_code == 200, resp.content
    token = resp.json()["access_token"]
    return {"HTTP_AUTHORIZATION": f"Bearer {token}"}
