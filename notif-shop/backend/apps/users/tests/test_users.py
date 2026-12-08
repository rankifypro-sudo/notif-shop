"""تست‌های اپ Users (نیازمند توکن ادمین)."""


def test_admin_can_create_list_and_toggle_user(client, seed, admin_headers):
    resp = client.post("/api/v1/users", {
        "full_name": "کارمند تست", "email": "staff@test.com",
        "password": "test123", "role": "support",
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    user_id = resp.json()["id"]

    resp = client.get("/api/v1/users", **admin_headers)
    assert any(u["email"] == "staff@test.com" for u in resp.json())

    resp = client.patch(f"/api/v1/users/{user_id}/toggle", **admin_headers)
    assert resp.status_code == 200
    assert resp.json()["is_active"] is False


def test_duplicate_email_rejected(client, seed, admin_headers):
    payload = {"full_name": "کاربر تکراری", "email": "dup@test.com", "password": "test123", "role": "customer"}
    client.post("/api/v1/users", payload, format="json", **admin_headers)
    resp = client.post("/api/v1/users", payload, format="json", **admin_headers)
    assert resp.status_code == 400


def test_invalid_role_rejected(client, seed, admin_headers):
    resp = client.post("/api/v1/users", {
        "full_name": "نقش بد", "email": "role@test.com", "password": "test123", "role": "hacker",
    }, format="json", **admin_headers)
    assert resp.status_code == 422  # خطای اعتبارسنجی serializer


def test_users_require_admin(client, seed):
    assert client.get("/api/v1/users").status_code == 403
