"use client";

import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Search, Tag } from 'lucide-react';

interface BlogTag { id: string; name: string; slug: string; metaTitle: string; metaDesc: string; focusKeyword: string; postCount: number; }

function cleanSlug(t: string) { return t.toLowerCase().replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''); }
const DOMAIN = 'https://notif-shop.ir';

const initialTags: BlogTag[] = [
  { id: '1', name: 'آیفون', slug: 'iphone', metaTitle: 'مقالات آیفون | نوتیف', metaDesc: 'جدیدترین مقالات درباره آیفون', focusKeyword: 'آیفون', postCount: 5 },
  { id: '2', name: 'سامسونگ', slug: 'samsung', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 3 },
  { id: '3', name: 'هندزفری', slug: 'headphone', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 4 },
  { id: '4', name: 'پاوربانک', slug: 'powerbank', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 2 },
];

export default function BlogTagsPage() {
  const [tags, setTags] = useState(initialTags);
  const [editing, setEditing] = useState<BlogTag | null>(null);
  const [search, setSearch] = useState('');

  const filtered = tags.filter(t => t.name.includes(search) || t.slug.includes(search));
  const openNew = () => setEditing({ id: `new-${Date.now()}`, name: '', slug: '', metaTitle: '', metaDesc: '', focusKeyword: '', postCount: 0 });

  const save = () => {
    if (!editing) return;
    const exists = tags.find(t => t.id === editing.id);
    if (exists) setTags(tags.map(t => t.id === editing.id ? editing : t));
    else setTags([...tags, editing]);
    setEditing(null);
  };

  if (editing) {
    const e = editing;
    const upd = (k: keyof BlogTag, v: string) => setEditing({ ...e, [k]: v });
    const canonical = e.slug ? `${DOMAIN}/blog/tag/${e.slug}` : '';
    return (
      <div className="p-5 sm:p-6 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3"><button onClick={() => setEditing(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><X size={18} className="text-gray-500" /></button><h1 className="text-xl font-black text-gray-800">{e.id.startsWith('new') ? 'برچسب جدید' : `ویرایش: ${e.name}`}</h1></div>
          <button onClick={save} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2"><Save size={16} /> ذخیره</button>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام برچسب</label><input value={e.name} onChange={ev => upd('name', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">اسلاگ <span className="text-xs text-gray-400">(لاتین)</span></label><input value={e.slug} onChange={ev => upd('slug', cleanSlug(ev.target.value))} dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          </div>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3 pt-2">🔍 تنظیمات سئو</h3>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">🎯 کلمه کلیدی اصلی</label><input value={e.focusKeyword} onChange={ev => upd('focusKeyword', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Canonical URL</label><input value={canonical} disabled dir="ltr" className="w-full bg-gray-100 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm opacity-60" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان سئو</label><input value={e.metaTitle} onChange={ev => upd('metaTitle', ev.target.value)} maxLength={70} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات متا</label><textarea value={e.metaDesc} onChange={ev => upd('metaDesc', ev.target.value)} maxLength={160} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
          <div className="pt-4 border-t border-gray-100"><label className="block text-sm font-bold text-gray-700 mb-3">🔍 پیش‌نمایش گوگل</label><div className="bg-white border border-gray-200 rounded-2xl p-5 max-w-2xl shadow-sm" dir="ltr"><p className="text-[13px] text-green-700 truncate">{canonical}</p><p className="text-xl text-[#1a0dab] font-medium mt-1 truncate">{e.metaTitle || e.name}</p><p className="text-sm text-[#4d5156] mt-1 line-clamp-2">{e.metaDesc || 'توضیحات...'}</p></div></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">برچسب نوشته‌ها</h2><p className="text-sm text-gray-400 mt-0.5">{tags.length} برچسب</p></div>
        <button onClick={openNew} className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 w-fit"><Plus size={16} /> برچسب جدید</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100"><div className="relative max-w-sm"><Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400" /></div></div>
        <table className="w-full"><thead><tr className="bg-gray-50/80"><th className="text-right text-xs text-gray-400 font-bold px-5 py-3">برچسب</th><th className="text-right text-xs text-gray-400 font-bold px-3 py-3">اسلاگ</th><th className="text-right text-xs text-gray-400 font-bold px-3 py-3 hidden sm:table-cell">نوشته‌ها</th><th className="text-right text-xs text-gray-400 font-bold px-3 py-3 hidden md:table-cell">سئو</th><th className="text-center text-xs text-gray-400 font-bold px-5 py-3">عملیات</th></tr></thead>
          <tbody>{filtered.map(tag => (
            <tr key={tag.id} className="border-t border-gray-50 hover:bg-gray-50/50 group">
              <td className="px-5 py-3"><div className="flex items-center gap-2"><Tag size={14} className="text-teal-500" /><span className="text-sm font-bold text-gray-800">{tag.name}</span></div></td>
              <td className="px-3 py-3"><span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded" dir="ltr">{tag.slug}</span></td>
              <td className="px-3 py-3 hidden sm:table-cell"><span className="text-sm font-bold text-gray-700">{tag.postCount}</span></td>
              <td className="px-3 py-3 hidden md:table-cell">{tag.metaTitle ? <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">✓</span> : <span className="text-[10px] text-red-400 bg-red-50 px-2 py-0.5 rounded-full font-bold">✗</span>}</td>
              <td className="px-5 py-3"><div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => setEditing(tag)} className="w-8 h-8 bg-teal-50 hover:bg-teal-100 rounded-lg flex items-center justify-center"><Edit2 size={13} className="text-teal-600" /></button><button onClick={() => setTags(tags.filter(t => t.id !== tag.id))} className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center"><Trash2 size={13} className="text-red-500" /></button></div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
