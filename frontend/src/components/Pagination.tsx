'use client';

import { ChevronRight, ChevronLeft } from 'lucide-react';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
export const toFaDigits = (n: number | string) =>
  String(n).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);

/**
 * پجینیشن اعداد فارسی — client-side و server-explained.
 * onChange(صفحه جدید) صدا زده می‌شود؛ صفر/بیش‌تر از pages نادیده گرفته می‌شود.
 */
export default function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;

  // بازهٔ نمایش شماره‌ها: حداکثر ۵ دکمهٔ عددی اطراف صفحهٔ جاری
  const windowSize = 2;
  const start = Math.max(1, Math.min(page - windowSize, pages - windowSize * 2));
  const end = Math.min(pages, Math.max(page + windowSize, windowSize * 2 + 1));
  const numbers: number[] = [];
  for (let i = start; i <= end; i++) numbers.push(i);

  const btn =
    'w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all border';

  return (
    <div dir="rtl" className="flex items-center justify-center gap-1.5 mt-8" role="navigation" aria-label="صفحه‌بندی">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="صفحهٔ قبل"
        className={`${btn} ${page <= 1 ? 'opacity-35 cursor-not-allowed border-gray-100 text-gray-400' : 'border-gray-200 text-gray-600 hover:border-teal-500 hover:text-teal-600'}`}
      >
        <ChevronRight size={16} />
      </button>
      {start > 1 && <span className="px-1 text-gray-400">…</span>}
      {numbers.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={`${btn} ${
            n === page
              ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-600/30'
              : 'border-gray-200 text-gray-600 hover:border-teal-500 hover:text-teal-600'
          }`}
        >
          {toFaDigits(n)}
        </button>
      ))}
      {end < pages && <span className="px-1 text-gray-400">…</span>}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="صفحهٔ بعد"
        className={`${btn} ${page >= pages ? 'opacity-35 cursor-not-allowed border-gray-100 text-gray-400' : 'border-gray-200 text-gray-600 hover:border-teal-500 hover:text-teal-600'}`}
      >
        <ChevronLeft size={16} />
      </button>
    </div>
  );
}
