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


class ChatSession(TimeStampModel):
    """نشست چت سایت — کلید آن از سمت کلاینت ساخته و در localStorage نگه‌داری می‌شود."""

    session_key = models.CharField(max_length=64, unique=True, db_index=True)
    user = models.ForeignKey("users.User", null=True, blank=True,
                             on_delete=models.SET_NULL, related_name="chat_sessions")
    name = models.CharField(max_length=120, blank=True, default="")
    phone = models.CharField(max_length=20, blank=True, default="")

    class Meta:
        db_table = "chat_sessions"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"ChatSession({self.session_key[:8]})"


class ChatMessage(TimeStampModel):
    """پیام چت — کانال ai (دستیار هوشمند) یا support (پل پشتیبانی بله)."""

    CHANNEL_CHOICES = (("ai", "ai"), ("support", "support"))
    SENDER_CHOICES = (("user", "user"), ("ai", "ai"), ("support", "support"))

    session = models.ForeignKey(ChatSession, related_name="messages", on_delete=models.CASCADE)
    channel = models.CharField(max_length=10, choices=CHANNEL_CHOICES, db_index=True)
    sender = models.CharField(max_length=10, choices=SENDER_CHOICES)
    text = models.TextField()
    bale_message_id = models.BigIntegerField(null=True, blank=True)  # ردیابی «پاسخ به پیام» در بله

    class Meta:
        db_table = "chat_messages"
        ordering = ["created_at"]

    def __str__(self) -> str:
        return f"{self.channel}/{self.sender}: {self.text[:40]}"


class ChatState(TimeStampModel):
    """کی-استور تک‌رکوردی (مثلاً offset آخرین getUpdates بله)."""

    key = models.CharField(max_length=50, unique=True)
    value = models.CharField(max_length=500, default="")

    class Meta:
        db_table = "chat_state"

    def __str__(self) -> str:
        return f"{self.key}={self.value}"
