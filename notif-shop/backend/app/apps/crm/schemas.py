"""اسکیماهای CRM."""
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class CustomerCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    tags: Optional[list[str]] = None
    source: Optional[str] = None
    score: int = Field(0, ge=0, le=100)


class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    tags: Optional[list[str]] = None
    status: Optional[str] = None
    source: Optional[str] = None
    score: Optional[int] = Field(None, ge=0, le=100)


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    tags: Optional[list[str]] = None
    status: str
    source: Optional[str] = None
    total_orders: int
    total_spent: int
    last_order: Optional[str] = None
    score: int


class NoteCreate(BaseModel):
    text: str
    author: str = "ادمین"


class NoteResponse(NoteCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    customer_id: int
