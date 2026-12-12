"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Star, ShoppingCart, Heart, Loader2, Check, Truck, ShieldCheck, RotateCcw, Minus, Plus, ArrowRight,
  FileText, ListChecks, ChevronDown, ChevronUp, Cpu, TicketPercent, Share2,
} from 'lucide-react';
import { products as fallbackProducts, formatPrice, type Product } from '@/data';
import { api, mapApiProduct, type ApiProduct } from '@/lib/api';
import Breadcrumb from '@/components/Breadcrumb';
import ProductReviews from '@/components/ProductReviews';
import ProductCarousel from '@/components/ProductCarousel';
import { addToCart } from '@/lib/cart';
import { getFavoriteIds, toggleFavorite, subscribeFavorites, favoriteIdsCached } from '@/lib/favorites';

export default function ProductDetailPage({ initialProduct = null }: { initialProduct?: ApiProduct | null }) {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug ?? '');

  // اگر محصول از سرور (SSR/ISR) آمده باشد، بدون هیچ درخواست اضافی و بدون اسپینر رندر می‌شود
  const [product, setProduct] = useState<ApiProduct | null>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [favBusy, setFavBusy] = useState(false);
  const [shared, setShared] = useState(false);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs'>('desc');
  const [descExpanded, setDescExpanded] = useState(false);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  // کد تخفیف
  const [discountInput, setDiscountInput] = useState('');
  const [discountBusy, setDiscountBusy] = useState(false);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  // اگر قبلاً کد تخفیف ثبت شده، نشان بده
  useEffect(() => {
    try {
      const saved = localStorage.getItem('notif_discount_code');
      if (saved) setAppliedCode(saved);
    } catch { /* ignore */ }
  }, []);

  const applyDiscountCode = async () => {
    const code = discountInput.trim().toUpperCase();
    if (!code) { setDiscountError('کد تخفیف را وارد کنید'); return; }
    setDiscountBusy(true);
    setDiscountError(null);
    try {
      const base = (product?.price ?? 0) * Math.max(1, qty);
      const res = await api.validateDiscount(code, base);
      try { localStorage.setItem('notif_discount_code', res.code ?? code); } catch { /* ignore */ }
      setAppliedCode(res.code ?? code);
      setDiscountInput('');
    } catch (err) {
      setDiscountError(err instanceof Error ? err.message : 'کد تخفیف نامعتبر است');
    } finally {
      setDiscountBusy(false);
    }
  };
  const removeDiscountCode = () => {
    try { localStorage.removeItem('notif_discount_code'); } catch { /* ignore */ }
    setAppliedCode(null);
    setDiscountError(null);
  };

  const scrollToDetails = (tab: 'desc' | 'specs') => {
    setActiveTab(tab);
    window.setTimeout(() => detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  useEffect(() => {
    // دادهٔ سرور معتبر است؛ fetch اضافه لازم نیست (ISR با revalidate تازه‌سازی می‌کند)
    if (initialProduct) {
      setIsFav(favoriteIdsCached()?.has(initialProduct.id) ?? false);
      return;
    }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    getFavoriteIds().then((ids) => setIsFav(ids.has(product.id)));
    return subscribeFavorites(() => setIsFav(favoriteIdsCached()?.has(product.id) ?? false));
  }, [product?.id]);

  // محصولات مشابه (هم‌دسته) و زیر آن محصولات مرتبط (هم‌برند / ویژه)
  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    const load = async () => {
      try {
        const catSlug = product.category?.slug;
        const simRes = catSlug
          ? await api.getProducts(`?category=${encodeURIComponent(catSlug)}&limit=10`).catch(() => null)
          : null;
        const sim = (simRes?.items ?? [])
          .map(mapApiProduct)
          .filter((p) => p.id !== product.id)
          .slice(0, 8);
        if (!cancelled) setSimilarProducts(sim);
        const simIds = new Set(sim.map((p) => p.id));
        const brand = product.brand;
        const q = brand
          ? `?brand=${encodeURIComponent(brand)}&limit=12`
          : '?featured=true&limit=12';
        const relRes = await api.getProducts(q);
        const rel = relRes.items
          .map(mapApiProduct)
          .filter((p) => p.id !== product.id && !simIds.has(p.id))
          .slice(0, 8);
        if (!cancelled) setRelatedProducts(rel);
      } catch {
        if (!cancelled) {
          setSimilarProducts([]);
          setRelatedProducts([]);
        }
      }
    };
    load();
    return () => { cancelled = true; };
  }, [product?.id]);

  // جدول مشخصات: specs محصول + صفات متغیر + اطلاعات پایه (با حذف تکراری‌ها)
  const specRows = useMemo(() => {
    if (!product) return [] as Array<{ name: string; value: string }>;
    const seen = new Set<string>();
    const rows: Array<{ name: string; value: string }> = [];
    const push = (name?: string | null, value?: string | null) => {
      const n = (name ?? '').trim();
      const v = (value ?? '').trim();
      if (!n || !v || seen.has(n)) return;
      seen.add(n);
      rows.push({ name: n, value: v });
    };
    (product.specs ?? []).forEach((item) => push(item?.name, item?.value));
    (product.attributes ?? []).forEach((attr) => {
      const v = Array.isArray(attr?.options) ? attr.options.map(String).join('، ') : '';
      push(attr?.name, v);
    });
    push('برند', product.brand);
    push('دسته‌بندی', product.category?.name);
    push('کد محصول', product.sku);
    if (product.weight) push('وزن', `${product.weight} کیلوگرم`);
    return rows;
  }, [product]);

  const onAddToCart = () => {
    if (!product) return;
    addToCart(
      { id: product.id, slug: product.slug, categorySlug: product.category?.slug, brand: product.brand ?? undefined, name: product.name, price: product.price, image: product.image ?? '/images/hero-mobile.jpg' },
      qty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
    window.dispatchEvent(new Event('notif-cart-drawer:open'));
  };

  const onToggleFav = async () => {
    if (!product || favBusy) return;
    setFavBusy(true);
    const result = await toggleFavorite(product.id);
    setFavBusy(false);
    if (result === 'unauthorized') router.push('/account?next=favorites');
  };

  const onShare = async () => {
    if (!product) return;
    const url = `${window.location.origin}/products/${product.slug ?? product.id}`;
    const text = `${product.name} — «فروشگاه نوتیف»`;
    try {
      if (navigator.share) { await navigator.share({ title: product.name, text, url }); return; }
      throw new Error('no-share-api');
    } catch (err) {
      if (err && (err as Error).name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShared(true);
        window.setTimeout(() => setShared(false), 1800);
      } catch { /* کلیپ‌برد در دسترس نیست */ }
    }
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
  const fullDescription = (product.full_description || product.description || '').trim();
  const isDescriptionLong = fullDescription.length > 180;

  return (
    <>
      <Breadcrumb items={[
        { label: 'فروشگاه', href: '/products' },
        ...(product.category?.name ? [{ label: product.category.name, href: product.category.slug ? `/category/${product.category.slug}` : '/products' }] : []),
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

            {/* تب‌های پرش به جزئیات — بالای قیمت */}
            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={() => scrollToDetails('desc')}
                aria-pressed={activeTab === 'desc'}
                className={`flex items-center gap-1.5 text-[11px] font-black rounded-xl border px-3.5 py-2 transition-all ${
                  activeTab === 'desc'
                    ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25'
                    : 'bg-white text-teal-700 border-teal-200 hover:border-teal-400'
                }`}
              >
                <FileText size={13} />
                توضیحات
              </button>
              <button
                onClick={() => scrollToDetails('specs')}
                aria-pressed={activeTab === 'specs'}
                className={`flex items-center gap-1.5 text-[11px] font-black rounded-xl border px-3.5 py-2 transition-all ${
                  activeTab === 'specs'
                    ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25'
                    : 'bg-white text-teal-700 border-teal-200 hover:border-teal-400'
                }`}
              >
                <ListChecks size={13} />
                مشخصات فنی
              </button>
            </div>

            <div className="mt-4 pt-5 border-t border-dashed border-gray-100">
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

              <button
                onClick={onShare}
                aria-label="اشتراک‌گذاری محصول"
                className="w-11 h-11 rounded-xl border border-gray-200 text-gray-500 hover:border-sky-300 hover:text-sky-600 flex items-center justify-center transition-all"
              >
                {shared ? <Check size={20} className="text-emerald-600" /> : <Share2 size={20} />}
              </button>
            </div>

            {/* باکس کد تخفیف */}
            <div className="mt-5 rounded-2xl border-2 border-dashed border-amber-200 bg-gradient-to-l from-amber-50/80 to-orange-50/50 px-4 py-3">
              <label htmlFor="pdp-discount-code" className="flex items-center gap-2 text-[11px] font-black text-amber-800 mb-2">
                <TicketPercent size={15} className="text-amber-600" /> کد تخفیف دارید؟
              </label>
              {appliedCode ? (
                <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-xl px-3 py-2.5">
                  <span className="flex items-center gap-2 text-[11px] font-black text-emerald-800 min-w-0">
                    <Check size={14} className="shrink-0" />
                    <span className="truncate">کد «{appliedCode}» ثبت شد — هنگام تسویه خودکار اعمال می‌شود</span>
                  </span>
                  <button onClick={removeDiscountCode} className="text-[10px] font-bold text-red-500 hover:text-red-700 underline underline-offset-2 shrink-0">
                    حذف کد
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    id="pdp-discount-code"
                    value={discountInput}
                    onChange={(e) => { setDiscountInput(e.target.value.toUpperCase()); setDiscountError(null); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') applyDiscountCode(); }}
                    placeholder="مثلاً NOTIF20"
                    dir="ltr"
                    autoComplete="off"
                    spellCheck={false}
                    className="flex-1 min-w-0 bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-xs font-bold tracking-widest placeholder:tracking-normal placeholder:text-gray-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200/60 uppercase"
                  />
                  <button
                    onClick={applyDiscountCode}
                    disabled={discountBusy}
                    className="shrink-0 h-[42px] inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-[11px] font-black px-4 rounded-xl transition-colors shadow-sm shadow-amber-500/30"
                  >
                    {discountBusy ? <Loader2 size={14} className="animate-spin" /> : <TicketPercent size={14} />}
                    اعمال کد
                  </button>
                </div>
              )}
              {discountError && <p className="mt-2 text-[10px] font-bold text-red-600">{discountError}</p>}
              {!appliedCode && !discountError && (
                <p className="mt-1.5 text-[9px] text-amber-700/70">کد تخفیف را اینجا بزنید؛ موقع تسویه همانجا هم موجود است و خودکار اعمال می‌شود.</p>
              )}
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

        {/* جزئیات محصول: تب‌های توضیحات / مشخصات */}
        <div ref={detailsRef} className="bg-white rounded-3xl border border-gray-100 shadow-sm mt-6 overflow-hidden scroll-mt-28">
          <div role="tablist" aria-label="جزئیات محصول" className="flex items-center gap-1 border-b border-gray-100 bg-gray-50/50 px-3 sm:px-4 pt-3">
            <button
              role="tab"
              aria-selected={activeTab === 'desc'}
              onClick={() => setActiveTab('desc')}
              className={`flex items-center gap-2 text-xs sm:text-sm font-black px-4 sm:px-5 py-3 rounded-t-2xl border-b-2 -mb-px transition-all ${
                activeTab === 'desc'
                  ? 'text-teal-800 border-teal-600 bg-white'
                  : 'text-gray-400 border-transparent hover:text-teal-700'
              }`}
            >
              <FileText size={15} />
              توضیحات محصول
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'specs'}
              onClick={() => setActiveTab('specs')}
              className={`flex items-center gap-2 text-xs sm:text-sm font-black px-4 sm:px-5 py-3 rounded-t-2xl border-b-2 -mb-px transition-all ${
                activeTab === 'specs'
                  ? 'text-teal-800 border-teal-600 bg-white'
                  : 'text-gray-400 border-transparent hover:text-teal-700'
              }`}
            >
              <ListChecks size={15} />
              جدول مشخصات
              {specRows.length > 0 && (
                <span className="text-[9px] font-black bg-teal-100 text-teal-700 rounded-full px-1.5 py-0.5">{specRows.length.toLocaleString('fa-IR')}</span>
              )}
            </button>
          </div>

          {activeTab === 'desc' ? (
            <div className="p-6 sm:p-8">
              {fullDescription ? (
                <>
                  <div className={descExpanded ? '' : 'relative max-h-44 overflow-hidden'}>
                    <p className="text-sm text-gray-600 leading-8 whitespace-pre-line">{fullDescription}</p>
                    {!descExpanded && (
                      <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none" />
                    )}
                  </div>
                  {isDescriptionLong && (
                    <div className="flex justify-center mt-2">
                      <button
                        onClick={() => setDescExpanded((v) => !v)}
                        aria-expanded={descExpanded}
                        className="inline-flex items-center gap-2 text-xs font-black text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 hover:border-teal-300 rounded-full px-6 py-2.5 transition-all shadow-sm hover:shadow group"
                      >
                        {descExpanded ? (
                          <>بستن و نمایش کمتر <ChevronUp size={15} className="group-hover:-translate-y-0.5 transition-transform" /></>
                        ) : (
                          <>مشاهده بیشتر <ChevronDown size={15} className="group-hover:translate-y-0.5 transition-transform" /></>
                        )}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8">
                  <FileText size={34} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-sm text-gray-400">توضیحی برای این محصول ثبت نشده است.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 sm:p-8">
              {specRows.length > 0 ? (
                <div className="rounded-2xl overflow-hidden border border-teal-100 shadow-sm">
                  <div className="flex items-center gap-2 bg-gradient-to-l from-teal-700 to-teal-600 text-white px-5 py-3">
                    <Cpu size={16} />
                    <h3 className="text-xs sm:text-sm font-black">جدول مشخصات فنی</h3>
                  </div>
                  <table className="w-full text-xs sm:text-sm">
                    <tbody>
                      {specRows.map((row, i) => (
                        <tr key={`${row.name}-${i}`} className={i % 2 === 0 ? 'bg-white' : 'bg-teal-50/40'}>
                          <th scope="row" className="text-right align-top py-3 px-4 sm:px-5 w-2/5 sm:w-1/3 font-bold text-teal-900 border-b border-teal-100/60">{row.name}</th>
                          <td className="py-3 px-4 sm:px-5 text-gray-600 border-b border-teal-100/60 leading-7">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <ListChecks size={34} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-sm text-gray-400">مشخصاتی برای این محصول ثبت نشده است.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* نظرات کاربران */}
        {product?.id != null && <ProductReviews productId={product.id} initialCount={product.reviews_count ?? 0} />}

        {/* محصولات مشابه — زیر جزئیات */}
        {similarProducts.length > 0 && (
          <ProductCarousel
            title="محصولات مشابه"
            products={similarProducts}
            bgColor="bg-gradient-to-br from-teal-50 via-white to-emerald-50 border border-teal-100"
          />
        )}

        {/* محصولات مرتبط — زیر مشابه‌ها */}
        {relatedProducts.length > 0 && (
          <ProductCarousel
            title="محصولات مرتبط"
            products={relatedProducts}
            bgColor="bg-gradient-to-br from-amber-50 via-white to-yellow-50 border border-amber-100"
          />
        )}
      </div>
    </>
  );
}
