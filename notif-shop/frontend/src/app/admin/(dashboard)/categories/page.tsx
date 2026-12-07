"use client";

import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Search } from 'lucide-react';
import ClassicEditor from '@/dashboard/components/ClassicEditor';

interface Category {
  id: string; name: string; slug: string; icon: string;
  description: string; image: string; productCount: number;
  metaTitle: string; metaDescription: string; metaKeywords: string;
  focusKeyword: string; canonicalUrl: string; ogTitle: string; ogDescription: string;
}

const initialCats: Category[] = [
  { id: '1', name: 'موبایل', slug: 'mobile', icon: '📱', description: '', image: '', productCount: 45, metaTitle: 'خرید گوشی موبایل | نوتیف', metaDescription: 'بهترین گوشی‌های موبایل با قیمت مناسب', metaKeywords: 'گوشی, موبایل', focusKeyword: 'خرید گوشی موبایل', canonicalUrl: '', ogTitle: '', ogDescription: '' },
  { id: '2', name: 'قاب و گلس', slug: 'case-glass', icon: '🛡️', description: '', image: '', productCount: 120, metaTitle: '', metaDescription: '', metaKeywords: '', focusKeyword: '', canonicalUrl: '', ogTitle: '', ogDescription: '' },
  { id: '3', name: 'هندزفری', slug: 'headphone', icon: '🎧', description: '', image: '', productCount: 65, metaTitle: '', metaDescription: '', metaKeywords: '', focusKeyword: '', canonicalUrl: '', ogTitle: '', ogDescription: '' },
  { id: '4', name: 'پاوربانک', slug: 'powerbank', icon: '🔋', description: '', image: '', productCount: 30, metaTitle: '', metaDescription: '', metaKeywords: '', focusKeyword: '', canonicalUrl: '', ogTitle: '', ogDescription: '' },
  { id: '5', name: 'شارژر و کابل', slug: 'charger-cable', icon: '🔌', description: '', image: '', productCount: 85, metaTitle: '', metaDescription: '', metaKeywords: '', focusKeyword: '', canonicalUrl: '', ogTitle: '', ogDescription: '' },
  { id: '6', name: 'ساعت هوشمند', slug: 'smartwatch', icon: '⌚', description: '', image: '', productCount: 25, metaTitle: '', metaDescription: '', metaKeywords: '', focusKeyword: '', canonicalUrl: '', ogTitle: '', ogDescription: '' },
];

const DOMAIN = 'https://notif-shop.ir';

function cleanSlug(t: string) { return t.toLowerCase().replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''); }

