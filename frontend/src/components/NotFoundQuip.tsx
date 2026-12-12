'use client';

import { useEffect, useState } from 'react';
import { Quote } from 'lucide-react';

/* جملات بامزه برای صفحهٔ ۴۰۴ — هر چند ثانیه عوض می‌شوند */
const QUIPS = [
  'ربات‌مان هم با این آدرس به درِ بسته خورد…',
  'احتمالاً این صفحه رفت حراج و برنگشت 😄',
  'دو نقطهٔ بیشتر بگذاریم، کل فروشگاه گم می‌شود!',
  'این کالا هنوز «به‌زودی» نیامده است!',
  'نقشهٔ سایت را زیر و رو کردیم؛ خبری نبود.',
  'حتی جیپی‌اس هم این‌جا را نشان نمی‌دهد…',
];

export default function NotFoundQuip() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setIdx((i) => (i + 1) % QUIPS.length), 3400);
    return () => window.clearInterval(t);
  }, []);

  return (
    <p
      key={idx}
      className="nf-quip-fade mt-3 flex items-center gap-2 text-[13px] sm:text-sm font-semibold text-teal-800/90 bg-teal-50/70 border border-teal-100 rounded-2xl px-4 py-2.5 leading-6 w-fit"
      aria-live="polite"
    >
      <Quote size={14} className="shrink-0 text-teal-500 rotate-180" />
      <span>{QUIPS[idx]}</span>
    </p>
  );
}
