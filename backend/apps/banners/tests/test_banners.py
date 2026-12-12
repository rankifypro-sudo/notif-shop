"""تست‌های اپ Banners."""


def test_list_requires_admin_active_is_public(client, seed, admin_headers):
    assert client.get("/api/v1/banners").status_code == 403            # لیست مدیریت: فقط ادمین
    assert client.get("/api/v1/banners", **admin_headers).status_code == 200
    hero = client.get("/api/v1/banners/active?placement=hero")
    assert hero.status_code == 200
    assert isinstance(hero.json(), list)


def test_create_update_toggle_delete_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/banners", {
        "title": "بنر تست", "image": "/images/test.jpg", "placement": "sidebar_left",
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    banner_id = resp.json()["id"]

    resp = client.patch(f"/api/v1/banners/{banner_id}/toggle", **admin_headers)
    assert resp.json()["is_active"] is False

    resp = client.put(f"/api/v1/banners/{banner_id}", {"title": "بنر ویرایش‌شده"},
                      format="json", **admin_headers)
    assert resp.json()["title"] == "بنر ویرایش‌شده"

    resp = client.delete(f"/api/v1/banners/{banner_id}", **admin_headers)
    assert resp.status_code == 200


def test_invalid_placement_rejected(client, seed, admin_headers):
    resp = client.post("/api/v1/banners", {
        "title": "غلط", "image": "/x.jpg", "placement": "footer",
    }, format="json", **admin_headers)
    assert resp.status_code == 422


def test_click_tracking_does_not_error(client, seed, admin_headers):
    resp = client.post("/api/v1/banners", {"title": "c", "image": "/c.jpg"},
                       format="json", **admin_headers)
    banner_id = resp.json()["id"]
    assert client.post(f"/api/v1/banners/{banner_id}/click").status_code == 200
    assert client.post("/api/v1/banners/999999/click").status_code == 200  # بنر ناموجود خطا نیست


def test_create_requires_admin(client, seed):
    assert client.post("/api/v1/banners", {"title": "x", "image": "/x.jpg"}, format="json").status_code == 403
