# 🐍 Notif Shop — Backend API

فروشگاه نوتیف — بک‌اند FastAPI

## 🚀 راه‌اندازی سریع

### پیش‌نیازها
- Python 3.11+
- pip

### نصب و اجرا

```bash
# ۱. ورود به پوشه بک‌اند
cd backend

# ۲. ساخت محیط مجازی
python -m venv venv

# ۳. فعال‌سازی محیط مجازی
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# ۴. نصب وابستگی‌ها
pip install -r requirements.txt

# ۵. تنظیم فایل محیطی
copy .env.example .env

# ۶. اجرای سرور
uvicorn app.main:app --reload --port 8000
```

### 📡 آدرس‌ها
- API: http://localhost:8000
- مستندات Swagger: http://localhost:8000/docs
- مستندات ReDoc: http://localhost:8000/redoc

### 🔑 لاگین ادمین پیش‌فرض
- **ایمیل:** admin@notif-shop.ir
- **رمز عبور:** admin123456

### 📋 API Endpoints

| متد | مسیر | توضیح |
|-----|-------|-------|
| POST | `/api/v1/auth/login` | ورود ادمین |
| GET | `/api/v1/products` | لیست محصولات |
| POST | `/api/v1/products` | افزودن محصول |
| PUT | `/api/v1/products/{id}` | ویرایش محصول |
| DELETE | `/api/v1/products/{id}` | حذف محصول |
| GET | `/api/v1/banners` | لیست بنرها |
| POST | `/api/v1/banners` | افزودن بنر |
| POST | `/api/v1/banners/upload` | آپلود تصویر بنر |
| GET | `/api/v1/blog` | لیست مقالات |
| POST | `/api/v1/blog` | افزودن مقاله |
| GET | `/api/v1/dashboard/stats` | آمار داشبورد |
| GET | `/api/v1/dashboard/sales-chart` | نمودار فروش |
