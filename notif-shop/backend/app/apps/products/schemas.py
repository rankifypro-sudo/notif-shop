"""اسکیماهای اپ محصولات (Pydantic v2)."""
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


# ─── دسته‌بندی‌ها ───
class CategoryBase(BaseModel):
    name: str
    slug: str
    icon: Optional[str] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    icon: Optional[str] = None
    product_count: Optional[int] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None


class CategoryResponse(CategoryBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_count: int


# ─── متغیرهای محصول ───
class AttributeCreate(BaseModel):
    name: str
    options: list[str]


class AttributeResponse(AttributeCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int


class VariationCreate(BaseModel):
    sku: Optional[str] = None
    price: Optional[int] = None
    stock: int = 0
    image: Optional[str] = None
    attributes: dict[str, str] = Field(default_factory=dict)
    is_active: bool = True


class VariationResponse(VariationCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ─── محصول ───
class ProductCreate(BaseModel):
    # اطلاعات اصلی
    name: str = Field(..., max_length=255)
    slug: str = Field(..., max_length=255)
    description: Optional[str] = None
    full_description: Optional[str] = None
    sku: Optional[str] = Field(None, max_length=50)
    barcode: Optional[str] = Field(None, max_length=50)
    # قیمت
    price: int
    original_price: Optional[int] = None
    discount: Optional[int] = Field(None, ge=0, le=100)
    cost_price: Optional[int] = None
    # موجودی
    stock: int = 0
    low_stock_threshold: int = 5
    track_inventory: bool = True
    weight: Optional[float] = None
    # رسانه
    image: Optional[str] = None
    gallery: Optional[list[str]] = None
    video_url: Optional[str] = None
    # وضعیت
    badge: Optional[str] = None
    is_active: bool = True
    is_featured: bool = False
    is_new: bool = False
    has_variations: bool = False
    # دسته/برند
    category_id: Optional[int] = None
    brand: Optional[str] = None
    tags: Optional[list[str]] = None
    # سئو
    meta_title: Optional[str] = Field(None, max_length=70)
    meta_description: Optional[str] = Field(None, max_length=160)
    meta_keywords: Optional[str] = None
    focus_keyword: Optional[str] = Field(None, max_length=100)
    og_title: Optional[str] = Field(None, max_length=100)
    og_description: Optional[str] = Field(None, max_length=200)
    og_image: Optional[str] = None
    twitter_title: Optional[str] = Field(None, max_length=100)
    twitter_description: Optional[str] = Field(None, max_length=200)
    twitter_image: Optional[str] = None
    canonical_url: Optional[str] = None
    robots_meta: str = "index, follow"
    schema_type: str = "Product"
    # متغیرها/صفات هنگام ساخت
    attributes: Optional[list[AttributeCreate]] = None
    variations: Optional[list[VariationCreate]] = None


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
    schema_type: Optional[str] = None


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: Optional[str] = None
    price: int
    original_price: Optional[int] = None
    discount: Optional[int] = None
    stock: int
    badge: Optional[str] = None
    is_active: bool
    is_featured: bool
    is_new: bool
    rating: float
    reviews_count: int
    brand: Optional[str] = None
    image: Optional[str] = None
    gallery: Optional[list[str]] = None
    seo_score: int
    readability_score: int
    category: Optional[CategoryResponse] = None
    attributes: list[AttributeResponse] = Field(default_factory=list)
    variations: list[VariationResponse] = Field(default_factory=list)


class PaginatedProducts(BaseModel):
    items: list[ProductResponse]
    total: int
    page: int
    pages: int
