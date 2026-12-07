"""اسکیماهای اپ سفارشات."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator

VALID_STATUSES = ("pending", "processing", "delivered", "cancelled")


class OrderItemCreate(BaseModel):
    product_id: Optional[int] = None
    price: int = Field(..., ge=0)
    quantity: int = Field(1, ge=1)


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_address: Optional[str] = None
    items: list[OrderItemCreate]


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: Optional[int] = None
    price: int
    quantity: int


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_number: str
    customer_name: str
    customer_phone: str
    customer_address: Optional[str] = None
    total_amount: int
    status: str
    items: list[OrderItemResponse] = Field(default_factory=list)
    created_at: Optional[datetime] = None


class OrderStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def status_must_be_valid(cls, v: str) -> str:
        if v not in VALID_STATUSES:
            raise ValueError(f"وضعیت نامعتبر. مقادیر مجاز: {', '.join(VALID_STATUSES)}")
        return v
