"""همگام‌سازی دانش نوتیف بات از روی محصولات و مقالات + دادهٔ دستی."""
from django.core.management.base import BaseCommand

from apps.notifbot import kb


class Command(BaseCommand):
    help = "نمایه‌سازی کامل محتوای فروشگاه (محصولات + بلاگ + اطلاعات دستی) برای نوتیف بات"

    def handle(self, *args, **options):
        result = kb.sync_all()
        self.stdout.write(self.style.SUCCESS(
            f"همگام‌سازی کامل شد — محصولات: {result['products']}، بلاگ: {result['blog']}، "
            f"تکه‌ها: {result['stats']['chunks']}"
        ))
