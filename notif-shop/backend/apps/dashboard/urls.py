from django.urls import path

from apps.dashboard import views

urlpatterns = [
    path("stats", views.stats, name="dashboard-stats"),
    path("sales-chart", views.sales_chart, name="dashboard-sales-chart"),
    path("category-sales", views.category_sales, name="dashboard-category-sales"),
    path("top-products", views.top_products, name="dashboard-top-products"),
]
