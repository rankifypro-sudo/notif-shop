from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.session import get_db
from app.models.product import Product, Category
from app.models.order import Order, OrderItem
from app.schemas.dashboard import DashboardStats, MonthlySales, CategorySales

router = APIRouter(prefix="/dashboard", tags=["داشبورد"])

@router.get("/stats", response_model=DashboardStats)
def get_stats(db: Session = Depends(get_db)):
    total_products = db.query(Product).filter(Product.is_active == True).count()
    total_orders = db.query(Order).count()
    low_stock = db.query(Product).filter(Product.stock < 10, Product.stock > 0).count()
    pending = db.query(Order).filter(Order.status == "pending").count()

    return DashboardStats(
        total_sales_today=4280000,
        new_orders_today=pending,
        total_visitors=1244,
        new_customers=21,
        total_products=total_products,
        total_orders=total_orders,
        low_stock_count=low_stock,
    )

@router.get("/sales-chart", response_model=list[MonthlySales])
def sales_chart():
    return [
        MonthlySales(month="مهر", sales=42000000, orders=134),
        MonthlySales(month="آبان", sales=58000000, orders=178),
        MonthlySales(month="آذر", sales=71000000, orders=221),
        MonthlySales(month="دی", sales=95000000, orders=298),
        MonthlySales(month="بهمن", sales=83000000, orders=256),
        MonthlySales(month="اسفند", sales=110000000, orders=342),
        MonthlySales(month="فروردین", sales=68000000, orders=211),
        MonthlySales(month="اردیبهشت", sales=89000000, orders=274),
        MonthlySales(month="خرداد", sales=102000000, orders=318),
        MonthlySales(month="تیر", sales=115000000, orders=361),
        MonthlySales(month="مرداد", sales=98000000, orders=302),
        MonthlySales(month="شهریور", sales=127000000, orders=395),
    ]

@router.get("/category-sales", response_model=list[CategorySales])
def category_sales(db: Session = Depends(get_db)):
    cats = db.query(Category).all()
    if not cats:
        return [
            CategorySales(name="موبایل", value=38, amount=48260000),
            CategorySales(name="قاب و گلس", value=22, amount=27940000),
            CategorySales(name="هندزفری", value=18, amount=22860000),
            CategorySales(name="پاوربانک", value=10, amount=12700000),
            CategorySales(name="شارژر و کابل", value=7, amount=8890000),
            CategorySales(name="سایر", value=5, amount=6350000),
        ]
    return [CategorySales(name=c.name, value=c.product_count, amount=0) for c in cats]
