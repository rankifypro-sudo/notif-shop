"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Edit2, Trash2, Package } from 'lucide-react';
import { dashboardProducts, formatPrice } from '@/dashboard/dashboardData';
import { api } from '@/lib/api';

type DemoRow = (typeof dashboardProducts)[number];

// نگاشت خروجی API به شکل ردیف‌های جدول فعلی
const mapRow = (p: any): DemoRow => ({
  id: p.id,
  name: p.name,
  category: p.category?.name ?? '—',
  price: p.price,
  stock: p.stock,
  status: p.stock === 0 ? 'out_of_stock' : p.stock <= 5 ? 'low_stock' : 'active',
  img: p.image ?? '/images/hero-mobile.jpg',
});

const statusConfig: Record<string, { label: string; cls: string }> = {
  active: { label: 'فعال', cls: 'bg-emerald-100 text-emerald-700' },
  out_of_stock: { label: 'ناموجود', cls: 'bg-red-100 text-red-700' },
  low_stock: { label: 'موجودی کم', cls: 'bg-yellow-100 text-yellow-700' },
};

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<DemoRow[]>(dashboardProducts);

  // بارگذاری محصولات از بک‌اند؛ در صورت خطا داده‌ی پیش‌فرض نمایش می‌یابد
  useEffect(() => {
    api.getProducts('?limit=100')
      .then((res) => { if (res.items.length) setItems(res.items.map(mapRow)); })
      .catch((err) => console.warn('اتصال به API برقرار نشد؛ نمایش محصولات محلی.', err));
  }, []);

  const filtered = items.filter(p =>
    p.name.includes(search) || p.category.includes(search)
  );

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
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-3 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            type="text"
            placeholder="جستجوی محصول..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400 transition-colors"
          />
        </div>
        <select className="bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3 text-sm outline-none focus:border-teal-400 transition-colors text-gray-600">
          <option>همه دسته‌ها</option>
          <option>موبایل</option>
          <option>هندزفری</option>
          <option>قاب و گلس</option>
          <option>پاوربانک</option>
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
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5 hidden sm:table-cell">موجودی</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3.5">وضعیت</th>
                <th className="text-right text-xs text-gray-400 font-semibold px-5 py-3.5">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors group">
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
                    <p className="text-sm font-black text-teal-700">{formatPrice(product.price)}</p>
                    <p className="text-xs text-gray-400">تومان</p>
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
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${statusConfig[product.status].cls}`}>
                      {statusConfig[product.status].label}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="w-8 h-8 bg-teal-50 hover:bg-teal-100 rounded-lg flex items-center justify-center transition-colors">
                        <Edit2 size={14} className="text-teal-600" />
                      </button>
                      <button className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors">
                        <Trash2 size={14} className="text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Package size={48} className="mb-3 opacity-30" />
            <p className="font-semibold">محصولی یافت نشد</p>
          </div>
        )}
      </div>
    </div>
  );
}
