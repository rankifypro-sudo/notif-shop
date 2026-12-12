from django.urls import path

from apps.dashboard import views

urlpatterns = [
    path("track", views.track_pageview, name="analytics-track"),
    path("dwell", views.dwell_pageview, name="analytics-dwell"),
    path("overview", views.analytics_overview, name="analytics-overview"),
    path("sales-series", views.sales_series_view, name="analytics-sales-series"),
    path("compare", views.sales_compare_view, name="analytics-compare"),
]
