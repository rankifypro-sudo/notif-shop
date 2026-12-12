'use client';

import Link from 'next/link';
import { Home, ChevronLeft } from 'lucide-react';

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * مسیر راهنما (Breadcrumb) — تمام صفحات محتوایی فروشگاه از آن استفاده می‌کنند.
 * آخرین مورد بدون href = صفحه جاری (بدون لینک).
 */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="max-w-7xl mx-auto px-4 pt-4">
      <ol className="flex items-center flex-wrap gap-1.5 text-xs text-gray-500 bg-white border border-gray-100 rounded-2xl px-4 py-2.5 shadow-sm w-fit">
        <li>
          <Link href="/" className="flex items-center gap-1 hover:text-teal-600 transition-colors font-medium">
            <Home size={14} />
            <span className="hidden xs:inline">خانه</span>
          </Link>
        </li>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              <ChevronLeft size={14} className="text-gray-300" />
              {isLast || !item.href ? (
                <span aria-current="page" className="font-bold text-teal-700">{item.label}</span>
              ) : (
                <Link href={item.href} className="hover:text-teal-600 transition-colors font-medium">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
