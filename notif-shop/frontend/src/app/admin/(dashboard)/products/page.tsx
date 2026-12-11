"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Edit2, Trash2, Package, Loader2, Percent, FileClock, BadgeCheck } from 'lucide-react';
import { formatPrice } from '@/dashboard/dashboardData';
import { api, ApiCategory } from '@/lib/api';

interface Row {
  id: number;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  discount: number;
  stock: number;
  status: 'draft' | 'published' | string;
  img: string;
}

const mapRow = (p: any): Row => ({
  id: p.id,
  name: p.name,
  category: p.category?.name ?? '—',
  categorySlug: p.category?.slug ?? '',
  price: Number(p.price) || 0,
  discount: Number(p.discount) || 0,
  stock: Number(p.stock) || 0,
  status: p.status ?? 'published',
  img: p.image ?? '/images/hero-mobile.jpg',
});

const finalPrice = (r: Row) => (r.discount > 0 ? Math.round(r.price * (1 - r.discount / 100)) : r.price);

const statusConfig: Record<string, { label: string; cls: string; icon: any }> = {
  published: { label: 'منتشرشده', cls: 'bg-emerald-100 text-emerald-700', icon: BadgeCheck },
  draft: { label: 'پیش‌نویس', cls: 'bg-amber-100 text-amber-800', icon: FileClock },
};

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [items, setItems] = useState<Row[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.getProducts('?limit=100&include_drafts=1')
      .then((res) => { if (!cancelled) setItems(res.items.map(mapRow)); })
      .catch((err) => console.warn('اتصال به API برقرار نشد.', err))
      .finally(() => { if (!cancelled) setLoading(false); });
    api.getCategories()
      .then((rows) => { if (!cancelled) setCategories(rows); })
      .catch(() => { /* دسته‌بندی اختیاری */ });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(
    () => items.filter(p =>
      (!search || p.name.includes(search) || p.category.includes(search)) &&
      (!category || p.categorySlug === category)),
    [items, search, category],
  );

  const onDelete = async (row: Row) => {
    if (!window.confirm(`«${row.name}» حذف شود؟ این عمل قابل بازگشت نیست.`)) return;
    setDeletingId(row.id);
    try {
      await api.deleteProduct(row.id);
      setItems((prev) => prev.filter((x) => x.id !== row.id));
    } catch (err: any) {
      alert('حذف ناموفق بود: ' + (err?.message ?? 'خطای ناشناخته'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-gray-800">مدیریت محصولات</h2>
          <p className="text-sm text-gray-400 mt-0.5">{items.length} محصول در فروشگاه</p>
        </div>
        <Link href="/admin/products/new" className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 hover:from-teal-600 hover:to-teal-700 transition-all w-fit">
          <Plus size={16} /> محصول جدید
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            type="text"
            placeholder="جستجوی محصول..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400 transition-colors"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3 text-sm outline-none focus:border-teal-400 transition-colors text-gray-600">
          <option value="">همه دسته‌ها</option>
          {categories.map(c => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100">
                <th className="text-right text-xs text-gray-400 font-semibold px-5 py-3.5">محصول</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5 hidden md:table-cell">دسته‌بندی</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5">قیمت</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5">تخفیف</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5 hidden sm:table-cell">موجودی</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5">وضعیت</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-5 py-3.5">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const st = statusConfig[product.status] ?? statusConfig.published;
                const StIcon = st.icon;
                const final = finalPrice(product);
                const hasDiscount = product.discount > 0;
                return (
                  <tr key={product.id} className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={product.img} alt={product.name} className="w-11 h-11 rounded-xl object-cover border border-gray-100" />
                        <div>
                          <p className="text-sm font-bold text-gray-800 leading-snug">{product.name}</p>
                          <p className="text-xs text-gray-400">ID: #{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 hidden md:table-cell">
                      <span className="text-xs bg-teal-50 text-teal-700 font-bold px-2.5 py-1 rounded-lg">{product.category}</span>
                    </td>
                    <td className="px-3 py-3.5">
                      {hasDiscount ? (
                        <>
                          <p className="text-[11px] text-gray-400 line-through decoration-red-300/60">{formatPrice(product.price)}</p>
                          <p className="text-sm font-black text-teal-700">{formatPrice(final)}</p>
                        </>
                      ) : (
                        <p className="text-sm font-black text-teal-700">{formatPrice(product.price)}</p>
                      )}
                      <p className="text-[10px] text-gray-400">تومان</p>
                    </td>
                    <td className="px-3 py-3.5">
                      {hasDiscount ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                          <Percent size={11} />{product.discount}٪
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 hidden sm:table-cell">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          product.stock === 0 ? 'bg-red-500' : product.stock < 10 ? 'bg-yellow-400' : 'bg-emerald-500'
                        }`} />
                        <span className="text-sm font-semibold text-gray-700">{product.stock}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${st.cls}`}>
                        <StIcon size={11} />{st.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/products/${product.id}/edit`} title="ویرایش محصول"
                          className="w-8 h-8 bg-teal-50 hover:bg-teal-100 rounded-lg flex items-center justify-center transition-colors">
                          <Edit2 size={14} className="text-teal-600" />
                        </Link>
                        <button onClick={() => onDelete(product)} disabled={deletingId === product.id} title="حذف محصول"
                          className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors disabled:opacity-60">
                          {deletingId === product.id ? <Loader2 size={14} className="animate-spin text-red-500" /> : <Trash2 size={14} className="text-red-500" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {loading && (
          <div className="flex items-center justify-center gap-2 py-14 text-gray-400">
            <Loader2 size={22} className="animate-spin text-teal-600" />
            <span className="text-sm font-bold">در حال بارگذاری محصولات…</span>
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Package size={48} className="mb-3 opacity-30" />
            <p className="font-semibold">محصولی یافت نشد</p>
          </div>
        )}
      </div>
    </div>
  );
}
