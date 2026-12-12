"use client";

import { useEffect, useState } from 'react';
import { MessageSquare, Star, Send, Loader2, UserRound } from 'lucide-react';

import { api, type ApiProductReview } from '@/lib/api';
import { toFaDigits } from '@/lib/jalali';

interface ProductReviewsProps {
  productId: number;
  initialCount?: number;
}

/** بخش «نظرات کاربران» — خواندن، ثبت با امتیاز اختیاری (۱ تا ۵ ستاره) */
export default function ProductReviews({ productId, initialCount = 0 }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<ApiProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(initialCount);

  useEffect(() => { setCount(initialCount); }, [initialCount]);

  const load = () => {
    setLoading(true);
    api.getProductReviews(productId)
      .then((rows) => { setReviews(rows); setCount(rows.length); })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };
  useEffect(load, [productId]);

  const submit = async () => {
    const body = text.trim();
    if (!body) { setError('متن نظر را بنویسید'); return; }
    setBusy(true); setError(null);
    try {
      const created = await api.createProductReview(productId, {
        author_name: name.trim() || 'مهمان',
        text: body,
        rating: rating > 0 ? rating : null,
      });
      setReviews((prev) => [created, ...prev]);
      setCount((n) => n + 1);
      setText(''); setRating(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت نظر ناموفق بود');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="comments" className="mt-8 scroll-mt-28">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-l from-indigo-50/60 to-transparent">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-indigo-100 flex items-center justify-center"><MessageSquare size={20} className="text-indigo-600" /></span>
            <div>
              <h2 className="font-black text-gray-800">نظرات کاربران</h2>
              <p className="text-[11px] text-gray-400 mt-0.5">{toFaDigits(count)} نظر ثبت شده — نظر شما هم می‌تواند مفید باشد</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* فرم ثبت نظر */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border-2 border-dashed border-indigo-100 bg-indigo-50/30 p-4 space-y-3">
              <p className="text-xs font-black text-indigo-800">نظر خود را بنویسید</p>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام شما (اختیاری — پیش‌فرض: مهمان)"
                maxLength={60}
                className="w-full border border-indigo-100 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
              />
              {/* امتیاز اختیاری */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-500 ml-1">امتیاز شما:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(rating === n ? 0 : n)} aria-label={`${n} ستاره`} aria-pressed={rating === n}
                    className="transition-transform hover:scale-125">
                    <Star size={18} className={n <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  </button>
                ))}
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="تجربهٔ شما از این محصول…"
                maxLength={1000}
                rows={3}
                className="w-full border border-indigo-100 rounded-xl px-3 py-2.5 text-xs leading-6 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white resize-y"
              />
              {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
              <button onClick={submit} disabled={busy}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-black px-5 py-2.5 rounded-xl transition-colors">
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                ثبت نظر
              </button>
            </div>
          </div>

          {/* فهرست نظرات */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="animate-spin text-indigo-400" size={24} /></div>
            ) : reviews.length === 0 ? (
              <div className="text-center text-xs text-gray-400 py-10">هنوز نظری ثبت نشده — اولین نفر باشید 🙂</div>
            ) : (
              <ul className="space-y-3 max-h-96 overflow-y-auto pl-1">
                {reviews.map((r) => (
                  <li key={r.id} className="bg-gray-50/60 border border-gray-100 rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="flex items-center gap-2 text-[11px] font-bold text-gray-700">
                        <span className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center"><UserRound size={14} className="text-indigo-500" /></span>
                        {r.author_name || 'مهمان'}
                      </span>
                      <span className="flex items-center gap-2">
                        {r.rating ? (
                          <span className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star key={n} size={11} className={n <= (r.rating ?? 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
                            ))}
                          </span>
                        ) : null}
                        {r.created_at && <span className="text-[10px] text-gray-400 tabular-nums">{new Date(r.created_at).toLocaleDateString('fa-IR')}</span>}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-6">{r.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
