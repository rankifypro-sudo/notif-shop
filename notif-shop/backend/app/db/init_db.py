"""
ساخت جدول‌ها + داده‌های اولیه (seed).
در محیط production بهتر است جدول‌ها با Alembic migration ساخته شوند؛
create_all اینجا برای راه‌اندازی سریع و تست فراهم شده است.
"""
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import engine, SessionLocal

# ایمپورت همه مدل‌ها تا metadata کامل شود
from app.apps.users.models import User
from app.apps.products.models import Category, Product
from app.apps.banners.models import Banner
from app.apps.blog.models import BlogPost
from app.apps.promos.models import Promo


def init_database() -> None:
    """ساخت همه جدول‌ها در صورت عدم وجود."""
    Base.metadata.create_all(bind=engine)


def seed_data(db: Session) -> None:
    """داده‌های اولیه را فقط یک‌بار وارد می‌کند (idempotent)."""
    # ─── ادمین پیش‌فرض ───
    if not db.query(User).filter(User.email == settings.ADMIN_EMAIL).first():
        db.add(
            User(
                email=settings.ADMIN_EMAIL,
                full_name=settings.ADMIN_FULL_NAME,
                phone="0902748429",
                hashed_password=hash_password(settings.ADMIN_PASSWORD),
                is_admin=True,
            )
        )

    # ─── دسته‌بندی‌ها ───
    cats = [
        ("موبایل", "mobile", "mobile", 45),
        ("قاب و گلس", "case-glass", "case", 120),
        ("هندزفری", "headphone", "headphone", 65),
        ("پاوربانک", "powerbank", "powerbank", 30),
        ("شارژر و کابل", "charger-cable", "charger", 85),
        ("ساعت هوشمند", "smartwatch", "watch", 25),
        ("لوازم گیمینگ", "gaming", "gaming", 40),
        ("اسپیکر", "speaker", "speaker", 35),
    ]
    for name, slug, icon, count in cats:
        if not db.query(Category).filter(Category.slug == slug).first():
            db.add(Category(name=name, slug=slug, icon=icon, product_count=count))

    db.commit()

    mobile = db.query(Category).filter(Category.slug == "mobile").first()
    headphone = db.query(Category).filter(Category.slug == "headphone").first()
    powerbank = db.query(Category).filter(Category.slug == "powerbank").first()
    case = db.query(Category).filter(Category.slug == "case-glass").first()

    # ─── محصولات نمونه ───
    products = [
        ("گوشی موبایل iPhone 15 Pro", "iphone-15-pro", 61090000, 65000000, 6, 12, "پرفروش", 4.8, 234, mobile),
        ("هندزفری بیسیم Airpods Pro 2", "airpods-pro-2", 12550000, 14000000, 10, 25, "جدید", 4.9, 189, headphone),
        ("پاوربانک ۲۰۰۰۰mAh", "powerbank-20000", 2041000, 2500000, 18, 0, None, 4.7, 156, powerbank),
        ("قاب سیلیکونی iPhone", "silicone-case", 691000, 850000, 19, 84, "تخفیف ویژه", 4.6, 312, case),
    ]
    for name, slug, price, orig, disc, stock, badge, rating, reviews, cat in products:
        if not db.query(Product).filter(Product.slug == slug).first():
            db.add(
                Product(
                    name=name, slug=slug, price=price, original_price=orig, discount=disc,
                    stock=stock, badge=badge, rating=rating, reviews_count=reviews,
                    category_id=cat.id if cat else None, is_active=True,
                    image="https://images.pexels.com/photos/14979020/pexels-photo-14979020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
                )
            )

    # ─── بنرها ───
    if not db.query(Banner).first():
        rows = [
            ("بنر هیرو اصلی ۱", "/images/hero-mobile.jpg", "hero"),
            ("بنر هیرو اصلی ۲", "/images/hero-accessories.jpg", "hero"),
            ("بنر هیرو اصلی ۳", "/images/hero-earbuds.jpg", "hero"),
            ("بنر کناری چپ", "/images/banner-left.jpg", "sidebar"),
            ("بنر کناری راست", "/images/banner-right.jpg", "sidebar"),
        ]
        for i, (title, img, place) in enumerate(rows):
            db.add(Banner(title=title, image=img, placement=place, sort_order=i, is_active=True))

    # ─── مقالات نمونه ───
    if not db.query(BlogPost).first():
        db.add_all(
            [
                BlogPost(
                    title="راهنمای خرید بهترین گوشی موبایل", slug="best-phone-guide",
                    excerpt="بهترین گوشی‌های سال ۱۴۰۴ را بشناسید", category="راهنمای خرید",
                    read_time="۸ دقیقه", is_published=True, content="متن کامل مقاله...",
                ),
                BlogPost(
                    title="مقایسه ایرپاد پرو ۲ با گلکسی بادز ۳", slug="airpods-vs-buds",
                    excerpt="کدام هندزفری ارزش خرید دارد؟", category="مقایسه",
                    read_time="۶ دقیقه", is_published=True, content="متن کامل مقاله...",
                ),
            ]
        )

    # ─── پروموی نمونه ───
    if not db.query(Promo).first():
        db.add(Promo(title="جشنواره بزرگ نوتیف", subtitle="تا ۴۰٪ تخفیف", tag="ویژه", cta_text="خرید کنید", is_active=True))

    db.commit()


def run_seed() -> None:
    """اجرای seed به‌صورت مستقل: python -m app.db.init_db"""
    init_database()
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
