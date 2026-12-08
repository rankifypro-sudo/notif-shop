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
