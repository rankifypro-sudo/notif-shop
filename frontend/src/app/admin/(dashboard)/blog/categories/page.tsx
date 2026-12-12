"use client";

import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Search, FolderTree } from 'lucide-react';
import ClassicEditor from '@/dashboard/components/ClassicEditor';

interface BlogCat { id: string; name: string; slug: string; description: string; metaTitle: string; metaDesc: string; focusKeyword: string; postCount: number; }

function cleanSlug(t: string) { return t.toLowerCase().replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''); }
const DOMAIN = 'https://notif-shop.ir';

const initialCats: BlogCat[] = [
  { id: '1', name: 'راهنمای خرید', slug: 'buying-guide', description: '', metaTitle: 'راهنمای خرید | وبلاگ نوتیف', metaDesc: 'بهترین راهنماهای خرید', focusKeyword: 'راهنمای خرید', postCount: 5 },
  { id: '2', name: 'مقایسه', slug: 'comparison', description: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 3 },
  { id: '3', name: 'معرفی محصول', slug: 'product-review', description: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 4 },
  { id: '4', name: 'آموزش', slug: 'tutorial', description: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 2 },
  { id: '5', name: 'لوازم جانبی', slug: 'accessories', description: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 3 },
  { id: '6', name: 'اخبار', slug: 'news', description: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 1 },
];

export default function BlogCategoriesPage() {
  const [cats, setCats] = useState(initialCats);
  const [editing, setEditing] = useState<BlogCat | null>(null);
  const [search, setSearch] = useState('');

  const filtered = cats.filter(c => c.name.includes(search) || c.slug.includes(search));

  const openNew = () => setEditing({ id: `new-${Date.now()}`, name: '', slug: '', description: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 0 });

  const save = () => {
    if (!editing) return;
    const exists = cats.find(c => c.id === editing.id);
    if (exists) setCats(cats.map(c => c.id === editing.id ? editing : c));
    else setCats([...cats, editing]);
    setEditing(null);
  };

  if (editing) {
    const e = editing;
    const upd = (k: keyof BlogCat, v: string) => setEditing({ ...e, [k]: v });
    const canonical = e.slug ? `${DOMAIN}/blog/category/${e.slug}` : '';
    return (
      <div className="p-5 sm:p-6 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3"><button onClick={() => setEditing(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><X size={18} className="text-gray-500" /></button><h1 className="text-xl font-black text-gray-800">{e.id.startsWith('new') ? 'دسته‌بندی جدید' : `ویرایش: ${e.name}`}</h1></div>
          <button onClick={save} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2"><Save size={16} /> ذخیره</button>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام دسته‌بندی</label><input value={e.name} onChange={ev => upd('name', ev.target.value)} placeholder="مثال: راهنمای خرید" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">اسلاگ <span className="text-xs text-gray-400">(لاتین)</span></label><input value={e.slug} onChange={ev => upd('slug', cleanSlug(ev.target.value))} placeholder="buying-guide" dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          </div>
          <ClassicEditor label="توضیحات دسته‌بندی" value={e.description} onChange={v => upd('description', v)} minHeight={180} placeholder="توضیح کامل دسته‌بندی..." />
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3 pt-2">🔍 تنظیمات سئو</h3>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">🎯 کلمه کلیدی اصلی</label><input value={e.focusKeyword} onChange={ev => upd('focusKeyword', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Canonical URL <span className="text-xs text-gray-400">(خودکار)</span></label><input value={canonical} disabled dir="ltr" className="w-full bg-gray-100 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm opacity-60" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان سئو <span className="text-xs text-gray-400">(۷۰ کاراکتر)</span></label><input value={e.metaTitle} onChange={ev => upd('metaTitle', ev.target.value)} maxLength={70} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات متا <span className="text-xs text-gray-400">(۱۶۰ کاراکتر)</span></label><textarea value={e.metaDesc} onChange={ev => upd('metaDesc', ev.target.value)} maxLength={160} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
          <div className="pt-4 border-t border-gray-100"><label className="block text-sm font-bold text-gray-700 mb-3">🔍 پیش‌نمایش گوگل</label><div className="bg-white border border-gray-200 rounded-2xl p-5 max-w-2xl shadow-sm" dir="ltr"><p className="text-[13px] text-green-700 truncate">{canonical}</p><p className="text-xl text-[#1a0dab] font-medium mt-1 truncate">{e.metaTitle || e.name}</p><p className="text-sm text-[#4d5156] mt-1 line-clamp-2">{e.metaDesc || 'توضیحات...'}</p></div></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">دسته‌بندی نوشته‌ها</h2><p className="text-sm text-gray-400 mt-0.5">{cats.length} دسته‌بندی</p></div>
        <button onClick={openNew} className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 w-fit"><Plus size={16} /> دسته‌بندی جدید</button>
      </div>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"><div className="relative max-w-sm"><Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400" /></div></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(cat => (
          <div key={cat.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 group hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3"><div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center"><FolderTree size={18} className="text-teal-600" /></div><div><h3 className="font-black text-gray-800 text-sm">{cat.name}</h3><p className="text-[11px] text-gray-400" dir="ltr">/{cat.slug}</p></div></div>
              <span className="text-xs bg-gray-100 text-gray-500 font-bold px-2 py-1 rounded-lg">{cat.postCount} نوشته</span>
            </div>
            {cat.metaTitle ? <p className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg mb-3 font-bold">✓ سئو تنظیم شده</p> : <p className="text-[10px] text-red-400 bg-red-50 px-2 py-0.5 rounded-lg mb-3 font-bold">⚠ سئو خالی</p>}
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setEditing(cat)} className="flex-1 flex items-center justify-center gap-1 bg-teal-50 hover:bg-teal-100 text-teal-700 py-2 rounded-xl text-xs font-bold"><Edit2 size={12} /> ویرایش</button>
              <button onClick={() => setCats(cats.filter(c => c.id !== cat.id))} className="w-9 h-9 bg-red-50 hover:bg-red-100 rounded-xl flex items-center justify-center"><Trash2 size={13} className="text-red-500" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
