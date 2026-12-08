"""تست‌های اپ Orders."""


def _create_order(client):
    return client.post("/api/v1/orders", {
        "customer_name": "مشتری تست",
        "customer_phone": "09120000000",
        "items": [{"price": 100000, "quantity": 2}, {"price": 50000, "quantity": 1}],
    }, format="json")


def test_create_order_computes_total(client, seed):
    resp = _create_order(client)
    assert resp.status_code == 201, resp.content
    body = resp.json()
    assert body["total_amount"] == 100000 * 2 + 50000
    assert body["status"] == "pending"
    assert body["order_number"].startswith("NO-")
    assert len(body["items"]) == 2


def test_list_and_update_status_requires_admin(client, seed, admin_headers):
    order_id = _create_order(client).json()["id"]
    assert client.get("/api/v1/orders").status_code == 403

    resp = client.patch(f"/api/v1/orders/{order_id}/status", {"status": "processing"},
                        format="json", **admin_headers)
    assert resp.status_code == 200
    assert resp.json()["status"] == "processing"


def test_invalid_status_rejected(client, seed, admin_headers):
    order_id = _create_order(client).json()["id"]
    resp = client.patch(f"/api/v1/orders/{order_id}/status", {"status": "shipped"},
                        format="json", **admin_headers)
    assert resp.status_code == 422


def test_order_not_found(client, seed, admin_headers):
    assert client.get("/api/v1/orders/99999", **admin_headers).status_code == 404


# ─── کد تخفیف + نوتیف سفارش ───────────────────────────────
from apps.orders.models import Order
from apps.promos.models import DiscountCode


def _make_codes():
    DiscountCode.objects.update_or_create(
        code="TEST10",
        defaults={"description": "تست ۱۰٪", "discount_type": "percent",
                  "discount_value": 10, "min_total": 0, "is_active": True},
    )
    DiscountCode.objects.update_or_create(
        code="TEST100K",
        defaults={"description": "تست مبلغی", "discount_type": "amount",
                  "discount_value": 100_000, "min_total": 500_000, "is_active": True},
    )


def test_order_applies_percent_discount(client, seed):
    _make_codes()
    resp = client.post("/api/v1/orders", {
        "customer_name": "مشتری تست",
        "customer_phone": "09120000000",
        "discount_code": "test10",  # حروف کوچک — باید نرمال شود
        "items": [{"price": 1_000_000, "quantity": 1}],
    }, format="json")
    assert resp.status_code == 201, resp.content
    body = resp.json()
    assert body["total_amount"] == 900_000
    assert body["discount_amount"] == 100_000
    assert body["discount_code"] == "TEST10"
    assert DiscountCode.objects.get(code="TEST10").used_count == 1


def test_order_rejects_invalid_discount_code(client, seed):
    _make_codes()
    resp = client.post("/api/v1/orders", {
        "customer_name": "مشتری تست",
        "customer_phone": "09120000000",
        "discount_code": "NOPE",
        "items": [{"price": 1_000_000, "quantity": 1}],
    }, format="json")
    assert resp.status_code == 400
    assert "کد تخفیف" in resp.json()["detail"]
    assert Order.objects.count() == 0


def test_order_enforces_min_total(client, seed):
    _make_codes()
    resp = client.post("/api/v1/orders", {
        "customer_name": "مشتری تست",
        "customer_phone": "09120000000",
        "discount_code": "TEST100K",  # حداقل ۵۰۰k لازم است
        "items": [{"price": 100_000, "quantity": 1}],
    }, format="json")
    assert resp.status_code == 400
    assert "حداقل" in resp.json()["detail"]


def test_discount_validate_endpoint(client, seed):
    _make_codes()
    ok = client.post("/api/v1/promos/codes/validate", {"code": "TEST10", "total": 2_000_000}, format="json")
    assert ok.status_code == 200
    assert ok.json()["discount_amount"] == 200_000
    assert ok.json()["final_total"] == 1_800_000
    bad = client.post("/api/v1/promos/codes/validate", {"code": "TEST10", "total": -5}, format="json")
    assert bad.status_code == 422  # min_value اعتبارسنجی DRF


# ─── سفارش‌های مشتری (/orders/mine) ───────────────────────
from django.conf import settings
from apps.auth.services import create_access_token
from apps.users.models import User


def _customer_headers():
    user, _ = User.objects.get_or_create(
        phone="09121112233",
        defaults={"full_name": "مشتری خودم", "hashed_password": "x", "is_active": True, "role": "customer"},
    )
    return {"HTTP_AUTHORIZATION": f"Bearer {create_access_token(user.id)}"}, user


def test_my_orders_lists_only_own_phone(client, seed):
    headers, user = _customer_headers()
    client.post("/api/v1/orders", {
        "customer_name": "مشتری من", "customer_phone": "09121112233",
        "items": [{"price": 100_000, "quantity": 1}],
    }, format="json", **headers)
    client.post("/api/v1/orders", {
        "customer_name": "دیگری", "customer_phone": "09124445566",
        "items": [{"price": 100_000, "quantity": 1}],
    }, format="json")
    resp = client.get("/api/v1/orders/mine", **headers)
    assert resp.status_code == 200
    names = [o["customer_name"] for o in resp.json()]
    assert names == ["مشتری من"]


def test_customer_can_cancel_own_pending_order(client, seed):
    headers, user = _customer_headers()
    created = client.post("/api/v1/orders", {
        "customer_name": "مشتری من", "customer_phone": "09121112233",
        "items": [{"price": 100_000, "quantity": 1}],
    }, format="json", **headers).json()
    resp = client.post(f"/api/v1/orders/mine/{created['id']}/cancel", **headers)
    assert resp.status_code == 200, resp.content
    assert resp.json()["status"] == "cancelled"


def test_customer_cannot_cancel_others_order(client, seed):
    headers, user = _customer_headers()
    created = client.post("/api/v1/orders", {
        "customer_name": "دیگری", "customer_phone": "09124445566",
        "items": [{"price": 100_000, "quantity": 1}],
    }, format="json").json()
    resp = client.post(f"/api/v1/orders/mine/{created['id']}/cancel", **headers)
    assert resp.status_code == 404


def test_mine_requires_auth(client, seed):
    assert client.get("/api/v1/orders/mine").status_code == 403
