"""تست‌های اپ Dashboard."""


def test_stats_requires_admin(client, seed):
    assert client.get("/api/v1/dashboard/stats").status_code == 403


def test_stats_shape(client, seed, admin_headers):
    resp = client.get("/api/v1/dashboard/stats", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    for key in ("total_products", "total_orders", "low_stock_count",
                "new_orders_today", "total_sales_today", "new_customers"):
        assert key in body
    assert body["total_products"] >= 0


def test_sales_chart_and_category_sales(client, seed, admin_headers):
    resp = client.get("/api/v1/dashboard/sales-chart", **admin_headers)
    assert resp.status_code == 200
    assert len(resp.json()) == 12

    resp = client.get("/api/v1/dashboard/category-sales", **admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_top_products_endpoint(client, seed, admin_headers):
    resp = client.get("/api/v1/dashboard/top-products", **admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_notifications_requires_admin(client, seed):
    assert client.get("/api/v1/dashboard/notifications").status_code == 403
    assert client.post("/api/v1/dashboard/notifications/seen").status_code == 403


def test_notifications_flow(client, seed, admin_headers):
    """فید واقعی از دیتابیس ساخته می‌شود: سرنخ جدید ← اعلان؛ دیده شد ← شمارنده صفر."""
    from apps.notifbot.models import Lead

    resp = client.get("/api/v1/dashboard/notifications", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    assert set(body) == {"items", "unread_count", "last_seen"}
    base_items = len(body["items"])

    Lead.objects.create(name="مشتری تست", phone="09000000000", note="خواهش می‌کنم تماس بگیرید", status="new")
    resp = client.get("/api/v1/dashboard/notifications", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    assert any(i["type"] == "lead" and i["id"].startswith("lead-") for i in body["items"])
    assert body["unread_count"] == base_items + 1

    # بعد از علامت خواندن — شمارنده صفر می‌شود ولی آیتم‌ها (دنیای واقعی) باقی می‌مانند
    resp = client.post("/api/v1/dashboard/notifications/seen", **admin_headers)
    assert resp.status_code == 200
    assert resp.json()["ok"] is True
    resp = client.get("/api/v1/dashboard/notifications", **admin_headers)
    assert resp.json()["unread_count"] == 0
    assert len(resp.json()["items"]) == base_items + 1
