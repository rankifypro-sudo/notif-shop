"use client";

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from '@/dashboard/components/Sidebar';
import DashHeader from '@/dashboard/components/DashHeader';

// Route path → dashboard header title (mirrors the old <AdminLayout title="…"> routes)
const TITLE_MAP: Array<[RegExp, string]> = [
  [/^\/admin\/products\/new/, 'محصول جدید'],
  [/^\/admin\/products/, 'محصولات'],
  [/^\/admin\/categories/, 'دسته‌بندی‌ها'],
  [/^\/admin\/tags/, 'برچسب‌ها'],
  [/^\/admin\/banners/, 'مدیریت بنرها'],
  [/^\/admin\/blog\/new/, 'نوشته جدید'],
  [/^\/admin\/blog\/edit/, 'ویرایش نوشته'],
  [/^\/admin\/blog\/categories/, 'دسته‌بندی نوشته‌ها'],
  [/^\/admin\/blog\/tags/, 'برچسب نوشته‌ها'],
  [/^\/admin\/blog/, 'نوشته‌ها'],
  [/^\/admin\/orders/, 'سفارشات'],
  [/^\/admin\/promos/, 'پروموشن'],
  [/^\/admin\/discount-codes/, 'کد تخفیف'],
  [/^\/admin\/analytics/, 'تحلیل و گزارشات'],
  [/^\/admin\/crm/, 'CRM'],
  [/^\/admin\/users/, 'کاربران'],
  [/^\/admin\/settings/, 'تنظیمات'],
  [/^\/admin/, 'داشبورد'],
];

function titleFor(pathname: string | null): string {
  const path = pathname ?? '/admin';
  for (const [re, title] of TITLE_MAP) {
    if (re.test(path)) return title;
  }
  return 'داشبورد';
}

// Replaces the old client-side RequireAdmin guard:
// checks for the admin token in localStorage and redirects to /admin/login when missing.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('admin_token')) {
      router.replace('/admin/login');
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <div className="flex items-center gap-3 text-gray-400 font-bold">
          <span className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          در حال بارگذاری پنل مدیریت...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50/80 font-[Vazirmatn]" dir="rtl">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashHeader title={titleFor(pathname)} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