export default function CategoriesPage() {
  const [cats, setCats] = useState(initialCats);
  const [editing, setEditing] = useState<Category | null>(null);
  const [search, setSearch] = useState('');

  const filtered = cats.filter(c => c.name.includes(search) || c.slug.includes(search));

  const openNew = () => setEditing({
    id: `new-${Date.now()}`, name: '', slug: '', icon: '📦', description: '', image: '',
    productCount: 0, metaTitle: '', metaDescription: '', metaKeywords: '',
    focusKeyword: '', canonicalUrl: '', ogTitle: '', ogDescription: '',
  });

  const saveCategory = () => {
    if (!editing) return;
    const exists = cats.find(c => c.id === editing.id);
    if (exists) {
      setCats(cats.map(c => c.id === editing.id ? editing : c));
    } else {
      setCats([...cats, editing]);
    }
    setEditing(null);
  };

  const deleteCategory = (id: string) => { setCats(cats.filter(c => c.id !== id)); };

  if (editing) {
    const e = editing;
    const upd = (key: keyof Category, val: string) => setEditing({ ...e, [key]: val });
    const canonical = e.slug ? `${DOMAIN}/category/${e.slug}` : '';

    return (
      <div className="p-5 sm:p-6 max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setEditing(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><X size={18} className="text-gray-500" /></button>
            <h1 className="text-xl font-black text-gray-800">{e.id.startsWith('new') ? 'دسته‌بندی جدید' : `ویرایش: ${e.name}`}</h1>
          </div>
          <button onClick={saveCategory} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-3 px-6 rounded-2xl shadow-xl shadow-teal-600/20 flex items-center gap-2"><Save size={18} /> ذخیره</button>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl shadow-teal-900/5 space-y-6">
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">📂 اطلاعات اصلی</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">نام دسته‌بندی</label>
              <input value={e.name} onChange={ev => upd('name', ev.target.value)} placeholder="مثال: موبایل" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">اسلاگ <span className="text-xs text-gray-400">(لاتین بنویسید)</span></label>
              <input value={e.slug} onChange={ev => upd('slug', cleanSlug(ev.target.value))} placeholder="mobile" dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">آیکون (Emoji)</label>
              <input value={e.icon} onChange={ev => upd('icon', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">تصویر دسته‌بندی</label>
              <input value={e.image} onChange={ev => upd('image', ev.target.value)} placeholder="https://..." dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
          </div>
          <ClassicEditor label="توضیحات دسته‌بندی" value={e.description} onChange={v => upd('description', v)} minHeight={200} placeholder="توضیحات کامل دسته‌بندی برای سئو..." />

          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3 pt-4">🔍 تنظیمات سئو</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">🎯 کلمه کلیدی اصلی</label>
              <input value={e.focusKeyword} onChange={ev => upd('focusKeyword', ev.target.value)} placeholder="خرید موبایل" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Canonical URL <span className="text-xs text-gray-400">(خودکار)</span></label>
              <input value={canonical} disabled dir="ltr" className="w-full bg-gray-100 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm opacity-60" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان سئو <span className="text-xs text-gray-400">(Meta Title — ۷۰ کاراکتر)</span></label>
            <input value={e.metaTitle} onChange={ev => upd('metaTitle', ev.target.value)} maxLength={70} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات متا <span className="text-xs text-gray-400">(۱۶۰ کاراکتر)</span></label>
            <textarea value={e.metaDescription} onChange={ev => upd('metaDescription', ev.target.value)} maxLength={160} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all resize-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">کلمات کلیدی <span className="text-xs text-gray-400">(با کاما)</span></label>
            <input value={e.metaKeywords} onChange={ev => upd('metaKeywords', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
          </div>

          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3 pt-4">🌐 اشتراک‌گذاری اجتماعی</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">OG Title</label><input value={e.ogTitle} onChange={ev => upd('ogTitle', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">OG Description</label><input value={e.ogDescription} onChange={ev => upd('ogDescription', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
          </div>

          {/* Google Preview */}
          <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-bold text-gray-700 mb-3">🔍 پیش‌نمایش گوگل</label>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 max-w-2xl shadow-sm" dir="ltr">
              <p className="text-[13px] text-green-700 truncate">{canonical || `${DOMAIN}/category/...`}</p>
              <p className="text-xl text-[#1a0dab] font-medium mt-1 truncate">{e.metaTitle || e.name || 'عنوان دسته‌بندی'}</p>
              <p className="text-sm text-[#4d5156] mt-1 line-clamp-2">{e.metaDescription || 'توضیحات متا...'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">مدیریت دسته‌بندی‌ها</h2><p className="text-sm text-gray-400 mt-0.5">{cats.length} دسته‌بندی</p></div>
        <button onClick={openNew} className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 w-fit"><Plus size={16} /> دسته‌بندی جدید</button>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(cat => (
          <div key={cat.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 group hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center text-2xl">{cat.icon}</div>
                <div>
                  <h3 className="font-black text-gray-800">{cat.name}</h3>
                  <p className="text-xs text-gray-400 mt-0.5" dir="ltr">/{cat.slug}</p>
                </div>
              </div>
              <span className="text-xs bg-gray-100 text-gray-500 font-bold px-2 py-1 rounded-lg">{cat.productCount} محصول</span>
            </div>
            {cat.metaTitle && <p className="text-xs text-teal-600 bg-teal-50 px-2 py-1 rounded-lg mb-3 truncate">🔍 {cat.metaTitle}</p>}
            {!cat.metaTitle && <p className="text-xs text-red-400 bg-red-50 px-2 py-1 rounded-lg mb-3">⚠️ سئو تنظیم نشده</p>}
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setEditing(cat)} className="flex-1 flex items-center justify-center gap-1 bg-teal-50 hover:bg-teal-100 text-teal-700 py-2 rounded-xl text-xs font-bold transition-colors"><Edit2 size={13} /> ویرایش</button>
              <button onClick={() => deleteCategory(cat.id)} className="w-9 h-9 bg-red-50 hover:bg-red-100 rounded-xl flex items-center justify-center transition-colors"><Trash2 size={14} className="text-red-500" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
