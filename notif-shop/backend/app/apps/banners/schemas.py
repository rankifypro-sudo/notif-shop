"""اسکیماهای بنرها."""
from typing import Optional
from pydantic import BaseModel, ConfigDict, field_validator

VALID_PLACEMENTS = ("hero", "sidebar", "promo")


class BannerCreate(BaseModel):
    title: str
    subtitle: Optional[str] = None
    image: str
    link: Optional[str] = None
    placement: str = "hero"
    sort_order: int = 0
    is_active: bool = True
    alt_text: Optional[str] = None
    description: Optional[str] = None

    @field_validator("placement")
    @classmethod
    def placement_valid(cls, v: str) -> str:
        if v not in VALID_PLACEMENTS:
            raise ValueError(f"جایگاه نامعتبر. مقادیر مجاز: {', '.join(VALID_PLACEMENTS)}")
        return v


class BannerUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    image: Optional[str] = None
    link: Optional[str] = None
    placement: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None
    alt_text: Optional[str] = None
    description: Optional[str] = None


class BannerResponse(BannerCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    clicks: int = 0
    impressions: int = 0


class BannerReorderItem(BaseModel):
    id: int
    sort_order: int
