# ─── ایمیج سرویس بک‌اند نوتیف ───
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

# اجرا با uvicorn — دیتابیس و ردیس از طریق متغیرهای محیطی تزریق می‌شوند
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
