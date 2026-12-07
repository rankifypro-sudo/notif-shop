"""اسکیماهای پروموشن."""
from typing import Optional
from pydantic import BaseModel, ConfigDict


class PromoBase(BaseModel):
    title: str
    subtitle: Optional[str] = None
    tag: Optional[str] = None
    cta_text: Optional[str] = None
    cta_link: Optional[str] = None
    image: Optional[str] = None
    image_alt: Optional[str] = None
    is_active: bool = True
    sort_order: int = 0
    bg_gradient: str = "from-teal-900 via-teal-800 to-teal-900"
    title_color: str = "from-yellow-300 via-orange-300 to-yellow-200"
    enter_effect: str = "-translate-x-32"
    show_timer: bool = False
    timer_hours: int = 7
    duration: int = 5


class PromoCreate(PromoBase):
    pass


class PromoUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    tag: Optional[str] = None
    cta_text: Optional[str] = None
    cta_link: Optional[str] = None
    image: Optional[str] = None
    image_alt: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None
    bg_gradient: Optional[str] = None
    title_color: Optional[str] = None
    enter_effect: Optional[str] = None
    show_timer: Optional[bool] = None
    timer_hours: Optional[int] = None
    duration: Optional[int] = None


class PromoResponse(PromoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
