from sqlalchemy import Column, String, Integer, Float, Boolean, Text, JSON
from .base import Base, TimestampMixin

class Customer(Base, TimestampMixin):
    __tablename__ = "customers"
    name        = Column(String(255), nullable=False)
    email       = Column(String(255), unique=True, index=True)
    phone       = Column(String(20), nullable=True)
    address     = Column(String(500), nullable=True)
    city        = Column(String(100), nullable=True)
    tags        = Column(JSON, nullable=True)       # ["VIP", "وفادار"]
    status      = Column(String(20), default="active")
    source      = Column(String(100), nullable=True) # اینستاگرام, گوگل, ...
    total_orders = Column(Integer, default=0)
    total_spent  = Column(Integer, default=0)
    last_order   = Column(String(50), nullable=True)
    score        = Column(Integer, default=0)        # 0-100 loyalty score

class CustomerNote(Base, TimestampMixin):
    __tablename__ = "customer_notes"
    customer_id = Column(Integer, nullable=False, index=True)
    text        = Column(Text, nullable=False)
    author      = Column(String(100), default="ادمین")
