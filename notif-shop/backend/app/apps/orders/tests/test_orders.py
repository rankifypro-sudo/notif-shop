"""تست‌های اپ Orders."""


def _create_order(client):
    return client.post("/api/v1/orders", json={
        "customer_name": "مشتری تست",
        "customer_phone": "09120000000",
        "items": [{"price": 100000, "quantity": 2}, {"price": 50000, "quantity": 1}],
    })


def test_create_order_computes_total(client):
    resp = _create_order(client)
    assert resp.status_code == 201, resp.text
    body = resp.json()
    assert body["total_amount"] == 100000 * 2 + 50000
    assert body["status"] == "pending"
    assert body["order_number"].startswith("NO-")
    assert len(body["items"]) == 2


def test_list_and_update_status_requires_admin(client, admin_headers):
    order_id = _create_order(client).json()["id"]
    assert client.get("/api/v1/orders").status_code == 403

    resp = client.patch(f"/api/v1/orders/{order_id}/status", headers=admin_headers, json={"status": "processing"})
    assert resp.status_code == 200
    assert resp.json()["status"] == "processing"


def test_invalid_status_rejected(client, admin_headers):
    order_id = _create_order(client).json()["id"]
    resp = client.patch(f"/api/v1/orders/{order_id}/status", headers=admin_headers, json={"status": "shipped"})
    assert resp.status_code == 422


def test_order_not_found(client, admin_headers):
    assert client.get("/api/v1/orders/99999", headers=admin_headers).status_code == 404
