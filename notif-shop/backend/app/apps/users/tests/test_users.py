"""تست‌های اپ Users (نیازمند توکن ادمین)."""


def test_admin_can_create_list_and_toggle_user(client, admin_headers):
    # ایجاد کاربر
    resp = client.post("/api/v1/users", headers=admin_headers, json={
        "full_name": "کارمند تست", "email": "staff@test.com",
        "password": "test123", "role": "support",
    })
    assert resp.status_code == 201
    user_id = resp.json()["id"]

    # لیست شامل کاربر جدید
    resp = client.get("/api/v1/users", headers=admin_headers)
    assert any(u["email"] == "staff@test.com" for u in resp.json())

    # toggle فعال/غیرفعال
    resp = client.patch(f"/api/v1/users/{user_id}/toggle", headers=admin_headers)
    assert resp.status_code == 200
    assert resp.json()["is_active"] is False


def test_duplicate_email_rejected(client, admin_headers):
    payload = {"full_name": "کاربر تکراری", "email": "dup@test.com", "password": "test123", "role": "customer"}
    client.post("/api/v1/users", headers=admin_headers, json=payload)
    resp = client.post("/api/v1/users", headers=admin_headers, json=payload)
    assert resp.status_code == 400


def test_invalid_role_rejected(client, admin_headers):
    resp = client.post("/api/v1/users", headers=admin_headers, json={
        "full_name": "نقش بد", "email": "role@test.com", "password": "test123", "role": "hacker",
    })
    assert resp.status_code == 422  # خطای اعتبارسنجی Pydantic


def test_users_require_admin(client):
    assert client.get("/api/v1/users").status_code == 403  # بدون توکن → HTTPBearer
