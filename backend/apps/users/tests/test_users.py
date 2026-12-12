"""تست‌های اپ Users (نیازمند توکن ادمین)."""


def test_admin_can_create_list_and_toggle_user(client, seed, admin_headers):
    resp = client.post("/api/v1/users", {
        "full_name": "کارمند تست", "email": "staff@test.com",
        "password": "test123", "role": "support",
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    user_id = resp.json()["id"]

    resp = client.get("/api/v1/users", **admin_headers)
    assert any(u["email"] == "staff@test.com" for u in resp.json())

    resp = client.patch(f"/api/v1/users/{user_id}/toggle", **admin_headers)
    assert resp.status_code == 200
    assert resp.json()["is_active"] is False


def test_duplicate_email_rejected(client, seed, admin_headers):
    payload = {"full_name": "کاربر تکراری", "email": "dup@test.com", "password": "test123", "role": "customer"}
    client.post("/api/v1/users", payload, format="json", **admin_headers)
    resp = client.post("/api/v1/users", payload, format="json", **admin_headers)
    assert resp.status_code == 400


def test_invalid_role_rejected(client, seed, admin_headers):
    resp = client.post("/api/v1/users", {
        "full_name": "نقش بد", "email": "role@test.com", "password": "test123", "role": "hacker",
    }, format="json", **admin_headers)
    assert resp.status_code == 422  # خطای اعتبارسنجی serializer


def test_users_require_admin(client, seed):
    assert client.get("/api/v1/users").status_code == 403


# ─── علاقه‌مندی‌های هر مشتری (per-user) ───────────────────
import pytest

from apps.auth.services import create_access_token
from apps.products.models import Product, Category
from apps.users.models import User


def _customer(phone):
    user, _ = User.objects.get_or_create(
        phone=phone,
        defaults={"full_name": f"مشتری {phone[-4:]}", "hashed_password": "x",
                  "is_active": True, "role": "customer"},
    )
    return user


def _headers(user):
    return {"HTTP_AUTHORIZATION": f"Bearer {create_access_token(user.id)}"}


def _product():
    cat = Category.objects.create(name="تست", slug="fav-test-cat", icon="mobile", product_count=1)
    return Product.objects.create(name="محصول تست علاقه‌مندی", slug="fav-test-product",
                                  price=100_000, stock=5, category=cat)


def test_favorites_are_isolated_per_user(client, seed):
    product = _product()
    alice, bob = _customer("09121110001"), _customer("09121110002")

    # ناشناس → 403
    assert client.post("/api/v1/users/favorites", {"product_id": product.id}, format="json").status_code == 403

    # آلیس اضافه می‌کند
    resp = client.post("/api/v1/users/favorites", {"product_id": product.id},
                       format="json", **_headers(alice))
    assert resp.status_code == 201

    # آلیس می‌بیند، باب نمی‌بیند
    a_list = client.get("/api/v1/users/favorites", **_headers(alice)).json()
    b_list = client.get("/api/v1/users/favorites", **_headers(bob)).json()
    assert [p["id"] for p in a_list] == [product.id]
    assert b_list == []

    # باب همان محصول را اضافه می‌کند؛ با حذفِ آلیس، باب هنوز دارد
    client.post("/api/v1/users/favorites", {"product_id": product.id},
                format="json", **_headers(bob))
    client.delete(f"/api/v1/users/favorites/{product.id}", **_headers(alice))
    assert client.get("/api/v1/users/favorites", **_headers(alice)).json() == []
    assert [p["id"] for p in client.get("/api/v1/users/favorites", **_headers(bob)).json()] == [product.id]


def test_favorites_rejects_missing_or_unknown_product(client, seed):
    alice = _customer("09121110003")
    h = _headers(alice)
    assert client.post("/api/v1/users/favorites", {}, format="json", **h).status_code == 422
    assert client.post("/api/v1/users/favorites", {"product_id": 999999},
                       format="json", **h).status_code == 404


def test_favorites_toggle_remove_missing_returns_404(client, seed):
    alice = _customer("09121110004")
    resp = client.delete("/api/v1/users/favorites/123456", **_headers(alice))
    assert resp.status_code == 404
