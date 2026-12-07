"""منطق کسب‌وکار محصولات — فیلترینگ، صفحه‌بندی، محاسبه سئو، متغیرها."""
import math
from typing import Optional

from fastapi import HTTPException
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session, joinedload

from app.apps.products.models import Category, Product, ProductAttribute, ProductVariation
from app.apps.products.schemas import ProductCreate, ProductUpdate
from app.apps.seo.service import calculate_seo_score


# ─────────────────────────── دسته‌بندی‌ها ───────────────────────────
def list_categories(db: Session) -> list[Category]:
    return db.query(Category).order_by(Category.id).all()


def create_category(db: Session, data) -> Category:
    if db.query(Category).filter((Category.slug == data.slug) | (Category.name == data.name)).first():
        raise HTTPException(status_code=400, detail="دسته‌بندی با این نام/اسلاگ قبلاً ثبت شده است")
    category = Category(**data.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def update_category(db: Session, category_id: int, data) -> Category:
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="دسته‌بندی یافت نشد")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(category, key, value)
    db.commit()
    db.refresh(category)
    return category


def delete_category(db: Session, category_id: int) -> None:
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="دسته‌بندی یافت نشد")
    if category.products:
        raise HTTPException(status_code=400, detail="این دسته‌بندی دارای محصول است؛ ابتدا محصولات را منتقل کنید")
    db.delete(category)
    db.commit()


# ─────────────────────────── محصولات ───────────────────────────
_SORT = {"cheapest": asc(Product.price), "expensive": desc(Product.price),
         "popular": desc(Product.reviews_count), "newest": desc(Product.created_at)}


def list_products(db: Session, *, page: int, limit: int, category: Optional[str],
                  search: Optional[str], featured: Optional[bool], brand: Optional[str],
                  min_price: Optional[int], max_price: Optional[int], sort: str):
    q = db.query(Product).options(
        joinedload(Product.category), joinedload(Product.attributes), joinedload(Product.variations)
    ).filter(Product.is_active.is_(True))

    if category:
        q = q.join(Category).filter(Category.slug == category)
    if search:
        q = q.filter(Product.name.ilike(f"%{search}%"))
    if featured is not None:
        q = q.filter(Product.is_featured.is_(featured))
    if brand:
        q = q.filter(Product.brand == brand)
    if min_price is not None:
        q = q.filter(Product.price >= min_price)
    if max_price is not None:
        q = q.filter(Product.price <= max_price)

    q = q.order_by(_SORT.get(sort or "newest", _SORT["newest"]))

    total = q.count()
    items = q.offset((page - 1) * limit).limit(limit).all()
    return items, total, math.ceil(total / limit) if total else 1


def get_product(db: Session, identifier: str) -> Product:
    q = db.query(Product).options(
        joinedload(Product.category), joinedload(Product.attributes), joinedload(Product.variations)
    )
    product = q.filter(Product.id == int(identifier)).first() if identifier.isdigit() else q.filter(Product.slug == identifier).first()
    if not product:
        raise HTTPException(status_code=404, detail="محصول یافت نشد")
    return product


def _apply_seo(product: Product, payload: dict) -> None:
    """امتیاز سئو را از روی محتوای نهایی محصول محاسبه و در خودش ذخیره می‌کند."""
    result = calculate_seo_score({**payload,
                                  "full_description": product.full_description or "",
                                  "image": product.image or "", "gallery": product.gallery or [],
                                  "tags": product.tags or []})
    product.seo_score = result["seo_score"]
    product.readability_score = result["readability_score"]


def create_product(db: Session, data: ProductCreate) -> Product:
    if db.query(Product).filter(Product.slug == data.slug).first():
        raise HTTPException(status_code=400, detail="این اسلاگ قبلاً استفاده شده است")

    payload = data.model_dump()
    attributes = payload.pop("attributes", None) or []
    variations = payload.pop("variations", None) or []

    product = Product(**payload)
    _apply_seo(product, payload)

    for attr in attributes:
        product.attributes.append(ProductAttribute(**attr))
    if variations:
        product.has_variations = True
        for var in variations:
            product.variations.append(ProductVariation(**var))

    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update_product(db: Session, product_id: int, data: ProductUpdate) -> Product:
    product = get_product(db, str(product_id))
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(product, key, value)

    payload = {c.name: getattr(product, c.name) for c in product.__table__.columns}
    _apply_seo(product, payload)

    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int) -> None:
    product = get_product(db, str(product_id))
    db.delete(product)
    db.commit()


# ─────────────────────────── صفات/تغییرات محصول ───────────────────────────
def add_attribute(db: Session, product_id: int, data) -> ProductAttribute:
    product = get_product(db, str(product_id))
    attr = ProductAttribute(product_id=product.id, name=data.name, options=data.options)
    db.add(attr)
    db.commit()
    db.refresh(attr)
    return attr


def add_variation(db: Session, product_id: int, data) -> ProductVariation:
    product = get_product(db, str(product_id))
    product.has_variations = True
    variation = ProductVariation(product_id=product.id, **data.model_dump())
    db.add(variation)
    db.commit()
    db.refresh(variation)
    return variation


def delete_variation(db: Session, product_id: int, variation_id: int) -> None:
    variation = db.query(ProductVariation).filter(
        ProductVariation.id == variation_id, ProductVariation.product_id == product_id
    ).first()
    if not variation:
        raise HTTPException(status_code=404, detail="متغیر یافت نشد")
    db.delete(variation)
    db.commit()
