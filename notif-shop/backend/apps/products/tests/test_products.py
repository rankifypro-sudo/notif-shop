"""تست‌های اپ Products."""


def test_list_products_returns_structure(client, seed):
    resp = client.get("/api/v1/products")
    assert resp.status_code == 200
    body = resp.json()
    assert set(body) >= {"items", "total", "page", "pages"}
    assert isinstance(body["items"], list)


def test_categories_seeded(client, seed):
    resp = client.get("/api/v1/categories")
    assert resp.status_code == 200
    slugs = {c["slug"] for c in resp.json()}
    assert "mobile" in slugs  # داده seed در conftest


def test_create_and_get_product_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/products", {
        "name": "محصول تست", "slug": "product-test-1", "price": 100000,
        "stock": 5,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    created = resp.json()
    assert created["slug"] == "product-test-1"

    resp = client.get("/api/v1/products/product-test-1")
    assert resp.status_code == 200
    assert resp.json()["name"] == "محصول تست"


def test_duplicate_slug_rejected(client, seed, admin_headers):
    payload = {"name": "تکراری", "slug": "dup-slug", "price": 1}
    client.post("/api/v1/products", payload, format="json", **admin_headers)
    resp = client.post("/api/v1/products", payload, format="json", **admin_headers)
    assert resp.status_code == 400


def test_create_product_requires_admin(client, seed):
    resp = client.post("/api/v1/products", {"name": "x", "slug": "x-1", "price": 1}, format="json")
    assert resp.status_code == 403


def test_product_not_found(client, seed):
    assert client.get("/api/v1/products/this-slug-does-not-exist").status_code == 404
