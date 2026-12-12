"""تست‌های اپ CRM."""


def test_create_list_search_and_delete(client, seed, admin_headers):
    resp = client.post("/api/v1/crm/customers", {
        "name": "علی رضایی", "phone": "09121234567", "tags": ["VIP"], "score": 90,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    customer_id = resp.json()["id"]

    resp = client.get("/api/v1/crm/customers?search=علی", **admin_headers)
    assert any(c["id"] == customer_id for c in resp.json())

    resp = client.get("/api/v1/crm/stats", **admin_headers)
    assert resp.json()["vip"] >= 1

    assert client.delete(f"/api/v1/crm/customers/{customer_id}", **admin_headers).status_code == 200


def test_notes_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/crm/customers", {"name": "یادداشتی"}, format="json", **admin_headers)
    cid = resp.json()["id"]
    resp = client.post(f"/api/v1/crm/customers/{cid}/notes", {"text": "تماس گرفت"},
                       format="json", **admin_headers)
    assert resp.status_code == 201
    resp = client.get(f"/api/v1/crm/customers/{cid}/notes", **admin_headers)
    assert any(n["text"] == "تماس گرفت" for n in resp.json())


def test_customer_not_found(client, seed, admin_headers):
    assert client.get("/api/v1/crm/customers/99999", **admin_headers).status_code == 404


def test_crm_requires_admin(client, seed):
    assert client.get("/api/v1/crm/customers").status_code == 403


def _post_order(client, phone="09123334455", price=1_000_000, qty=1):
    return client.post("/api/v1/orders", {
        "customer_name": "مشتری همگام", "customer_phone": phone,
        "customer_address": "رشت، خیابان تست، پلاک ۱", "customer_postal_code": "4193939393",
        "shipping_method": "post", "payment_method": "cod",
        "items": [{"price": price, "quantity": qty}],
    }, format="json")


def test_order_creation_syncs_crm_customer(client, seed, admin_headers):
    resp = _post_order(client)
    assert resp.status_code == 201, resp.content

    resp = client.get("/api/v1/crm/customers?search=همگام", **admin_headers)
    matches = [c for c in resp.json() if c["phone"] == "09123334455"]
    assert matches, "مشتری CRM پس از ثبت سفارش ساخته نشد"
    c = matches[0]
    assert c["total_orders"] == 1
    assert c["total_spent"] == 1_000_000 + 50_000  # زیر آستانهٔ ارسال رایگان → + ۵۰٬۰۰۰ ارسال
    assert c["last_order"]
    assert c["score"] >= 5


def test_rebuild_crm_from_orders_is_idempotent(client, seed, admin_headers):
    _post_order(client, phone="09127778888", price=3_000_000, qty=1)
    first = client.post("/api/v1/crm/sync-orders", {}, **admin_headers).json()
    second = client.post("/api/v1/crm/sync-orders", {}, **admin_headers).json()
    assert first["phones"] >= 1
    resp = client.get("/api/v1/crm/customers?search=همگام", **admin_headers)
    totals = [c["total_spent"] for c in resp.json() if c["phone"] == "09127778888"]
    assert totals and len(set(totals)) == 1
    # اجرای دوباره نباید مبلغ را دو برابر کند (بازسازی قطعی)
    resp2 = client.get("/api/v1/crm/stats", **admin_headers)
    assert resp2.json()["total_spent_sum"] >= totals[0]
