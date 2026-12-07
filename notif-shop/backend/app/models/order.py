from sqlalchemy import Column, String, Integer, ForeignKey, Enum
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin
import enum

class OrderStatus(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    delivered = "delivered"
    cancelled = "cancelled"

class Order(Base, TimestampMixin):
    __tablename__ = "orders"

    order_number = Column(String(20), unique=True, nullable=False, index=True)
    customer_name = Column(String(255), nullable=False)
    customer_phone = Column(String(20), nullable=False)
    customer_address = Column(String(500), nullable=True)
    total_amount = Column(Integer, nullable=False)
    status = Column(String(20), default=OrderStatus.pending.value)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base, TimestampMixin):
    __tablename__ = "order_items"

    quantity = Column(Integer, default=1)
    price = Column(Integer, nullable=False)

    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))

    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")
