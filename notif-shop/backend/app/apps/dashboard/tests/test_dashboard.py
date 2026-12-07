"""تست‌های اپ Dashboard."""


def test_stats_requires_admin(client):
    assert client.get("/api/v1/dashboard/stats").status_code == 403


def test_stats_shape(client, admin_headers):
    resp = client.get("/api/v1/dashboard/stats", headers=admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    for key in ("total_products", "total_orders", "low_stock_count",
                "new_orders_today", "total_sales_today", "new_customers"):
        assert key in body
    assert body["total_products"] >= 0


def test_sales_chart_and_category_sales(client, admin_headers):
    resp = client.get("/api/v1/dashboard/sales-chart", headers=admin_headers)
    assert resp.status_code == 200
    assert len(resp.json()) == 12

    resp = client.get("/api/v1/dashboard/category-sales", headers=admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)
