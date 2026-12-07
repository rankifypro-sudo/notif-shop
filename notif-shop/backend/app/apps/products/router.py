"""
API محصولات و دسته‌بندی‌ها.

- مسیرهای عمومی: لیست/جزئیات (برای فرانت فروشگاه)
- مسیرهای مدیریت (POST/PUT/DELETE/آپلود/تغییرات): نیازمند توکن ادمین
"""
from typing import Optional

from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.core.uploads import save_upload
from app.db.session import get_db
from app.apps.products import service
from app.apps.products.schemas import (
    AttributeCreate, AttributeResponse, CategoryCreate, CategoryResponse, CategoryUpdate,
    PaginatedProducts, ProductCreate, ProductResponse, ProductUpdate,
    VariationCreate, VariationResponse,
)

router = APIRouter(prefix="/products", tags=["محصولات"])
categories_router = APIRouter(prefix="/categories", tags=["دسته‌بندی‌ها"])


# ─────────────────────────── محصولات (عمومی) ───────────────────────────
@router.get("", response_model=PaginatedProducts, summary="لیست محصولات (فیلتر/جستجو/صفحه‌بندی)")
def list_products(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    category: Optional[str] = Query(None, description="اسلاگ دسته‌بندی"),
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    brand: Optional[str] = None,
    min_price: Optional[int] = Query(None, ge=0),
    max_price: Optional[int] = Query(None, ge=0),
    sort: Optional[str] = Query("newest", pattern="^(newest|cheapest|expensive|popular)$"),
    db: Session = Depends(get_db),
):
    items, total, pages = service.list_products(
        db, page=page, limit=limit, category=category, search=search, featured=featured,
        brand=brand, min_price=min_price, max_price=max_price, sort=sort,
    )
    return PaginatedProducts(items=items, total=total, page=page, pages=pages)


@router.get("/{identifier}", response_model=ProductResponse, summary="جزئیات محصول (id یا slug)")
def get_product(identifier: str, db: Session = Depends(get_db)):
    return service.get_product(db, identifier)


# ─────────────────────────── محصولات (مدیریت) ───────────────────────────
@router.post("", response_model=ProductResponse, status_code=201, summary="افزودن محصول")
def create_product(data: ProductCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_product(db, data)


@router.put("/{product_id}", response_model=ProductResponse, summary="ویرایش محصول")
def update_product(product_id: int, data: ProductUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_product(db, product_id, data)


@router.delete("/{product_id}", summary="حذف محصول")
def delete_product(product_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_product(db, product_id)
    return {"message": "محصول با موفقیت حذف شد"}


@router.post("/{product_id}/attributes", response_model=AttributeResponse, status_code=201, summary="افزودن صفت متغیر")
def add_attribute(product_id: int, data: AttributeCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.add_attribute(db, product_id, data)


@router.post("/{product_id}/variations", response_model=VariationResponse, status_code=201, summary="افزودن متغیر")
def add_variation(product_id: int, data: VariationCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.add_variation(db, product_id, data)


@router.delete("/{product_id}/variations/{variation_id}", summary="حذف متغیر")
def delete_variation(product_id: int, variation_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_variation(db, product_id, variation_id)
    return {"message": "متغیر حذف شد"}


@router.post("/upload/image", summary="آپلود تصویر اصلی محصول")
async def upload_product_image(file: UploadFile = File(...), _: object = Depends(get_admin_user)):
    return await save_upload(file, "products")


@router.post("/upload/gallery", summary="آپلود گالری (چند تصویر)")
async def upload_gallery(files: list[UploadFile] = File(...), _: object = Depends(get_admin_user)):
    urls = [(await save_upload(f, "products"))["url"] for f in files]
    return {"urls": urls, "count": len(urls)}


# ─────────────────────────── دسته‌بندی‌ها ───────────────────────────
@categories_router.get("", response_model=list[CategoryResponse], summary="لیست دسته‌بندی‌ها")
def list_categories(db: Session = Depends(get_db)):
    return service.list_categories(db)


@categories_router.post("", response_model=CategoryResponse, status_code=201, summary="ایجاد دسته‌بندی")
def create_category(data: CategoryCreate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.create_category(db, data)


@categories_router.put("/{category_id}", response_model=CategoryResponse, summary="ویرایش دسته‌بندی")
def update_category(category_id: int, data: CategoryUpdate, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.update_category(db, category_id, data)


@categories_router.delete("/{category_id}", summary="حذف دسته‌بندی")
def delete_category(category_id: int, _: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    service.delete_category(db, category_id)
    return {"message": "دسته‌بندی حذف شد"}
