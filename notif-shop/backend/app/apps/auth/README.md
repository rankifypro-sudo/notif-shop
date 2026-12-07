# 🔐 اپ Auth (احراز هویت)

ورود کاربران و صدور JWT برای دسترسی به endpointهای محافظت‌شده.

## چه می‌کند؟
- بررسی ایمیل/رمز عبور (bcrypt)
- صدور توکن JWT (`HS256`) با `sub = user.id`
- برگرداندن اطلاعات کاربر جاری

## ارتباط با سایر اپ‌ها
| اپ | ارتباط |
|----|--------|
| `users` | جدول `users` را می‌خواند؛ هش و نقش‌ها آنجا تعریف شده‌اند |
| `core.deps` | `get_current_user` / `get_admin_user` — همه اپ‌های مدیریتی از این وابستگی استفاده می‌کنند |

## API
| متد | مسیر | دسترسی |
|-----|-------|--------|
| POST | `/api/v1/auth/login` | عمومی |
| GET | `/api/v1/auth/me` | نیازمند Bearer token |

### نمونه لاگین
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@notif-shop.ir", "password": "admin123456"}'
```
