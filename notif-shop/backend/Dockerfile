# ─── ایمیج سرویس بک‌اند نوتیف (Django + DRF) ───
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# نصب وابستگی‌ها (لایه جدا برای کش بهتر)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# کپی کد
COPY . .

EXPOSE 8000

# مهاجرت + seed ادمین/دسته‌های پایه، سپس اجرا با gunicorn
# (دیتابیس و ردیس از طریق متغیرهای محیطی تزریق می‌شوند)
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed_demo --skip-demo && gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2"]
