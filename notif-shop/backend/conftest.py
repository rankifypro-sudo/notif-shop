"""
fixtureهای مشترک تست (pytest) — دیتابیس SQLite in-memory کاملاً جدا از دیتابیس واقعی.
Docker/Postgres لازم نیست؛ هر تست با دیتابیس تمیز اجرا می‌شود.
"""
import os
import sys
from pathlib import Path

# ─── متغیرهای محیطی BEFORE import کردن پکیج app ───
os.environ["DATABASE_URL"] = "sqlite://"          # ایزوله — هیچ‌گاه postgres واقعی را لمس نمی‌کند
os.environ["REDIS_URL"] = "redis://127.0.0.1:1/0"  # کش عمداً خاموش (مسیر fallback تست می‌شود)
os.environ["ADMIN_EMAIL"] = "admin@notif-shop.ir"
os.environ["ADMIN_PASSWORD"] = "admin123456"
os.environ["SECRET_KEY"] = "test-secret-key"

sys.path.insert(0, str(Path(__file__).resolve().parent))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db
import app.main as main_module

# ایمپورت همه مدل‌ها تا metadata کامل شود
from app.apps.users.models import User
from app.apps.products.models import Category
from app.apps.banners.models import Banner
from app.apps.blog.models import BlogPost
from app.apps.promos.models import Promo
from app.apps.orders.models import Order, OrderItem
from app.apps.crm.models import Customer, CustomerNote


def _seed(db):
    """داده پایه مشترک تست‌ها: ادمین + چند دسته‌بندی."""
    db.add(User(email="admin@notif-shop.ir", full_name="ادمین تست",
                hashed_password=hash_password("admin123456"), is_admin=True, role="admin"))
    for name, slug, icon, count in [("موبایل", "mobile", "mobile", 45),
                                    ("هندزفری", "headphone", "headphone", 65),
                                    ("پاوربانک", "powerbank", "powerbank", 30)]:
        db.add(Category(name=name, slug=slug, icon=icon, product_count=count))
    db.add(Banner(title="بنر تست", image="/images/test.jpg", placement="hero", is_active=True))
    db.add(Promo(title="جشنواره تست", is_active=True))
    db.add(BlogPost(title="مقاله تست", slug="test-post", is_published=True))
    db.commit()


@pytest.fixture()
def client():
    """کلاینت تست با دیتابیس SQLite in-memory تمیز برای هر تست."""
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,  # یک اتصال مشترک ← داده‌ها بین connectionها گم نشوند
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    main_module.app.dependency_overrides[get_db] = override_get_db

    seed_db = TestingSession()
    _seed(seed_db)
    seed_db.close()

    with TestClient(main_module.app) as c:  # lifespan اجرا می‌شود ولی seed اصلی در try/except بی‌خطر است
        yield c

    main_module.app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture()
def admin_headers(client):
    """هدر احراز هویت ادمین (لاگین واقعی از طریق API)."""
    resp = client.post("/api/v1/auth/login",
                       json={"email": "admin@notif-shop.ir", "password": "admin123456"})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
