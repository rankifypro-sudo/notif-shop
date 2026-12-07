from sqlalchemy.orm import Session
from app.models import Base, User, Product, Category, Banner, BlogPost
from app.core.security import hash_password
from app.core.config import settings
from app.db.session import engine

def init_database():
    Base.metadata.create_all(bind=engine)

def seed_data(db: Session):
    # Admin user
    if not db.query(User).filter(User.email == settings.ADMIN_EMAIL).first():
        admin = User(
            email=settings.ADMIN_EMAIL,
            full_name="ادمین نوتیف",
            phone="0902748429",
            hashed_password=hash_password("admin123"),  # مطابق با پسورد فرانت
            is_admin=True,
        )
        db.add(admin)

    # Categories
    cats_data = [
        ("موبایل", "mobile", "mobile", 45),
        ("قاب و گلس", "case-glass", "case", 120),
        ("هندزفری", "headphone", "headphone", 65),
        ("پاوربانک", "powerbank", "powerbank", 30),
        ("شارژر و کابل", "charger-cable", "charger", 85),
        ("ساعت هوشمند", "smartwatch", "watch", 25),
        ("لوازم گیمینگ", "gaming", "gaming", 40),
        ("اسپیکر", "speaker", "speaker", 35),
    ]
    for name, slug, icon, count in cats_data:
        if not db.query(Category).filter(Category.slug == slug).first():
            db.add(Category(name=name, slug=slug, icon=icon, product_count=count))

    db.commit()

    # Products
    mobile_cat = db.query(Category).filter(Category.slug == "mobile").first()
    headphone_cat = db.query(Category).filter(Category.slug == "headphone").first()
    powerbank_cat = db.query(Category).filter(Category.slug == "powerbank").first()
    case_cat = db.query(Category).filter(Category.slug == "case-glass").first()

    products_data = [
        ("گوشی موبایل iPhone 15 Pro", "iphone-15-pro", 61090000, 65000000, 6, 12, "پرفروش", 4.8, 234, mobile_cat),
        ("هندزفری بیسیم Airpods Pro 2", "airpods-pro-2", 12550000, 14000000, 10, 25, "جدید", 4.9, 189, headphone_cat),
        ("پاوربانک ۲۰۰۰۰mAh", "powerbank-20000", 2041000, 2500000, 18, 0, None, 4.7, 156, powerbank_cat),
        ("قاب سیلیکونی iPhone", "silicone-case", 691000, 850000, 19, 84, "تخفیف ویژه", 4.6, 312, case_cat),
    ]
    for name, slug, price, orig, disc, stock, badge, rating, reviews, cat in products_data:
        if not db.query(Product).filter(Product.slug == slug).first():
            db.add(Product(
                name=name, slug=slug, price=price, original_price=orig, discount=disc,
                stock=stock, badge=badge, rating=rating, reviews_count=reviews,
                category_id=cat.id if cat else None, is_active=True,
                image=f"https://images.pexels.com/photos/14979020/pexels-photo-14979020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
            ))

    # Banners
    if not db.query(Banner).first():
        for i, (title, img, place) in enumerate([
            ("بنر هیرو اصلی ۱", "/images/hero-mobile.jpg", "hero"),
            ("بنر هیرو اصلی ۲", "/images/hero-accessories.jpg", "hero"),
            ("بنر هیرو اصلی ۳", "/images/hero-earbuds.jpg", "hero"),
            ("بنر کناری چپ", "/images/banner-left.jpg", "sidebar"),
            ("بنر کناری راست", "/images/banner-right.jpg", "sidebar"),
        ]):
            db.add(Banner(title=title, image=img, placement=place, sort_order=i, is_active=True))

    # Blog posts
    if not db.query(BlogPost).first():
        db.add(BlogPost(title="راهنمای خرید بهترین گوشی موبایل", slug="best-phone-guide",
            excerpt="بهترین گوشی‌های سال ۱۴۰۴ را بشناسید", category="راهنمای خرید",
            read_time="۸ دقیقه", is_published=True, content="متن کامل مقاله..."))
        db.add(BlogPost(title="مقایسه ایرپاد پرو ۲ با گلکسی بادز ۳", slug="airpods-vs-buds",
            excerpt="کدام هندزفری ارزش خرید دارد؟", category="مقایسه",
            read_time="۶ دقیقه", is_published=True, content="متن کامل مقاله..."))

    db.commit()
