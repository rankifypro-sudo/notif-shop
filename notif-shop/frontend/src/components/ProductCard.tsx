"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Star, ShoppingCart, Eye, ArrowLeft, Check, Share2, ThumbsUp, MessageCircle } from 'lucide-react';
import { Product, formatPrice } from '@/data';
import { addToCart } from '@/lib/cart';
import { getFavoriteIds, toggleFavorite, subscribeFavorites, favoriteIdsCached } from '@/lib/favorites';
import { api } from '@/lib/api';
import { toFaDigits } from '@/lib/jalali';

const LIKED_KEY = 'notif_liked_products';
const readLikedSet = (): Set<number> => {
  try { return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) ?? '[]') as number[]); } catch { return new Set(); }
};
const writeLikedSet = (set: Set<number>) => {
  try { localStorage.setItem(LIKED_KEY, JSON.stringify([...set])); } catch { /* بی‌صدا */ }
};

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const detailHref = `/products/${product.slug ?? product.id}`;
  const [isFav, setIsFav] = useState(() => favoriteIdsCached()?.has(product.id) ?? false);
  const [favBusy, setFavBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [shared, setShared] = useState(false);
  const [likeCount, setLikeCount] = useState<number>(() => product.likes ?? 0);
  const [liked, setLiked] = useState<boolean>(() => readLikedSet().has(product.id));
  const [likeBusy, setLikeBusy] = useState(false);
  /* گارد درگ: اگر اشاره (ماوس/لمس) بیش از ۱۰ پیکسل جابه‌جا شده باشد، کلیک بعد از رها کردن
     بلعیده می‌شود تا درگِ کاروسل به‌اشتباه صفحهٔ محصول را باز نکند */
  const pointerDown = useRef<{ x: number; y: number } | null>(null);
  const draggedRef = useRef(false);

  useEffect(() => {
    setLikeCount(product.likes ?? 0);
    setLiked(readLikedSet().has(product.id));
  }, [product.id, product.likes]);

  useEffect(() => {
    let cancelled = false;
    getFavoriteIds().then((ids) => { if (!cancelled) setIsFav(ids.has(product.id)); });
    const unsubscribe = subscribeFavorites(() => setIsFav(favoriteIdsCached()?.has(product.id) ?? false));
    return () => { cancelled = true; unsubscribe(); };
  }, [product.id]);

  const onToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (favBusy) return;
    setFavBusy(true);
    const result = await toggleFavorite(product.id);
    setFavBusy(false);
    if (result === 'unauthorized') router.push('/account?next=favorites');
  };

  const onToggleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (likeBusy) return;
    setLikeBusy(true);
    const next = !liked;
    // خوش‌بینانه: اول صفحه، بعد سرور
    setLiked(next);
    setLikeCount((n) => Math.max(0, n + (next ? 1 : -1)));
    const set = readLikedSet();
    if (next) set.add(product.id); else set.delete(product.id);
    writeLikedSet(set);
    try {
      const res = next ? await api.likeProduct(product.id) : await api.unlikeProduct(product.id);
      setLikeCount(res.likes);
    } catch {
      // بازگردانی در صورت خطا
      setLiked(!next);
      setLikeCount((n) => Math.max(0, n + (next ? -1 : 1)));
      const rollback = readLikedSet();
      if (next) rollback.delete(product.id); else rollback.add(product.id);
      writeLikedSet(rollback);
    } finally {
      setLikeBusy(false);
    }
  };

  const onQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({ id: product.id, slug: product.slug, categorySlug: product.categorySlug, brand: product.brand, name: product.name, price: product.price, image: product.image });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
    /* کشوی سبد خرید (در هدر) را باز کن تا نتیجه را ببینند */
    window.dispatchEvent(new Event('notif-cart-drawer:open'));
  };

  const onShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}${detailHref}`;
    const text = `${product.name} — «فروشگاه نوتیف»`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: product.name, text, url });
        return;
      }
      throw new Error('no-share-api');
    } catch (err) {
      /* کاربر لغو کرد → کاری نکن؛ در غیر این صورت کپی در کلیپ‌برد */
      if (err && (err as Error).name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShared(true);
        window.setTimeout(() => setShared(false), 1800);
      } catch { /* کلیپ‌برد در دسترس نیست */ }
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    pointerDown.current = { x: e.clientX, y: e.clientY };
    draggedRef.current = false;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointerDown.current) return;
    const dx = e.clientX - pointerDown.current.x;
    const dy = e.clientY - pointerDown.current.y;
    if (Math.hypot(dx, dy) > 10) draggedRef.current = true;
  };
  const onPointerUpOrCancel = () => { pointerDown.current = null; };
  /* کلیک پس از درگ را قبل از رسیدن به لینک/دکمه‌ها بلع کن */
  const onClickCapture = (e: React.SyntheticEvent) => {
    if (draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      draggedRef.current = false;
    }
  };

  return (
    <div
      className="product-card relative bg-white/95 rounded-[22px] overflow-hidden border border-white/80 ring-1 ring-gray-100/70 group shadow-[0_6px_22px_rgba(15,23,42,0.05)]"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUpOrCancel}
      onPointerCancel={onPointerUpOrCancel}
      onClickCapture={onClickCapture}
    >

      {/* لینک کشیده — کل سطح کارت (از جمله کارت‌های قبل و بعد در کاروسل) صفحهٔ محصول را باز می‌کند؛
          دکمه‌های اکشن (علاقه‌مندی/افزودن سریع) روی آن قرار می‌گیرند (z-10) */}
      <Link
        href={detailHref}
        aria-label={product.name}
        className="absolute inset-0 z-[1] rounded-[22px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
      />

      {/* ===== Image Section ===== */}
      <div className="relative h-44 sm:h-52 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-1"
          loading="lazy"
        />

        {/* Dark overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none" />

        {/* Shimmer sweep */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 pointer-events-none" />

        {/* Badge — top right */}
        {product.badge && (
          <div className="absolute top-3 right-3 z-10 pointer-events-none">
            <div className="relative">
              <div className="bg-gradient-to-r from-teal-600 to-teal-500 text-white text-[10px] sm:text-[11px] font-black py-1.5 px-3 rounded-xl shadow-lg shadow-teal-600/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                {product.badge}
              </div>
            </div>
          </div>
        )}

        {/* Discount — top left */}
        {product.discount && (
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            <div className="relative bg-gradient-to-br from-red-500 to-rose-600 text-white text-[11px] font-black py-1.5 px-2.5 rounded-xl shadow-lg shadow-red-500/30 flex flex-col items-center leading-none">
              <span className="text-[15px] leading-none">{product.discount}٪</span>
              <span className="text-[8px] font-bold mt-0.5 opacity-80">تخفیف</span>
            </div>
          </div>
        )}

        {/* اکشن‌ها — در موبایل همیشه دیده می‌شوند؛ در دسکتاپ با هاور */}
        <div className="absolute top-14 left-3 z-10 flex flex-col gap-2 transition-all duration-500 opacity-100 translate-x-0 lg:opacity-0 lg:translate-x-4 lg:group-hover:opacity-100 lg:group-hover:translate-x-0">
          <button
            onClick={onToggleFavorite}
            aria-label={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            aria-pressed={isFav}
            className="w-9 h-9 bg-white/95 hover:bg-red-50 rounded-xl flex items-center justify-center transition-all shadow-lg shadow-black/10 hover:scale-110 backdrop-blur-sm border border-white/50"
          >
            <Heart size={15} className={isFav ? 'text-red-500 fill-red-500' : 'text-gray-500 hover:text-red-500 transition-colors'} />
          </button>
          <button
            onClick={onToggleLike}
            aria-label={liked ? 'پسندیده‌اید' : 'پسندیدن محصول'}
            aria-pressed={liked}
            title={liked ? 'پسندیده‌اید' : 'پسندیدن محصول'}
            className="h-9 px-2 min-w-9 bg-white/95 hover:bg-teal-50 rounded-xl flex items-center justify-center gap-1 transition-all shadow-lg shadow-black/10 hover:scale-110 backdrop-blur-sm border border-white/50"
          >
            <ThumbsUp size={15} className={liked ? 'text-teal-600 fill-teal-600' : 'text-gray-500 hover:text-teal-600 transition-colors'} />
            <span className="text-[10px] font-black tabular-nums text-gray-600">{toFaDigits(likeCount)}</span>
          </button>
          <Link
            href={`${detailHref}#comments`}
            aria-label="دیدن و ثبت نظر"
            title="نظرات کاربران"
            className="h-9 px-2 min-w-9 bg-white/95 hover:bg-indigo-50 rounded-xl flex items-center justify-center gap-1 transition-all shadow-lg shadow-black/10 hover:scale-110 backdrop-blur-sm border border-white/50"
          >
            <MessageCircle size={15} className="text-gray-500 hover:text-indigo-600 transition-colors" />
            <span className="text-[10px] font-black tabular-nums text-gray-600">{toFaDigits(product.reviews)}</span>
          </Link>
          <button
            onClick={onShare}
            aria-label="اشتراک‌گذاری محصول"
            className="w-9 h-9 bg-white/95 hover:bg-sky-50 rounded-xl flex items-center justify-center transition-all shadow-lg shadow-black/10 hover:scale-110 backdrop-blur-sm border border-white/50"
          >
            {shared
              ? <Check size={15} className="text-emerald-600" />
              : <Share2 size={15} className="text-gray-500 hover:text-sky-600 transition-colors" />}
          </button>
          <Link
            href={detailHref}
            aria-label="مشاهدهٔ محصول"
            className="w-9 h-9 bg-white/95 hover:bg-teal-50 rounded-xl flex items-center justify-center transition-all shadow-lg shadow-black/10 hover:scale-110 backdrop-blur-sm border border-white/50"
          >
            <Eye size={15} className="text-gray-500 hover:text-teal-600 transition-colors" />
          </Link>
        </div>

        {/* Quick add bar — bottom of image on hover */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out z-10">
          <button
            onClick={onQuickAdd}
            className="w-full bg-gradient-to-r from-teal-600 to-teal-500 hover:from-yellow-400 hover:to-amber-400 text-white hover:text-teal-900 font-black text-xs py-3 flex items-center justify-center gap-2 transition-all duration-300"
          >
            {added ? (<><Check size={15} /> به سبد اضافه شد</>) : (<><ShoppingCart size={15} /> افزودن سریع به سبد خرید</>)}
          </button>
        </div>

        {/* Category chip — bottom right of image */}
        <div className="absolute bottom-3 right-3 z-10 opacity-100 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none">
          <span className="bg-white/90 backdrop-blur-sm text-teal-700 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm border border-white/60">
            {product.category}
          </span>
        </div>
      </div>

      {/* ===== Content Section ===== */}
      <div className="relative p-4">
        {/* subtle top border glow */}
        <div className="absolute top-0 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-teal-200/50 to-transparent" />

        {/* Name */}
        <h3 className="text-[13px] sm:text-[14px] font-bold text-gray-800 line-clamp-2 leading-[1.7] min-h-[44px] group-hover:text-teal-700 transition-colors">
          <Link href={detailHref}>{product.name}</Link>
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-0.5 mt-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={13}
              className={
                i < Math.round(product.rating)
                  ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_1px_2px_rgba(251,191,36,0.4)]'
                  : 'text-gray-200 fill-gray-200'
              }
            />
          ))}
          <span className="text-[11px] text-gray-400 mr-1.5 font-medium">
            {product.rating} <span className="opacity-60">({product.reviews})</span>
          </span>
        </div>

        {/* Price Section */}
        <div className="mt-3 pt-3 border-t border-dashed border-gray-100">
          <div className="flex items-end justify-between gap-2">
            <div>
              {product.originalPrice && (
                <p className="text-[11px] text-gray-400 line-through decoration-red-300/60">
                  {formatPrice(product.originalPrice)} تومان
                </p>
              )}
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <p className="text-lg sm:text-xl font-black text-teal-700 tracking-tight leading-none">
                  {formatPrice(product.price)}
                </p>
                <span className="text-[10px] font-semibold text-teal-600/60">تومان</span>
              </div>
            </div>

            {/* Detail link */}
            <Link href={detailHref} className="flex items-center gap-1 text-[11px] font-bold text-teal-600 hover:text-yellow-500 transition-colors group/btn">
              جزئیات
              <ArrowLeft size={12} className="group-hover/btn:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Corner decorative */}
      <div className="absolute bottom-0 right-0 w-16 h-16 bg-teal-50/50 rounded-tl-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  );
}
