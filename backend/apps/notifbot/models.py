"""مدل‌های فروشندهٔ بی‌نظیر — تکه‌های دانش، سرنخ‌ها، لاگ گفتگو و گفتگوی زنده."""
from django.db import models

from apps.common.models import TimeStampModel


class KBChunk(TimeStampModel):
    """تکه‌ای از دانش سایت برای جستجوی BM25."""

    post_id = models.BigIntegerField(default=0, db_index=True)   # 0 = اطلاعات دستی/اطلاعات فروشگاه
    source = models.CharField(max_length=12, default="post")     # post | manual | info
    post_type = models.CharField(max_length=40, default="")      # product | blog | info | manual
    title = models.CharField(max_length=255, default="")
    url = models.CharField(max_length=500, default="", blank=True)
    chunk_idx = models.IntegerField(default=0)
    content = models.TextField(default="")
    tokens = models.TextField(default="")
    title_tokens = models.TextField(default="")
    tlen = models.IntegerField(default=1)
    content_hash = models.CharField(max_length=32, default="", db_index=True)

    class Meta:
        db_table = "notifbot_kb"
        indexes = [models.Index(fields=["post_id"])]

    def __str__(self) -> str:
        return f"KB#{self.pk} {self.title[:40]}"



class Lead(TimeStampModel):
    """درخواست تماس (سرنخ) از چت."""

    name = models.CharField(max_length=120, default="")
    phone = models.CharField(max_length=20, default="")
    note = models.TextField(blank=True, null=True)
    session_id = models.CharField(max_length=64, default="", blank=True)
    status = models.CharField(max_length=12, default="new")  # new | done

    class Meta:
        db_table = "notifbot_leads"
        ordering = ["-created_at"]


class ChatLog(TimeStampModel):
    session_id = models.CharField(max_length=64, db_index=True)
    user_msg = models.TextField(blank=True, null=True)
    bot_msg = models.TextField(blank=True, null=True)
    intent = models.CharField(max_length=32, default="", db_index=True)
    engine = models.CharField(max_length=12, default="", blank=True)

    class Meta:
        db_table = "notifbot_chats"
        ordering = ["-created_at"]


class LiveVisitor(TimeStampModel):
    token = models.CharField(max_length=32, unique=True, db_index=True)
    name = models.CharField(max_length=80, default="", blank=True)
    phone = models.CharField(max_length=20, default="", blank=True)
    last_at = models.DateTimeField()

    class Meta:
        db_table = "notifbot_live_visitors"

    def __str__(self) -> str:
        return f"Visitor#{self.pk} {self.name}"


class LiveMessage(TimeStampModel):
    visitor = models.ForeignKey(LiveVisitor, related_name="messages", on_delete=models.CASCADE)
    direction = models.CharField(max_length=6, default="user")  # user | admin
    body = models.TextField()

    class Meta:
        db_table = "notifbot_live_msgs"
        indexes = [models.Index(fields=["visitor", "id"])]
        ordering = ["id"]


class LiveMap(models.Model):
    """نگاشت پیام ادمین (تلگرام/بله) → بازدیدکننده برای پاسخ ادمین."""

    channel = models.CharField(max_length=8, default="tg", db_index=True)  # tg | bale
    tg_chat = models.CharField(max_length=32, db_index=True)
    tg_msg = models.BigIntegerField()
    visitor = models.ForeignKey(LiveVisitor, related_name="maps", on_delete=models.CASCADE)

    class Meta:
        db_table = "notifbot_live_map"
        indexes = [models.Index(fields=["channel", "tg_chat", "tg_msg"])]
