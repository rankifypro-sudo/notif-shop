import type { Metadata } from 'next';

/**
 * پنل مدیریت هرگز نباید در موتورهای جستجو ایندکس شود — مستقل از وضعیت
 * سوییچ «پنهان‌سازی کل سایت» در تنظیمات.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
