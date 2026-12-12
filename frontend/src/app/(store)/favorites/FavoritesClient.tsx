"use client";



import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Loader2, ArrowRight } from 'lucide-react';
import { api, customerToken, clearCustomerToken, mapApiProduct, ApiError, type ApiProduct } from '@/lib/api';
import { subscribeFavorites } from '@/lib/favorites';
import ProductCard from '@/components/ProductCard';
import Breadcrumb from '@/components/Breadcrumb';
import type { Product } from '@/data';

export default function FavoritesPage() {
  const [hydrated, setHydrated] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setHydrated(true);
    const has = !!customerToken();
    setLoggedIn(has);
    if (!has) { setLoading(false); return; }
    let cancelled = false;
    const load = () => {
      api.getFavorites()
        .then((rows: ApiProduct[]) => { if (!cancelled) setItems(rows.map(mapApiProduct)); })
        .catch((err) => {
          if (cancelled) return;
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            clearCustomerToken();
            setLoggedIn(false);   // توکن نامعتبر/منقضی — پرامپت ورود نشان بده
          }
          setItems([]);
        })
        .finally(() => { if (!cancelled) setLoading(false); });
    };
    load();
    const unsubscribe = subscribeFavorites(load);  // با حذف از روی کارت، لیست زنده به‌روز می‌شود
    return () => { cancelled = true; unsubscribe(); };
  }, []);

  return (
    <>
      <Breadcrumb items={[{ label: 'علاقه‌مندی‌ها' }]} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
            <Heart size={22} className="text-red-400 fill-red-400" />
          </span>
          <div>
            <h1 className="text-2xl font-black text-gray-900">علاقه‌مندی‌های من</h1>
            <p className="text-xs text-gray-400 mt-0.5">محصولاتی که ذخیره کرده‌اید</p>
          </div>
        </div>

        {!hydrated || loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-teal-600" size={32} /></div>
        ) : !loggedIn ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <Heart size={44} className="mx-auto text-gray-200 mb-4" />
            <h2 className="font-black text-gray-600">برای دیدن علاقه‌مندی‌ها وارد شوید</h2>
            <p className="text-sm text-gray-400 mt-2">علاقه‌مندی‌های شما پس از ورود در تمام دستگاه‌ها در دسترس است.</p>
            <Link href="/account?next=favorites" className="inline-flex items-center gap-2 mt-6 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-6 py-3 rounded-xl transition-colors">
              ورود / ثبت‌نام
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <Heart size={44} className="mx-auto text-gray-200 mb-4" />
            <h2 className="font-black text-gray-600">هنوز محصولی ذخیره نکرده‌اید</h2>
            <p className="text-sm text-gray-400 mt-2">با زدنِ آیکون قلب روی هر محصول، اینجا نمایش داده می‌شود.</p>
            <Link href="/products" className="inline-flex items-center gap-2 mt-6 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-6 py-3 rounded-xl transition-colors">
              مشاهدهٔ فروشگاه
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
