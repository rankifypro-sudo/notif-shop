from pydantic import BaseModel
from typing import Optional

class BannerCreate(BaseModel):
    title:       str
    subtitle:    Optional[str] = None
    image:       str
    link:        Optional[str] = None
    placement:   str = "hero"       # hero | sidebar_left | sidebar_right | promo
    sort_order:  int = 0
    is_active:   bool = True
    # SEO
    alt_text:    Optional[str] = None
    description: Optional[str] = None

class BannerUpdate(BaseModel):
    title:       Optional[str] = None
    subtitle:    Optional[str] = None
    image:       Optional[str] = None
    link:        Optional[str] = None
    placement:   Optional[str] = None
    sort_order:  Optional[int] = None
    is_active:   Optional[bool] = None
    alt_text:    Optional[str] = None
    description: Optional[str] = None

class BannerResponse(BannerCreate):
    id:          int
    clicks:      int = 0
    impressions: int = 0

    class Config:
        from_attributes = True
