from pydantic import BaseModel, Field
from typing import Optional

# ─── Category ───

class CategoryBase(BaseModel):
    name: str
    slug: str
    icon: Optional[str] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

class CategoryResponse(CategoryBase):
    id: int
    product_count: int
    class Config:
        from_attributes = True

# ─── Product Create (Full with SEO) ───

class ProductCreate(BaseModel):
    # Basic Info
    name: str = Field(..., max_length=255)
    slug: str = Field(..., max_length=255)
    description: Optional[str] = None
    full_description: Optional[str] = None
    sku: Optional[str] = Field(None, max_length=50)
    barcode: Optional[str] = Field(None, max_length=50)

    # Pricing
    price: int
    original_price: Optional[int] = None
    discount: Optional[int] = Field(None, ge=0, le=100)
    cost_price: Optional[int] = None

    # Inventory
    stock: int = 0
    low_stock_threshold: int = 5
    track_inventory: bool = True
    weight: Optional[float] = None

    # Media
    image: Optional[str] = None
    gallery: Optional[list[str]] = None
    video_url: Optional[str] = None

    # Status
    badge: Optional[str] = None
    is_active: bool = True
    is_featured: bool = False
    is_new: bool = False

    # Category & Brand
    category_id: Optional[int] = None
    brand: Optional[str] = None
    tags: Optional[list[str]] = None

    # ─── SEO Fields ───
    meta_title: Optional[str] = Field(None, max_length=70, description="عنوان سئو — حداکثر ۷۰ کاراکتر")
    meta_description: Optional[str] = Field(None, max_length=160, description="توضیحات متا — حداکثر ۱۶۰ کاراکتر")
    meta_keywords: Optional[str] = Field(None, description="کلمات کلیدی — با کاما جدا شوند")
    focus_keyword: Optional[str] = Field(None, max_length=100, description="کلمه کلیدی اصلی")

    # Open Graph
    og_title: Optional[str] = Field(None, max_length=100)
    og_description: Optional[str] = Field(None, max_length=200)
    og_image: Optional[str] = None

    # Twitter
    twitter_title: Optional[str] = Field(None, max_length=100)
    twitter_description: Optional[str] = Field(None, max_length=200)
    twitter_image: Optional[str] = None

    # Technical SEO
    canonical_url: Optional[str] = None
    robots_meta: str = "index, follow"
    schema_type: str = "Product"

    # Schema.org / Structured Data
    schema_brand: Optional[str] = None
    schema_gtin: Optional[str] = None
    schema_mpn: Optional[str] = None
    schema_condition: str = "NewCondition"
    schema_availability: str = "InStock"


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    full_description: Optional[str] = None
    sku: Optional[str] = None
    barcode: Optional[str] = None
    price: Optional[int] = None
    original_price: Optional[int] = None
    discount: Optional[int] = None
    cost_price: Optional[int] = None
    stock: Optional[int] = None
    low_stock_threshold: Optional[int] = None
    weight: Optional[float] = None
    image: Optional[str] = None
    gallery: Optional[list[str]] = None
    video_url: Optional[str] = None
    badge: Optional[str] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    is_new: Optional[bool] = None
    category_id: Optional[int] = None
    brand: Optional[str] = None
    tags: Optional[list[str]] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    focus_keyword: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    og_image: Optional[str] = None
    twitter_title: Optional[str] = None
    twitter_description: Optional[str] = None
    twitter_image: Optional[str] = None
    canonical_url: Optional[str] = None
    robots_meta: Optional[str] = None
    schema_brand: Optional[str] = None
    schema_gtin: Optional[str] = None
    schema_mpn: Optional[str] = None
    schema_condition: Optional[str] = None
    schema_availability: Optional[str] = None


class ProductResponse(ProductCreate):
    id: int
    rating: float
    reviews_count: int
    seo_score: int
    readability_score: int
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True


class PaginatedProducts(BaseModel):
    items: list[ProductResponse]
    total: int
    page: int
    pages: int
