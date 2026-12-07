"""تست‌های اپ Banners."""


def test_list_and_active_banners(client):
    resp = client.get("/api/v1/banners")
    assert resp.status_code == 200
    hero = client.get("/api/v1/banners/active?placement=hero")
    assert hero.status_code == 200
    assert isinstance(hero.json(), list)


def test_create_update_toggle_delete_flow(client, admin_headers):
    resp = client.post("/api/v1/banners", headers=admin_headers, json={
        "title": "بنر تست", "image": "/images/test.jpg", "placement": "sidebar",
    })
    assert resp.status_code == 201
    banner_id = resp.json()["id"]

    resp = client.patch(f"/api/v1/banners/{banner_id}/toggle", headers=admin_headers)
    assert resp.json()["is_active"] is False

    resp = client.put(f"/api/v1/banners/{banner_id}", headers=admin_headers, json={"title": "بنر ویرایش‌شده"})
    assert resp.json()["title"] == "بنر ویرایش‌شده"

    resp = client.delete(f"/api/v1/banners/{banner_id}", headers=admin_headers)
    assert resp.status_code == 200


def test_invalid_placement_rejected(client, admin_headers):
    resp = client.post("/api/v1/banners", headers=admin_headers, json={
        "title": "غلط", "image": "/x.jpg", "placement": "footer",
    })
    assert resp.status_code == 422


def test_click_tracking_does_not_error(client, admin_headers):
    resp = client.post("/api/v1/banners", headers=admin_headers, json={"title": "c", "image": "/c.jpg"})
    banner_id = resp.json()["id"]
    assert client.post(f"/api/v1/banners/{banner_id}/click").status_code == 200
    assert client.post("/api/v1/banners/999999/click").status_code == 200  # بی‌سروصدا رد می‌شود


def test_create_requires_admin(client):
    assert client.post("/api/v1/banners", json={"title": "x", "image": "/x.jpg"}).status_code == 403
