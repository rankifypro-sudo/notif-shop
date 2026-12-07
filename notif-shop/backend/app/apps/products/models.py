"""مدل‌های اپ محصولات: Product، Category، ProductAttribute و ProductVariation."""
from sqlalchemy import Boolean, Column, Float, ForeignKey, Integer, String, Text, JSON
from sqlalchemy.orm import relationship
from app.db.base import Base, TimestampMixin


class Category(Base, TimestampMixin):
    __tablename__ = "categories"

    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(100), nullable=False, unique=True)
    icon = Column(String(50), nullable=True)
    product_count = Column(Integer, default=0)
    meta_title = Column(String(70), nullable=True)
    meta_description = Column(String(160), nullable=True)

    products = relationship("Product", back_populates="category")


class Product(Base, TimestampMixin):
    __tablename__ = "products"

    # اطلاعات اصلی
    name = Column(String(255), nullable=False)
    slug = Column(String(255), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)
    full_description = Column(Text, nullable=True)
    sku = Column(String(50), nullable=True, unique=True)
    barcode = Column(String(50), nullable=True)

    # قیمت‌گذاری
    price = Column(Integer, nullable=False)
    original_price = Column(Integer, nullable=True)
    discount = Column(Integer, nullable=True)
    cost_price = Column(Integer, nullable=True)

    # موجودی
    stock = Column(Integer, default=0)
    low_stock_threshold = Column(Integer, default=5)
    track_inventory = Column(Boolean, default=True)
    weight = Column(Float, nullable=True)

    # رسانه
    image = Column(String(500), nullable=True)
    gallery = Column(JSON, nullable=True)
    video_url = Column(String(500), nullable=True)

    # وضعیت
    badge = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    is_new = Column(Boolean, default=False)

    # محصولات متغیر
    has_variations = Column(Boolean, default=False)

    # امتیاز/بازار
    rating = Column(Float, default=0)
    reviews_count = Column(Integer, default=0)
    brand = Column(String(100), nullable=True)
    tags = Column(JSON, nullable=True)

    category_id = Column(Integer, ForeignKey("categories.id"))
    category = relationship("Category", back_populates="products")
    variations = relationship("ProductVariation", back_populates="product", cascade="all, delete-orphan")
    attributes = relationship("ProductAttribute", back_populates="product", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="product")

    # فیلدهای سئو
    meta_title = Column(String(70), nullable=True)
    meta_description = Column(String(160), nullable=True)
    meta_keywords = Column(String(500), nullable=True)
    focus_keyword = Column(String(100), nullable=True)
    og_title = Column(String(100), nullable=True)
    og_description = Column(String(200), nullable=True)
    og_image = Column(String(500), nullable=True)
    twitter_title = Column(String(100), nullable=True)
    twitter_description = Column(String(200), nullable=True)
    twitter_image = Column(String(500), nullable=True)
    canonical_url = Column(String(500), nullable=True)
    robots_meta = Column(String(100), default="index, follow")
    schema_type = Column(String(50), default="Product")
    seo_score = Column(Integer, default=0)
    readability_score = Column(Integer, default=0)


class ProductAttribute(Base, TimestampMixin):
    """صفت متغیر محصول، مثلاً «رنگ» با گزینه‌های ["قرمز", "آبی"]."""
    __tablename__ = "product_attributes"

    product_id = Column(Integer, ForeignKey("products.id"))
    name = Column(String(100), nullable=False)
    options = Column(JSON, nullable=False)

    product = relationship("Product", back_populates="attributes")


class ProductVariation(Base, TimestampMixin):
    """ترکیب انتخابی صفات، مثلاً {"رنگ": "آبی", "حافظه": "128GB"} با قیمت/موجودی خودش."""
    __tablename__ = "product_variations"

    product_id = Column(Integer, ForeignKey("products.id"))
    sku = Column(String(100), nullable=True)
    price = Column(Integer, nullable=True)
    stock = Column(Integer, default=0)
    image = Column(String(500), nullable=True)
    attributes = Column(JSON, nullable=False)
    is_active = Column(Boolean, default=True)

    product = relationship("Product", back_populates="variations")
