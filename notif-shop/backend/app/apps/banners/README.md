# 🖼️ اپ Banners (بنرها)

مدیریت بنرهای فروشگاه: بنر هیرو، سایدبار و پروموشن + ثبت آمار کلیک/نمایش.

## چه می‌کند؟
- CRUD کامل بنرها + آپلود تصویر
- `GET /active` برای فرانت (با **کش ردیس** ۶۰ ثانیه‌ای و invalidation خودکار هنگام تغییر)
- رویدادهای `click` / `impression` برای اندازه‌گیری CTR
- `PATCH /reorder` برای Drag&Drop ترتیب نمایش

## فایل‌ها
`models.py` | `schemas.py` | `service.py` (منطق + کش) | `router.py` | `tests/`

## ارتباط با سایر اپ‌ها
| اپ | ارتباط |
|----|--------|
| `core.cache` | کش ردیس برای بنرهای فعال |
| `core.uploads` | ذخیره امن تصویر با اعتبارسنجی فرمت/حجم |
| `dashboard` | آمار بنرها می‌تواند به داشبورد اضافه شود |

## API
| متد | مسیر | دسترسی |
|-----|-------|--------|
| GET | `/api/v1/banners` و `/active` و `/{id}` | عمومی |
| POST/PUT/DELETE | `/api/v1/banners[/{id}]` | ادمین |
| PATCH | `/api/v1/banners/{id}/toggle` و `/reorder` | ادمین |
| POST | `/api/v1/banners/upload/image` | ادمین |
| POST | `/api/v1/banners/{id}/click` و `/impression` | عمومی |
