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
