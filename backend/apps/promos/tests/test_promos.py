"""تست‌های اپ Promos."""


def test_list_promos_requires_admin(client, seed, admin_headers):
    assert client.get("/api/v1/promos").status_code == 403
    resp = client.get("/api/v1/promos", **admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_crud_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/promos", {"title": "جشنواره تست", "cta_text": "خرید"},
                       format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    promo_id = resp.json()["id"]

    resp = client.patch(f"/api/v1/promos/{promo_id}/toggle", **admin_headers)
    assert resp.json()["is_active"] is False

    resp = client.put(f"/api/v1/promos/{promo_id}", {"title": "جشنواره ویرایش‌شده"},
                      format="json", **admin_headers)
    assert resp.json()["title"] == "جشنواره ویرایش‌شده"

    assert client.delete(f"/api/v1/promos/{promo_id}", **admin_headers).status_code == 200
    assert client.put(f"/api/v1/promos/{promo_id}", {"title": "x"}, format="json", **admin_headers).status_code == 404


def test_discount_code_not_yet_active(client, seed, admin_headers):
    from datetime import timedelta
    from django.utils import timezone

    future = (timezone.now() + timedelta(days=3)).isoformat()
    resp = client.post("/api/v1/promos/codes", {
        "code": "FUTURE10", "discount_type": "percent", "discount_value": 10, "starts_at": future,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content

    bad = client.post("/api/v1/promos/codes/validate", {"code": "FUTURE10", "total": 1_000_000}, format="json")
    assert bad.status_code == 400
    assert "هنوز فعال نشده" in bad.json()["detail"]


def test_discount_code_window_ordering_rejected(client, seed, admin_headers):
    resp = client.post("/api/v1/promos/codes", {
        "code": "BADWINDOW", "discount_type": "percent", "discount_value": 10,
        "starts_at": "2026-12-31T00:00:00Z", "expires_at": "2026-01-01T00:00:00Z",
    }, format="json", **admin_headers)
    assert resp.status_code == 422


def test_discount_code_customer_scoped(client, seed, admin_headers):
    # مشتری CRM بساز
    cust = client.post("/api/v1/crm/customers", {"name": "مشتری اختصاصی", "phone": "09125556677"},
                       format="json", **admin_headers)
    assert cust.status_code == 201, cust.content
    cid = cust.json()["id"]

    resp = client.post("/api/v1/promos/codes", {
        "code": "VIP25", "discount_type": "percent", "discount_value": 25, "customer_id": cid,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    assert resp.json()["customer_id"] == cid
    assert resp.json()["customer_name"] == "مشتری اختصاصی"

    # بدون موبایل / موبایل غیرمجاز → رد
    no_phone = client.post("/api/v1/promos/codes/validate", {"code": "VIP25", "total": 1_000_000}, format="json")
    assert no_phone.status_code == 400
    wrong = client.post("/api/v1/promos/codes/validate", {"code": "VIP25", "total": 1_000_000, "phone": "09120000000"}, format="json")
    assert wrong.status_code == 400
    # موبایل درست (حتی با صفر حذف‌شده/پیش‌شماره ۹۸) → قبول
    ok = client.post("/api/v1/promos/codes/validate", {"code": "VIP25", "total": 1_000_000, "phone": "+989125556677"}, format="json")
    assert ok.status_code == 200, ok.content
    assert ok.json()["discount_amount"] == 250_000
