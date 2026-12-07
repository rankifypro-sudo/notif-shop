"""اسکیماهای داشبورد."""
from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_sales_today: int
    new_orders_today: int
    total_visitors: int
    new_customers: int
    total_products: int
    total_orders: int
    low_stock_count: int


class MonthlySales(BaseModel):
    month: str
    sales: int
    orders: int


class CategorySales(BaseModel):
    name: str
    value: int
    amount: int
