"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Star, ShoppingCart, Heart, Loader2, Check, Truck, ShieldCheck, RotateCcw, Minus, Plus, ArrowRight,
} from 'lucide-react';
import { products as fallbackProducts, formatPrice } from '@/data';
import { api, type ApiProduct } from '@/lib/api';
import Breadcrumb from '@/components/Breadcrumb';
import { addToCart } from '@/lib/cart';
import { getFavoriteIds, toggleFavorite, subscribeFavorites, favoriteIdsCached } from '@/lib/favorites';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug ?? '');

  const [product, setProduct] = useState<ApiProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [favBusy, setFavBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.getProduct(slug)
      .then((row) => {
        if (cancelled) return;
        setProduct(row);
        setIsFav(favoriteIdsCached()?.has(row.id) ?? false);
      })
      .catch(() => {
        if (cancelled) return;
        const match = fallbackProducts.find((p) => String(p.id) === slug || p.slug === slug);
        if (match) {
          setProduct({
            id: match.id, name: match.name, slug: match.slug ?? String(match.id),
            price: match.price, original_price: match.originalPrice ?? null, discount: match.discount ?? null,
            stock: 1, badge: match.badge ?? null, rating: match.rating, reviews_count: match.reviews,
            brand: null, image: match.image, is_active: true, is_featured: false, is_new: false,
            category: { id: 0, name: match.category, slug: '', product_count: 0 },
          });
        } else {
          setNotFound(true);
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    getFavoriteIds().then((ids) => setIsFav(ids.has(product.id)));
    return subscribeFavorites(() => setIsFav(favoriteIdsCached()?.has(product.id) ?? false));
  }, [product?.id]);

  const onAddToCart = () => {
    if (!product) return;
    addToCart(
      { id: product.id, slug: product.slug, categorySlug: product.category?.slug, brand: product.brand ?? undefined, name: product.name, price: product.price, image: product.image ?? '/images/hero-mobile.jpg' },
      qty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const onToggleFav = async () => {
    if (!product || favBusy) return;
    setFavBusy(true);
    const result = await toggleFavorite(product.id);
    setFavBusy(false);
    if (result === 'unauthorized') router.push('/account?next=favorites');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center gap-4 text-gray-400">
        <Loader2 className="animate-spin" size={36} />
        <p className="text-sm">در حال بارگذاری محصول…</p>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <Breadcrumb items={[{ label: 'فروشگاه', href: '/products' }, { label: 'محصول یافت نشد' }]} />
        <p className="text-6xl font-black text-teal-100 mt-6">۴۰۴</p>
        <h1 className="text-xl font-black text-gray-700 mt-4">محصولی با این آدرس یافت نشد</h1>
        <Link href="/products" className="inline-flex items-center gap-2 mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors">
          <ArrowRight size={16} />
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const image = product.image ?? '/images/hero-mobile.jpg';

  return (
    <>
      <Breadcrumb items={[
        { label: 'فروشگاه', href: '/products' },
        ...(product.category?.name ? [{ label: product.category.name, href: product.category.slug ? `/products?category=${product.category.slug}` : '/products' }] : []),
        { label: product.name },
      ]} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 sm:p-8">
          {/* تصویر */}
          <div className="relative rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 aspect-square max-h-[480px]">
            <img src={image} alt={product.name} className="w-full h-full object-cover" />
            {product.badge && (
              <span className="absolute top-4 right-4 bg-teal-600 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg">{product.badge}</span>
            )}
            {product.discount ? (
              <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-black px-2.5 py-1.5 rounded-xl shadow-lg">{product.discount}٪ تخفیف</span>
            ) : null}
          </div>

          {/* اطلاعات */}
          <div className="flex flex-col">
            <p className="text-xs text-teal-700 font-bold mb-2">{product.category?.name}{product.brand ? ` — ${product.brand}` : ''}</p>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-9">{product.name}</h1>

            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
                ))}
              </div>
              <span className="text-xs text-gray-400">{product.rating} ({product.reviews_count.toLocaleString('fa-IR')} نظر)</span>
            </div>

            <div className="mt-5 pt-5 border-t border-dashed border-gray-100">
              {product.original_price && product.original_price > product.price && (
                <p className="text-sm text-gray-400 line-through decoration-red-300">{formatPrice(product.original_price)} تومان</p>
              )}
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-3xl font-black text-teal-700 tracking-tight">{formatPrice(product.price)}</p>
                <span className="text-sm font-semibold text-teal-600/70">تومان</span>
              </div>
              <p className={`text-xs font-bold mt-2 ${inStock ? 'text-emerald-600' : 'text-red-500'}`}>
                {inStock ? `✓ موجود در انبار (${product.stock.toLocaleString('fa-IR')} عدد)` : '✗ ناموجود'}
              </p>
            </div>

            {/* تعداد + سبد + علاقه‌مندی */}
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden" dir="ltr">
                <button onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="افزایش تعداد" className="w-10 h-11 flex items-center justify-center hover:bg-gray-50 text-gray-600"><Plus size={16} /></button>
                <span className="w-12 h-11 flex items-center justify-center font-black text-gray-800 tabular-nums">{qty.toLocaleString('fa-IR')}</span>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="کاهش تعداد" className="w-10 h-11 flex items-center justify-center hover:bg-gray-50 text-gray-600"><Minus size={16} /></button>
              </div>

              <button
                onClick={onAddToCart}
                disabled={!inStock}
                className="flex-1 min-w-[160px] h-11 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-teal-600/25"
              >
                {added ? (<><Check size={18} /> به سبد اضافه شد</>) : (<><ShoppingCart size={18} /> افزودن به سبد خرید</>)}
              </button>

              <button
                onClick={onToggleFav}
                aria-label={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                aria-pressed={isFav}
                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all ${
                  isFav ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-500'
                }`}
              >
                <Heart size={20} className={isFav ? 'fill-red-500' : ''} />
              </button>
            </div>

            {/* مزایا */}
            <div className="grid grid-cols-3 gap-2 mt-6 text-center">
              {[
                { icon: Truck, label: 'ارسال سریع', sub: 'به سراسر کشور' },
                { icon: ShieldCheck, label: 'ضمانت اصالت', sub: 'کالای اورجینال' },
                { icon: RotateCcw, label: '۷ روز مهلت', sub: 'بازگشت کالا' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="bg-teal-50/60 border border-teal-100 rounded-2xl py-3 px-2">
                  <Icon size={20} className="mx-auto text-teal-600 mb-1" />
                  <p className="text-[11px] font-black text-teal-800">{label}</p>
                  <p className="text-[9px] text-teal-600/70">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* توضیحات */}
        {(product as { description?: string | null }).description && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 mt-6">
            <h2 className="font-black text-gray-800 mb-3">توضیحات محصول</h2>
            <p className="text-sm text-gray-600 leading-8 whitespace-pre-line">
              {(product as { description?: string | null }).description}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
