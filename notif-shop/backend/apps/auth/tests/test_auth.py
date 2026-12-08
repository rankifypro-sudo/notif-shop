"""تست‌های اپ Auth."""

ADMIN = ("admin@notif-shop.ir", "admin123456")


def test_login_success_returns_token_and_user(client, seed):
    resp = client.post("/api/v1/auth/login", {"email": ADMIN[0], "password": ADMIN[1]}, format="json")
    assert resp.status_code == 200
    body = resp.json()
    assert body["access_token"]
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == ADMIN[0]
    assert body["user"]["is_admin"] is True


def test_login_wrong_password(client, seed):
    resp = client.post("/api/v1/auth/login", {"email": ADMIN[0], "password": "wrong"}, format="json")
    assert resp.status_code == 401


def test_me_requires_and_accepts_token(client, seed, admin_headers):
    assert client.get("/api/v1/auth/me").status_code == 403  # بدون توکن
    resp = client.get("/api/v1/auth/me", **admin_headers)
    assert resp.status_code == 200
    assert resp.json()["email"] == ADMIN[0]
