"use client";

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { Loader2, SlidersHorizontal, PackageSearch } from 'lucide-react';
import { products as fallbackProducts } from '@/data';
import { api, mapApiProduct } from '@/lib/api';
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

interface CategoryClientProps {
  slug: string;
  name: string;
  description?: string | null;
}

function CategoryContent({ slug, name, description }: CategoryClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sort = searchParams?.get('sort') ?? 'newest';
  const page = Math.max(1, Number(searchParams?.get('page') ?? '1') || 1);

  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  const setParams = (next: Record<string, string | undefined>) => {
    const merged = new URLSearchParams(searchParams?.toString() ?? '');
    Object.entries(next).forEach(([key, value]) => {
      if (value === undefined || value === '') merged.delete(key);
      else merged.set(key, value);
    });
    const qs = merged.toString();
    router.push(`/category/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort, category: slug });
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
        const sample = fallbackProducts.filter((p) => p.categorySlug === slug);
        setItems(sample);
        setTotal(sample.length);
        setPages(1);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [sort, page, slug]);

  return (
    <>
      <Breadcrumb items={[
        { label: 'فروشگاه', href: '/products' },
        { label: name },
      ]} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900">{name}</h1>
            {description ? (
              <p className="text-xs text-gray-500 mt-1.5 max-w-2xl leading-6">{description}</p>
            ) : (
              <p className="text-xs text-gray-400 mt-1">
                {offline ? 'محصولات نمونه (عدم اتصال به سرور)' : `${toFaDigits(total)} محصول`}
              </p>
            )}
          </div>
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
            <h2 className="font-black text-gray-500">هنوز محصولی در این دسته نیست</h2>
            <p className="text-sm text-gray-400 mt-2">به‌زودی محصولات جدید به این دسته اضافه می‌شود.</p>
            <Link href="/products" className="inline-block mt-6 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-6 py-3 rounded-xl transition-colors">
              مشاهدهٔ همهٔ محصولات
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

export default function CategoryClient(props: CategoryClientProps) {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-24 text-center text-gray-400">در حال بارگذاری…</div>}>
      <CategoryContent {...props} />
    </Suspense>
  );
}
