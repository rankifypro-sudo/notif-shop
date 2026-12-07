"""API داشبورد مدیر — آمار کلی، نمودار فروش و فروش دسته‌ای."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_admin_user
from app.db.session import get_db
from app.apps.dashboard import service
from app.apps.dashboard.schemas import CategorySales, DashboardStats, MonthlySales

router = APIRouter(prefix="/dashboard", tags=["داشبورد"])


@router.get("/stats", response_model=DashboardStats, summary="کارت‌های آمار داشبورد")
def get_stats(_: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.get_stats(db)


@router.get("/sales-chart", response_model=list[MonthlySales], summary="نمودار فروش ۱۲ ماهه")
def sales_chart(_: object = Depends(get_admin_user)):
    return service.sales_chart()


@router.get("/category-sales", response_model=list[CategorySales], summary="فروش بر اساس دسته‌بندی")
def category_sales(_: object = Depends(get_admin_user), db: Session = Depends(get_db)):
    return service.category_sales(db)
