from django.urls import path

from apps.orders import views

urlpatterns = [
    path("", views.OrderCollection.as_view(), name="orders-collection"),
    path("mine", views.my_orders, name="orders-mine"),
    path("mine/<int:order_id>/cancel", views.cancel_my_order, name="orders-mine-cancel"),
    path("<int:order_id>", views.order_detail, name="orders-detail"),
    path("<int:order_id>/status", views.update_status, name="orders-update-status"),
    path("<int:order_id>/tipax-register", views.tipax_register_order, name="orders-tipax-register"),
    path("tipax/test", views.tipax_test_connection, name="orders-tipax-test"),
    path("tipax/cities", views.tipax_cities, name="orders-tipax-cities"),
]
