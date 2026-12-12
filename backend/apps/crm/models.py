"""مدل‌های CRM: مشتری و یادداشت مشتری."""
from django.db import models

from apps.common.models import TimeStampModel


class Customer(TimeStampModel):
    name = models.CharField(max_length=255)
    email = models.CharField(max_length=255, unique=True, db_index=True, blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.CharField(max_length=500, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    tags = models.JSONField(blank=True, null=True)              # ["VIP", "وفادار"]
    status = models.CharField(max_length=20, default="active")  # active | inactive
    source = models.CharField(max_length=100, blank=True, null=True)  # اینستاگرام / گوگل / ...
    total_orders = models.IntegerField(default=0)
    total_spent = models.BigIntegerField(default=0)
    last_order = models.CharField(max_length=50, blank=True, null=True)
    score = models.IntegerField(default=0)                       # امتیاز وفاداری ۰ تا ۱۰۰

    class Meta:
        db_table = "customers"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.name


class CustomerNote(TimeStampModel):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="notes")
    text = models.TextField()
    author = models.CharField(max_length=100, default="ادمین")

    class Meta:
        db_table = "customer_notes"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Note #{self.pk} for customer {self.customer_id}"
