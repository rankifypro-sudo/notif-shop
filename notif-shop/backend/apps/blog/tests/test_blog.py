"""تست‌های اپ Blog."""


def test_seeded_posts_listed(client, seed):
    resp = client.get("/api/v1/blog/posts")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_create_post_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/blog/posts", {
        "title": "مقاله تست", "slug": "test-post-1", "is_published": True,
        "content": "کلمه کلیدی " + "متن " * 320, "focus_keyword": "کلمه کلیدی",
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    post = resp.json()
    assert post["seo_score"] > 0

    slug_resp = client.get("/api/v1/blog/posts/slug/test-post-1")
    assert slug_resp.status_code == 200
    assert slug_resp.json()["views"] >= 1


def test_duplicate_slug_rejected(client, seed, admin_headers):
    payload = {"title": "تکراری", "slug": "dup-post", "is_published": False}
    client.post("/api/v1/blog/posts", payload, format="json", **admin_headers)
    resp = client.post("/api/v1/blog/posts", payload, format="json", **admin_headers)
    assert resp.status_code == 400


def test_slug_route_not_shadowed_by_id_route(client, seed, admin_headers):
    client.post("/api/v1/blog/posts", {"title": "Slug Test", "slug": "slug-check"},
                format="json", **admin_headers)
    resp = client.get("/api/v1/blog/posts/slug/slug-check")
    assert resp.status_code == 200
    assert resp.json()["slug"] == "slug-check"


def test_categories_and_tags_crud(client, seed, admin_headers):
    c = client.post("/api/v1/blog/categories", {"name": "راهنما", "slug": "guide"},
                    format="json", **admin_headers)
    assert c.status_code == 201
    t = client.post("/api/v1/blog/tags", {"name": "آیفون", "slug": "iphone"},
                    format="json", **admin_headers)
    assert t.status_code == 201
    assert client.get("/api/v1/blog/categories").status_code == 200
    assert client.get("/api/v1/blog/tags").status_code == 200
