"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  X, ShoppingCart, Trash2, Plus, Minus, ArrowLeft, Truck, ShoppingBag, BadgeCheck,
} from 'lucide-react';
import { readCart, setCartQty, removeFromCart, cartTotal, cartCount, subscribeCart, type CartItem } from '@/lib/cart';
import { api } from '@/lib/api';
import { formatPrice } from '@/data';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * کشوی سبد خرید — «پنجره‌ای از کنار» که با کلیک روی آیکون سبد در هدر باز می‌شود.
 * خلاصهٔ اقلام + پیشرفت ارسال رایگان را نشان می‌دهد و با CTA به صفحهٔ پرداخت (/cart) می‌رود.
 */
export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [freeShipMin, setFreeShipMin] = useState(2_000_000);
  const panelRef = useRef<HTMLDivElement>(null);

  // همگام‌سازی اقلام با سبد (همین تب و تب‌های دیگر)
  useEffect(() => {
    const update = () => setItems(readCart());
    update();
    return subscribeCart(update);
  }, []);

  // آستانهٔ ارسال رایگان از تنظیمات فروشگاه (تب «ارسال» در پنل مدیریت)
  useEffect(() => {
    let cancelled = false;
    api.getPublicSettings()
      .then((s) => {
        const v = Number(s.free_shipping_min);
        if (!cancelled && Number.isFinite(v) && v >= 0) setFreeShipMin(v);
      })
      .catch(() => { /* پیش‌فرض ۲ میلیون */ });
    return () => { cancelled = true; };
  }, []);

  // بستن با Escape + قفل اسکرول بدنه هنگام بازبودن
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const total = cartTotal(items);
  const count = cartCount(items);
  const freeRemaining = Math.max(0, freeShipMin - total);
  const progress = freeShipMin > 0 ? Math.min(100, Math.round((total / freeShipMin) * 100)) : 100;

  const goCheckout = () => {
    onClose();
    router.push('/cart');
  };

  return (
    <div
      className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`}
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
      aria-hidden={!open}
    >
      {/* بک‌دراپ */}
      <div
        className={`absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* پنل کناری */}
      <div
        ref={panelRef}
        inert={!open}
        aria-hidden={!open}
        className={`absolute inset-y-0 left-0 w-[min(430px,100vw)] bg-[#f6f9f9] shadow-2xl flex flex-col transition-transform duration-300 ease-out will-change-transform ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* ─── سربرگ ─── */}
        <div className="relative overflow-hidden bg-gradient-to-l from-teal-800 via-teal-700 to-emerald-800 text-white px-5 py-4 shrink-0">
          <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center ring-1 ring-white/25 shrink-0">
                <ShoppingCart size={20} className="text-yellow-300" />
              </span>
              <div>
                <h2 className="font-black text-base leading-6">سبد خرید شما</h2>
                <p className="text-[10px] text-teal-100/80 font-bold">
                  {count > 0 ? `${count.toLocaleString('fa-IR')} قلم کالا` : 'هنوز کالایی انتخاب نشده'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="بستن سبد خرید"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* پیشرفت تا ارسال رایگان */}
          {items.length > 0 && (
            <div className="relative mt-3">
              <div className="flex items-center justify-between text-[9px] font-bold text-teal-50/90 mb-1">
                <span className="flex items-center gap-1"><Truck size={11} /> {freeRemaining > 0 ? `${formatPrice(freeRemaining)} تومان دیگر تا ارسال رایگان` : 'تبریک! ارسال رایگان شد ✓'}</span>
                <span className="tabular-nums">{progress}٪</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-amber-400 transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* ─── بدنه ─── */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10">
            <span className="w-20 h-20 rounded-3xl bg-teal-50 flex items-center justify-center mb-4">
              <ShoppingBag size={36} className="text-teal-200" />
            </span>
            <h3 className="font-black text-gray-700">سبد شما فعلاً خالی است</h3>
            <p className="text-xs text-gray-400 mt-1.5 leading-6">محصولات دلخواهتان را به سبد اضافه کنید؛<br />همین‌جا نمایش داده می‌شوند.</p>
            <Link
              href="/products"
              onClick={onClose}
              className="mt-6 inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black px-6 py-3 rounded-2xl transition-colors shadow-lg shadow-teal-600/25"
            >
              رفتن به فروشگاه
              <ArrowLeft size={14} />
            </Link>
          </div>
        ) : (
          <>
            {/* لیست اقلام — اسکرول‌شونده */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {items.map((item) => {
                const lineTotal = item.price * item.quantity;
                return (
                  <div key={item.id} className="group bg-white rounded-2xl border border-gray-100 hover:border-teal-200 transition-colors p-2.5 flex items-center gap-2.5">
                    <Link href={`/products/${item.slug ?? item.id}`} onClick={onClose} className="shrink-0">
                      <img src={item.image} alt={item.name} className="w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] rounded-xl object-cover border border-gray-100" loading="lazy" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.slug ?? item.id}`} onClick={onClose} className="block text-[11px] sm:text-xs font-bold text-gray-800 leading-5 line-clamp-2 hover:text-teal-700 transition-colors">
                        {item.name}
                      </Link>
                      <p className="text-[10px] font-black text-teal-700 mt-1">
                        {formatPrice(item.price)} <span className="text-[8px] font-semibold text-teal-600/60">تومان</span>
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1.5">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50" dir="ltr">
                          <button onClick={() => setCartQty(item.id, item.quantity + 1)} aria-label="افزایش تعداد" className="w-6 h-6 flex items-center justify-center hover:bg-teal-50 text-gray-600 hover:text-teal-700"><Plus size={11} strokeWidth={3} /></button>
                          <span className="w-7 h-6 flex items-center justify-center text-[10px] font-black tabular-nums">{item.quantity.toLocaleString('fa-IR')}</span>
                          <button onClick={() => setCartQty(item.id, item.quantity - 1)} aria-label="کاهش تعداد" className="w-6 h-6 flex items-center justify-center hover:bg-teal-50 text-gray-600 hover:text-teal-700"><Minus size={11} strokeWidth={3} /></button>
                        </div>
                        <span className="text-[9px] font-bold text-gray-400">جمع: {formatPrice(lineTotal)}</span>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} aria-label="حذف از سبد" className="p-2 rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0 self-start">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* ─── پاصفحه: جمع + CTA پرداخت ─── */}
            <div className="shrink-0 border-t border-gray-200/80 bg-white px-4 py-3.5 shadow-[0_-8px_30px_rgba(9,66,58,0.06)]">
              <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
                <span>جمع اقلام ({count.toLocaleString('fa-IR')} قلم)</span>
                <span className="font-bold text-gray-700 tabular-nums">{formatPrice(total)} تومان</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-400 mb-2.5">
                <span>هزینهٔ ارسال در مرحلهٔ بعد، بر اساس روش ارسال انتخابی محاسبه می‌شود.</span>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-2.5 mb-3">
                <span className="font-black text-gray-800 text-xs">جمع کل تقریبی</span>
                <span className="text-lg font-black text-teal-800 tabular-nums">{formatPrice(total)} <span className="text-[9px] font-semibold text-teal-600/60">تومان</span></span>
              </div>
              <button
                onClick={goCheckout}
                className="w-full py-3.5 bg-gradient-to-l from-teal-700 via-teal-600 to-emerald-600 hover:from-teal-800 hover:to-emerald-700 text-white font-black text-xs rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-600/30 active:scale-[0.98]"
              >
                <BadgeCheck size={16} />
                ادامه و پرداخت
                <ArrowLeft size={15} />
              </button>
              <button onClick={onClose} className="w-full text-center text-[10px] font-bold text-gray-400 hover:text-teal-700 transition-colors mt-2 py-1">
                ادامهٔ خرید از فروشگاه
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
