from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.banner import Banner
from app.schemas.banner import BannerCreate, BannerUpdate, BannerResponse
from app.core.config import settings
import os, uuid

router = APIRouter(prefix="/banners", tags=["بنرها"])

# ─── GET all banners (optionally filter by placement) ───
@router.get("", response_model=list[BannerResponse])
def list_banners(placement: str | None = None, db: Session = Depends(get_db)):
    q = db.query(Banner).order_by(Banner.placement, Banner.sort_order)
    if placement:
        q = q.filter(Banner.placement == placement)
    return q.all()

# ─── GET active banners for site (used by frontend hero/sidebar) ───
@router.get("/active", response_model=list[BannerResponse])
def active_banners(placement: str = "hero", db: Session = Depends(get_db)):
    return (
        db.query(Banner)
        .filter(Banner.is_active == True, Banner.placement == placement)
        .order_by(Banner.sort_order)
        .all()
    )

# ─── GET single banner ───
@router.get("/{banner_id}", response_model=BannerResponse)
def get_banner(banner_id: int, db: Session = Depends(get_db)):
    banner = db.query(Banner).get(banner_id)
    if not banner:
        raise HTTPException(status_code=404, detail="بنر یافت نشد")
    return banner

# ─── CREATE banner ───
@router.post("", response_model=BannerResponse, status_code=201)
def create_banner(data: BannerCreate, db: Session = Depends(get_db)):
    banner = Banner(**data.model_dump())
    db.add(banner)
    db.commit()
    db.refresh(banner)
    return banner

# ─── UPDATE banner ───
@router.put("/{banner_id}", response_model=BannerResponse)
def update_banner(banner_id: int, data: BannerUpdate, db: Session = Depends(get_db)):
    banner = db.query(Banner).get(banner_id)
    if not banner:
        raise HTTPException(status_code=404, detail="بنر یافت نشد")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(banner, k, v)
    db.commit()
    db.refresh(banner)
    return banner

# ─── TOGGLE active status ───
@router.patch("/{banner_id}/toggle", response_model=BannerResponse)
def toggle_banner(banner_id: int, db: Session = Depends(get_db)):
    banner = db.query(Banner).get(banner_id)
    if not banner:
        raise HTTPException(status_code=404, detail="بنر یافت نشد")
    banner.is_active = not banner.is_active
    db.commit()
    db.refresh(banner)
    return banner

# ─── DELETE banner ───
@router.delete("/{banner_id}")
def delete_banner(banner_id: int, db: Session = Depends(get_db)):
    banner = db.query(Banner).get(banner_id)
    if not banner:
        raise HTTPException(status_code=404, detail="بنر یافت نشد")
    # delete file from disk if local
    if banner.image and banner.image.startswith("/uploads/"):
        path = os.path.join(settings.UPLOAD_DIR, banner.image.replace("/uploads/", ""))
        if os.path.exists(path):
            os.remove(path)
    db.delete(banner)
    db.commit()
    return {"message": "بنر حذف شد"}

# ─── TRACK click (called by frontend when user clicks banner) ───
@router.post("/{banner_id}/click")
def track_click(banner_id: int, db: Session = Depends(get_db)):
    banner = db.query(Banner).get(banner_id)
    if banner:
        banner.clicks += 1
        db.commit()
    return {"ok": True}

# ─── TRACK impression ───
@router.post("/{banner_id}/impression")
def track_impression(banner_id: int, db: Session = Depends(get_db)):
    banner = db.query(Banner).get(banner_id)
    if banner:
        banner.impressions += 1
        db.commit()
    return {"ok": True}

# ─── UPLOAD image ───
@router.post("/upload/image")
async def upload_banner_image(file: UploadFile = File(...)):
    allowed = {"jpg", "jpeg", "png", "webp"}
    ext = (file.filename or "banner.jpg").rsplit(".", 1)[-1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail="فرمت مجاز: JPG, PNG, WebP")
    if file.size and file.size > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="حداکثر حجم ۵ مگابایت")

    banner_dir = os.path.join(settings.UPLOAD_DIR, "banners")
    os.makedirs(banner_dir, exist_ok=True)
    filename = f"banner_{uuid.uuid4().hex[:10]}.{ext}"
    path = os.path.join(banner_dir, filename)
    content = await file.read()
    with open(path, "wb") as f:
        f.write(content)
    return {"url": f"/uploads/banners/{filename}", "filename": filename}

# ─── REORDER banners ───
@router.patch("/reorder")
def reorder_banners(order: list[dict], db: Session = Depends(get_db)):
    """
    body: [{"id": 1, "sort_order": 0}, {"id": 2, "sort_order": 1}, ...]
    """
    for item in order:
        banner = db.query(Banner).get(item["id"])
        if banner:
            banner.sort_order = item["sort_order"]
    db.commit()
    return {"message": "ترتیب بنرها به‌روز شد"}
