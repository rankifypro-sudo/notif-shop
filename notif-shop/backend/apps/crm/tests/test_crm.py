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
