"""تست‌های اپ CRM."""


def test_create_list_search_and_delete(client, admin_headers):
    resp = client.post("/api/v1/crm/customers", headers=admin_headers, json={
        "name": "علی رضایی", "phone": "09121234567", "tags": ["VIP"], "score": 90,
    })
    assert resp.status_code == 201
    customer_id = resp.json()["id"]

    resp = client.get("/api/v1/crm/customers?search=علی", headers=admin_headers)
    assert any(c["id"] == customer_id for c in resp.json())

    resp = client.get("/api/v1/crm/stats", headers=admin_headers)
    assert resp.json()["vip"] >= 1

    assert client.delete(f"/api/v1/crm/customers/{customer_id}", headers=admin_headers).status_code == 200


def test_notes_flow(client, admin_headers):
    resp = client.post("/api/v1/crm/customers", headers=admin_headers, json={"name": "یادداشتی"})
    cid = resp.json()["id"]
    resp = client.post(f"/api/v1/crm/customers/{cid}/notes", headers=admin_headers, json={"text": "تماس گرفت"})
    assert resp.status_code == 201
    resp = client.get(f"/api/v1/crm/customers/{cid}/notes", headers=admin_headers)
    assert any(n["text"] == "تماس گرفت" for n in resp.json())


def test_customer_not_found(client, admin_headers):
    assert client.get("/api/v1/crm/customers/99999", headers=admin_headers).status_code == 404


def test_crm_requires_admin(client):
    assert client.get("/api/v1/crm/customers").status_code == 403
