from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from typing import Optional
from app.db.session import get_db
from app.models.product import Product, Category
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, PaginatedProducts, CategoryResponse
from app.services.seo_service import calculate_seo_score
from app.core.config import settings
import math, os, uuid

router = APIRouter(prefix="/products", tags=["محصولات"])

# ─── List Products (with filtering, search, pagination) ───
@router.get("", response_model=PaginatedProducts)
def list_products(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    category: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    brand: Optional[str] = None,
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    sort: Optional[str] = "newest",  # newest, cheapest, expensive, popular
    db: Session = Depends(get_db),
):
    q = db.query(Product).options(joinedload(Product.category))

    if category:
        q = q.join(Category).filter(Category.slug == category)
    if search:
        q = q.filter(Product.name.contains(search))
    if featured is not None:
        q = q.filter(Product.is_featured == featured)
    if brand:
        q = q.filter(Product.brand == brand)
    if min_price:
        q = q.filter(Product.price >= min_price)
    if max_price:
        q = q.filter(Product.price <= max_price)

    q = q.filter(Product.is_active == True)

    # Sorting
    if sort == "cheapest":
        q = q.order_by(Product.price.asc())
    elif sort == "expensive":
        q = q.order_by(Product.price.desc())
    elif sort == "popular":
        q = q.order_by(Product.reviews_count.desc())
    else:  # newest
        q = q.order_by(Product.created_at.desc())

    total = q.count()
    items = q.offset((page - 1) * limit).limit(limit).all()
    return PaginatedProducts(items=items, total=total, page=page, pages=math.ceil(total / limit) if total else 1)


# ─── Get Single Product (by ID or slug) ───
@router.get("/{identifier}", response_model=ProductResponse)
def get_product(identifier: str, db: Session = Depends(get_db)):
    q = db.query(Product).options(joinedload(Product.category))
    if identifier.isdigit():
        product = q.filter(Product.id == int(identifier)).first()
    else:
        product = q.filter(Product.slug == identifier).first()
    if not product:
        raise HTTPException(status_code=404, detail="محصول یافت نشد")
    return product


# ─── Create Product (with auto SEO score) ───
@router.post("", response_model=ProductResponse)
def create_product(data: ProductCreate, db: Session = Depends(get_db)):
    # Check slug uniqueness
    if db.query(Product).filter(Product.slug == data.slug).first():
        raise HTTPException(status_code=400, detail="این اسلاگ قبلاً استفاده شده است")

    product = Product(**data.model_dump())

    # Calculate SEO score
    seo_result = calculate_seo_score(data.model_dump())
    product.seo_score = seo_result["seo_score"]
    product.readability_score = seo_result["readability_score"]

    # Auto-set availability
    if product.stock == 0:
        product.schema_availability = "OutOfStock"
    elif product.stock <= product.low_stock_threshold:
        product.schema_availability = "LimitedAvailability"
    else:
        product.schema_availability = "InStock"

    db.add(product)
    db.commit()
    db.refresh(product)
    return product


# ─── Update Product ───
@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, data: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="محصول یافت نشد")

    update_data = data.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(product, k, v)

    # Recalculate SEO score
    product_dict = {c.name: getattr(product, c.name) for c in product.__table__.columns}
    seo_result = calculate_seo_score(product_dict)
    product.seo_score = seo_result["seo_score"]
    product.readability_score = seo_result["readability_score"]

    # Auto-set availability
    if product.stock == 0:
        product.schema_availability = "OutOfStock"
    elif product.stock <= product.low_stock_threshold:
        product.schema_availability = "LimitedAvailability"
    else:
        product.schema_availability = "InStock"

    db.commit()
    db.refresh(product)
    return product


# ─── Delete Product ───
@router.delete("/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="محصول یافت نشد")
    db.delete(product)
    db.commit()
    return {"message": "محصول با موفقیت حذف شد"}


# ─── Upload Product Image ───
@router.post("/upload/image")
async def upload_product_image(file: UploadFile = File(...)):
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "products"), exist_ok=True)
    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"product_{uuid.uuid4().hex[:10]}.{ext}"
    path = os.path.join(settings.UPLOAD_DIR, "products", filename)
    with open(path, "wb") as f:
        f.write(await file.read())
    return {"url": f"/uploads/products/{filename}", "filename": filename}


# ─── Upload Gallery Images (multiple) ───
@router.post("/upload/gallery")
async def upload_gallery_images(files: list[UploadFile] = File(...)):
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "products"), exist_ok=True)
    urls = []
    for file in files:
        ext = file.filename.split(".")[-1] if file.filename else "jpg"
        filename = f"gallery_{uuid.uuid4().hex[:10]}.{ext}"
        path = os.path.join(settings.UPLOAD_DIR, "products", filename)
        with open(path, "wb") as f:
            f.write(await file.read())
        urls.append(f"/uploads/products/{filename}")
    return {"urls": urls, "count": len(urls)}


# ─── SEO Analysis (without saving) ───
@router.post("/seo/analyze")
def analyze_seo(data: ProductCreate):
    result = calculate_seo_score(data.model_dump())
    return result


# ─── Categories ───
@router.get("/categories/all", response_model=list[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()
