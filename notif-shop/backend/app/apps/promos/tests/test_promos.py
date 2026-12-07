"""تست‌های اپ Promos."""


def test_list_promos(client):
    resp = client.get("/api/v1/promos")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_crud_flow(client, admin_headers):
    resp = client.post("/api/v1/promos", headers=admin_headers, json={"title": "جشنواره تست", "cta_text": "خرید"})
    assert resp.status_code == 201
    promo_id = resp.json()["id"]

    resp = client.patch(f"/api/v1/promos/{promo_id}/toggle", headers=admin_headers)
    assert resp.json()["is_active"] is False

    resp = client.put(f"/api/v1/promos/{promo_id}", headers=admin_headers, json={"title": "جشنواره ویرایش‌شده"})
    assert resp.json()["title"] == "جشنواره ویرایش‌شده"

    assert client.delete(f"/api/v1/promos/{promo_id}", headers=admin_headers).status_code == 200
    assert client.put(f"/api/v1/promos/{promo_id}", headers=admin_headers, json={"title": "x"}).status_code == 404
