# 🛒 اپ Products (محصولات و دسته‌بندی‌ها)

قلب فروشگاه: مدیریت محصولات ساده و متغییر، دسته‌بندی‌ها و آپلود تصاویر.

## چه می‌کند؟
- لیست محصولات با **فیلتر** (دسته، برند، قیمت، ویژه)، **جستجو** و **صفحه‌بندی**
- جزئیات محصول با `id` یا `slug`
- امتیاز سئو خودکار (واسط با اپ SEO)
- محصولات متغیر: `ProductAttribute` (صفت) + `ProductVariation` (ترکیب صفت‌ها با قیمت/موجودی مستقل)
- CRUD دسته‌بندی‌ها (`/api/v1/categories`)

## فایل‌های اپ
| فایل | مسئولیت |
|------|---------|
| `models.py` | Category، Product، ProductAttribute، ProductVariation |
| `schemas.py` | اعتبارسنجی ورودی/خروجی (Pydantic) |
| `service.py` | منطق کسب‌وکار (فیلتر، صفحه‌بندی، محاسبه سئو، متغیرها) |
| `router.py` | endpointهای HTTP |
| `tests/` | تست خودکار با pytest |

## ارتباط با سایر اپ‌ها
| اپ | نوع ارتباط |
|----|------------|
| `seo` | محاسبه `seo_score` هنگام ایجاد/ویرایش |
| `orders` | `OrderItem.product_id` → `products.id` |
| `users` | endpointهای مدیریتی با توکن ادمین صدا زده می‌شوند |
| `dashboard` | شمارش محصولات/موجودی کم برای آمار |

## API
| متد | مسیر | دسترسی |
|-----|-------|--------|
| GET | `/api/v1/products` | عمومی |
| GET | `/api/v1/products/{id\|slug}` | عمومی |
| POST/PUT/DELETE | `/api/v1/products[/{id}]` | ادمین |
| POST | `/api/v1/products/{id}/attributes` | ادمین |
| POST/DELETE | `/api/v1/products/{id}/variations[/{vid}]` | ادمین |
| POST | `/api/v1/products/upload/image` و `/upload/gallery` | ادمین |
| GET/POST/PUT/DELETE | `/api/v1/categories[/{id}]` | عمومی / ادمین |
