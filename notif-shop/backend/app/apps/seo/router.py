"""
API تحلیل سئو — بدون نیاز به ذخیره در دیتابیس.
مورد استفاده: فرانت و بک‌اند می‌توانند هنگام تایپ کردن، امتیاز سئو را زنده نمایش دهند.
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.apps.seo.service import calculate_seo_score

router = APIRouter(prefix="/seo", tags=["SEO"])


class SEOAnalyzeRequest(BaseModel):
    """دیکشنری آزاد از فیلدهای محصول/مقاله — فقط کلیدهای شناخته‌شده خوانده می‌شوند."""
    name: str = ""
    title: str = ""
    slug: str = ""
    description: str = ""
    full_description: str = ""
    content: str = ""
    meta_title: str = ""
    meta_description: str = ""
    focus_keyword: str = ""
    image: str = ""
    gallery: list[str] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    canonical_url: str = ""
    og_title: str = ""
    og_description: str = ""
    schema_brand: str = ""


@router.post("/analyze", summary="تحلیل سئو بدون ذخیره")
def analyze_seo(data: SEOAnalyzeRequest):
    """امتیاز سئو و خوانایی + پیشنهادهای بهبود را برمی‌گرداند."""
    return calculate_seo_score(data.model_dump())
