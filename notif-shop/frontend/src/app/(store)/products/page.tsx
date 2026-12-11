"use client";

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2, SlidersHorizontal, PackageSearch, Flame, X } from 'lucide-react';
import { products as fallbackProducts } from '@/data';
import { api, mapApiProduct, ApiCategory } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import Breadcrumb from '@/components/Breadcrumb';
import Pagination, { toFaDigits } from '@/components/Pagination';
import type { Product } from '@/data';

const PAGE_SIZE = 12;
const SORTS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'popular', label: 'پرفروش‌ترین' },
  { value: 'cheapest', label: 'ارزان‌ترین' },
  { value: 'expensive', label: 'گران‌ترین' },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const search = (searchParams?.get('search') ?? '').trim();
  const category = (searchParams?.get('category') ?? '').trim();
  const sort = searchParams?.get('sort') ?? 'newest';
  const discounted = ['1', 'true'].includes((searchParams?.get('discounted') ?? '').toLowerCase());
  const page = Math.max(1, Number(searchParams?.get('page') ?? '1') || 1);

  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  const setParams = (next: Record<string, string | undefined>) => {
    const merged = new URLSearchParams(searchParams?.toString() ?? '');
    Object.entries(next).forEach(([key, value]) => {
      if (value === undefined || value === '') merged.delete(key);
      else merged.set(key, value);
    });
    router.push(`/products?${merged.toString()}`);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort });
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (discounted) params.set('discounted', '1');
    api.getProducts(`?${params.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setItems(res.items.map(mapApiProduct));
        setTotal(res.total);
        setPages(Math.max(1, res.pages));
        setOffline(false);
      })
      .catch((err) => {
        console.warn('اتصال به API برقرار نشد؛ نمایش محصولات محلی.', err);
        if (cancelled) return;
        setOffline(true);
        setItems(fallbackProducts);
        setTotal(fallbackProducts.length);
        setPages(1);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [search, category, sort, page, discounted]);

  useEffect(() => {
    let cancelled = false;
    api.getCategories()
      .then((rows) => { if (!cancelled) setCategories(rows); })
      .catch(() => { /* دسته‌بندی اختیاری */ });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <Breadcrumb items={[
        { label: 'فروشگاه', href: '/products' },
        ...(category ? [{ label: categories.find((c) => c.slug === category)?.name ?? category }] : []),
        ...(search ? [{ label: `جستجو: ${search}` }] : []),
        ...(discounted ? [{ label: 'هات‌سیل' }] : []),
      ]} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* سربرگ + فیلترها */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
              {discounted && <Flame size={24} className="text-orange-500 fill-orange-400" />}
              {discounted ? 'هات‌سیل — محصولات تخفیف‌دار' : 'محصولات نوتیف'}
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              {offline ? 'محصولات نمونه (عدم اتصال به سرور)' : `${toFaDigits(total)} محصول`}
              {search && <> برای «<span className="text-teal-700 font-bold">{search}</span>»</>}
            </p>
          </div>
          {discounted && (
            <button onClick={() => setParams({ discounted: undefined, page: undefined })}
              className="flex items-center gap-2 text-xs font-black text-orange-700 bg-orange-50 border border-orange-200 rounded-xl px-4 py-2 hover:bg-orange-100 transition-colors">
              <Flame size={14} /> فقط تخفیف‌دار <X size={13} />
            </button>
          )}
          <label className="flex items-center gap-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-xl px-3 py-2">
            <SlidersHorizontal size={16} className="text-teal-600" />
            <select
              value={sort}
              onChange={(e) => setParams({ sort: e.target.value, page: undefined })}
              className="bg-transparent focus:outline-none text-sm font-medium text-gray-700"
              aria-label="مرتب‌سازی"
            >
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
        </div>

        {/* چیپ‌های دسته‌بندی */}
        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-5 -mx-4 px-4">
            <button
              onClick={() => setParams({ category: undefined, page: undefined })}
              className={`whitespace-nowrap text-xs font-bold rounded-xl px-4 py-2 border transition-all ${
                !category ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
              }`}
            >
              همهٔ دسته‌ها
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setParams({ category: cat.slug, page: undefined })}
                className={`whitespace-nowrap text-xs font-bold rounded-xl px-4 py-2 border transition-all ${
                  category === cat.slug ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* گرید محصولات */}
        {loading ? (
          <div className="flex flex-col items-center gap-3 py-24 text-gray-400">
            <Loader2 className="animate-spin" size={34} />
            <p className="text-sm">در حال بارگذاری محصولات…</p>
          </div>
        ) : items.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {items.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
            <Pagination page={page} pages={pages} onChange={(p) => setParams({ page: String(p) })} />
          </>
        ) : (
          <div className="text-center py-24">
            <PackageSearch size={48} className="mx-auto text-gray-200 mb-4" />
            <h2 className="font-black text-gray-500">محصولی یافت نشد</h2>
            <p className="text-sm text-gray-400 mt-2">عبارت دیگری جستجو کنید یا دستهٔ دیگری انتخاب کنید.</p>
            <Link href="/products" className="inline-block mt-6 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-6 py-3 rounded-xl transition-colors">
              بازگشت به همهٔ محصولات
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-24 text-center text-gray-400">در حال بارگذاری…</div>}>
      <ProductsContent />
    </Suspense>
  );
}
