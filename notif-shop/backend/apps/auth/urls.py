from django.urls import path

from apps.auth import views

urlpatterns = [
    path("login", views.login, name="auth-login"),
    path("me", views.me, name="auth-me"),
    path("me/update", views.update_me, name="auth-me-update"),
    path("request-otp", views.request_otp_code, name="auth-request-otp"),
    path("register", views.register, name="auth-register"),
    path("login-otp", views.login_otp, name="auth-login-otp"),
    path("logout", views.logout, name="auth-logout"),
]
