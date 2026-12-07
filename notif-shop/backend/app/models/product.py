from sqlalchemy import Column, String, Integer, Float, Boolean, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin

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
    name = Column(String(255), nullable=False)
    slug = Column(String(255), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)
    full_description = Column(Text, nullable=True)
    sku = Column(String(50), nullable=True, unique=True)
    barcode = Column(String(50), nullable=True)
    price = Column(Integer, nullable=False)
    original_price = Column(Integer, nullable=True)
    discount = Column(Integer, nullable=True)
    cost_price = Column(Integer, nullable=True)
    stock = Column(Integer, default=0)
    low_stock_threshold = Column(Integer, default=5)
    track_inventory = Column(Boolean, default=True)
    weight = Column(Float, nullable=True)
    image = Column(String(500), nullable=True)
    gallery = Column(JSON, nullable=True)
    video_url = Column(String(500), nullable=True)
    badge = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    is_new = Column(Boolean, default=False)
    
    # Variable Product Support
    has_variations = Column(Boolean, default=False)
    
    rating = Column(Float, default=0)
    reviews_count = Column(Integer, default=0)
    category_id = Column(Integer, ForeignKey("categories.id"))
    category = relationship("Category", back_populates="products")
    order_items = relationship("OrderItem", back_populates="product")
    brand = Column(String(100), nullable=True)
    tags = Column(JSON, nullable=True)

    # SEO Fields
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

    # Relationships
    variations = relationship("ProductVariation", back_populates="product", cascade="all, delete-orphan")
    attributes = relationship("ProductAttribute", back_populates="product", cascade="all, delete-orphan")

class ProductAttribute(Base, TimestampMixin):
    __tablename__ = "product_attributes"
    product_id = Column(Integer, ForeignKey("products.id"))
    name = Column(String(100), nullable=False) # مثلاً "رنگ" یا "حافظه"
    options = Column(JSON, nullable=False) # مثلاً ["قرمز", "آبی"]
    product = relationship("Product", back_populates="attributes")

class ProductVariation(Base, TimestampMixin):
    __tablename__ = "product_variations"
    product_id = Column(Integer, ForeignKey("products.id"))
    sku = Column(String(100), nullable=True)
    price = Column(Integer, nullable=True) # قیمت اختصاصی این متغیر (اگر متفاوت باشد)
    stock = Column(Integer, default=0)
    image = Column(String(500), nullable=True)
    attributes = Column(JSON, nullable=False) # ترکیب انتخابی: {"رنگ": "آبی", "حافظه": "128GB"}
    is_active = Column(Boolean, default=True)
    product = relationship("Product", back_populates="variations")
