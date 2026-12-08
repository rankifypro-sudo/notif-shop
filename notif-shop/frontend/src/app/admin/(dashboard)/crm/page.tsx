"use client";

import { useState, useEffect } from 'react';
import {
  Plus, Edit2, Trash2, Save, X, Search, User, Mail, Phone,
  Tag, MessageSquare, ShoppingCart, Calendar, Star, Eye,
  TrendingUp, ArrowRight
} from 'lucide-react';

import { api, mapApiCustomer, type UICustomer } from '@/lib/api';

type Customer = UICustomer;

const initialCustomers: UICustomer[] = [
  { id: 1, name: 'علی محمدی', email: 'ali@gmail.com', phone: '09123456789', tags: ['VIP','وفادار'], status: 'active', totalOrders: 12, totalSpent: 185000000, lastOrder: '۱۴۰۴/۰۶/۱۵', joinDate: '۱۴۰۳/۰۱/۱۵', source: 'اینستاگرام', score: 95, notes: [{ date: '۱۴۰۴/۰۶/۱۵', text: 'مشتری VIP — ارسال هدیه در سفارش بعدی', author: 'ادمین' }], address: 'تهران، ولیعصر', city: 'تهران' },
  { id: 2, name: 'سارا کریمی', email: 'sara@yahoo.com', phone: '09351234567', tags: ['جدید'], status: 'active', totalOrders: 3, totalSpent: 28500000, lastOrder: '۱۴۰۴/۰۶/۱۰', joinDate: '۱۴۰۴/۰۴/۲۰', source: 'گوگل', score: 60, notes: [], address: 'اصفهان', city: 'اصفهان' },
  { id: 3, name: 'رضا احمدی', email: 'reza@gmail.com', phone: '09119876543', tags: ['محلی','رشت'], status: 'active', totalOrders: 8, totalSpent: 45200000, lastOrder: '۱۴۰۴/۰۶/۱۴', joinDate: '۱۴۰۳/۰۸/۰۵', source: 'مراجعه حضوری', score: 78, notes: [{ date: '۱۴۰۴/۰۵/۲۰', text: 'علاقه‌مند به لوازم گیمینگ', author: 'پشتیبان' }], address: 'رشت، گلسار', city: 'رشت' },
  { id: 4, name: 'نیلوفر نصیری', email: 'nilufar@gmail.com', phone: '09194567890', tags: ['ناراضی'], status: 'inactive', totalOrders: 1, totalSpent: 691000, lastOrder: '۱۴۰۴/۰۳/۱۰', joinDate: '۱۴۰۴/۰۳/۱۰', source: 'تلگرام', score: 25, notes: [{ date: '۱۴۰۴/۰۳/۱۲', text: 'شکایت از تأخیر ارسال — پیگیری شد', author: 'پشتیبان' }], address: 'شیراز', city: 'شیراز' },
  { id: 5, name: 'مهدی رضایی', email: 'mehdi@hotmail.com', phone: '09021239876', tags: ['عمده‌فروش'], status: 'active', totalOrders: 25, totalSpent: 420000000, lastOrder: '۱۴۰۴/۰۶/۲۰', joinDate: '۱۴۰۲/۱۱/۰۱', source: 'معرفی دوستان', score: 98, notes: [{ date: '۱۴۰۴/۰۶/۲۰', text: 'خرید عمده ۵۰ قاب — تخفیف ۲۰٪ اعمال شد', author: 'ادمین' }], address: 'مشهد', city: 'مشهد' },
];

const tagColors: Record<string, string> = {
  'VIP': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'وفادار': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'جدید': 'bg-blue-100 text-blue-700 border-blue-200',
  'محلی': 'bg-purple-100 text-purple-700 border-purple-200',
  'رشت': 'bg-teal-100 text-teal-700 border-teal-200',
  'ناراضی': 'bg-red-100 text-red-700 border-red-200',
  'عمده‌فروش': 'bg-orange-100 text-orange-700 border-orange-200',
};

const fmt = (n: number) => new Intl.NumberFormat('fa-IR').format(n);
const scoreColor = (s: number) => s >= 70 ? 'text-emerald-500' : s >= 40 ? 'text-yellow-500' : 'text-red-500';
const scoreBg = (s: number) => s >= 70 ? 'bg-emerald-500' : s >= 40 ? 'bg-yellow-500' : 'bg-red-500';

export default function CRMPage() {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [selected, setSelected] = useState<Customer | null>(null);

  // بارگذاری مشتریان واقعی از API (بدون یادداشت — یادداشت‌ها هنگام بازشدن پروفایل لود می‌شوند)
  useEffect(() => {
    api.getCustomers()
      .then(list => setCustomers(list.map(c => ({ ...mapApiCustomer(c), notes: [] }))))
      .catch(() => {});
  }, []);

  // باز‌ شدن پروفایل مشتری → یادداشت‌های واقعی را از سرور بگیر
  const openProfile = (c: Customer) => {
    setSelected(c);
    if (c.id < 1_000_000_000) {
      api.getCustomerNotes(c.id)
        .then(notes => {
          const mapped = notes.map(n => ({
            date: n.created_at ? new Date(n.created_at).toLocaleDateString('fa-IR') : '—',
            text: n.text,
            author: n.author,
          }));
          setCustomers(prev => prev.map(x => x.id === c.id ? { ...x, notes: mapped } : x));
          setSelected(prev => (prev && prev.id === c.id ? { ...prev, notes: mapped } : prev));
        })
        .catch(() => {});
    }
  };
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [newNote, setNewNote] = useState('');

  const allTags = [...new Set(customers.flatMap(c => c.tags))];
  const filtered = customers.filter(c =>
    (!tagFilter || c.tags.includes(tagFilter)) &&
    (c.name.includes(search) || c.email.includes(search) || c.phone.includes(search))
  );

  const addNote = () => {
    if (!selected || !newNote.trim()) return;
    const today = new Date().toLocaleDateString('fa-IR');
    const updated = { ...selected, notes: [...selected.notes, { date: today, text: newNote, author: 'ادمین' }] };
    setCustomers(customers.map(c => c.id === updated.id ? updated : c));
    setSelected(updated);
    setNewNote('');
    // ثبت روی سرور (در همان صفحه باقی می‌ماند حتی اگر ناموفق باشد)
    if (selected.id < 1_000_000_000) {
      api.addCustomerNote(selected.id, updated.notes[updated.notes.length - 1].text).catch(() => {});
    }
  };

  // ─── Customer Detail ───
  if (selected) {
    const c = selected;
    return (
      <div className="p-5 sm:p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setSelected(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><ArrowRight size={18} className="text-gray-500" /></button>
          <div><h1 className="text-xl font-black text-gray-800">پروفایل مشتری: {c.name}</h1><p className="text-xs text-gray-400">{c.email}</p></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center"><ShoppingCart size={18} className="mx-auto text-teal-500 mb-2" /><p className="text-2xl font-black text-gray-800">{c.totalOrders}</p><p className="text-xs text-gray-400">سفارش</p></div>
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center"><TrendingUp size={18} className="mx-auto text-blue-500 mb-2" /><p className="text-lg font-black text-gray-800">{fmt(c.totalSpent)}</p><p className="text-xs text-gray-400">مجموع خرید (ت)</p></div>
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center"><Star size={18} className="mx-auto text-yellow-500 mb-2" /><p className={`text-2xl font-black ${scoreColor(c.score)}`}>{c.score}</p><p className="text-xs text-gray-400">امتیاز وفاداری</p></div>
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center"><Calendar size={18} className="mx-auto text-purple-500 mb-2" /><p className="text-sm font-black text-gray-800">{c.lastOrder}</p><p className="text-xs text-gray-400">آخرین خرید</p></div>
            </div>

            {/* Notes / Activity Log */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 bg-gray-50/50"><h3 className="font-black text-gray-800 flex items-center gap-2"><MessageSquare size={16} className="text-blue-500" /> یادداشت‌ها و فعالیت‌ها</h3></div>
              <div className="p-5">
                <div className="space-y-4 mb-5">
                  {c.notes.length === 0 && <p className="text-sm text-gray-400 text-center py-4">بدون یادداشت</p>}
                  {c.notes.map((n, i) => (
                    <div key={i} className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-2"><span className="text-[10px] font-bold text-gray-400">{n.author} • {n.date}</span></div>
                      <p className="text-sm text-gray-700 leading-relaxed">{n.text}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newNote} onChange={e => setNewNote(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addNote(); }} placeholder="یادداشت جدید..." className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-teal-400 focus:outline-none" />
                  <button onClick={addNote} className="bg-teal-600 hover:bg-teal-700 text-white px-4 rounded-xl text-sm font-bold transition-colors">ثبت</button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3">📋 اطلاعات مشتری</h3>
              <div className="flex items-center gap-3"><Phone size={15} className="text-gray-400" /><p className="text-sm font-bold text-gray-700" dir="ltr">{c.phone}</p></div>
              <div className="flex items-center gap-3"><Mail size={15} className="text-gray-400" /><p className="text-sm text-gray-700" dir="ltr">{c.email}</p></div>
              <div className="flex items-center gap-3"><User size={15} className="text-gray-400" /><p className="text-sm text-gray-700">{c.city} — {c.address}</p></div>
              <div className="flex items-center gap-3"><Calendar size={15} className="text-gray-400" /><p className="text-sm text-gray-700">عضویت: {c.joinDate}</p></div>
              <div className="flex items-center gap-3"><Eye size={15} className="text-gray-400" /><p className="text-sm text-gray-700">منبع: {c.source}</p></div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3 mb-3">🏷️ برچسب‌ها</h3>
              <div className="flex flex-wrap gap-2">
                {c.tags.map(t => <span key={t} className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${tagColors[t] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>{t}</span>)}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center">
              <h3 className="font-black text-gray-700 text-sm mb-3">امتیاز وفاداری</h3>
              <div className={`text-5xl font-black ${scoreColor(c.score)}`}>{c.score}</div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-3"><div className={`h-full rounded-full ${scoreBg(c.score)}`} style={{ width: `${c.score}%` }} /></div>
              <p className="text-xs text-gray-400 mt-2">{c.score >= 70 ? '⭐ مشتری وفادار' : c.score >= 40 ? 'مشتری عادی' : '⚠️ نیاز به توجه'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── List ───
  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">مدیریت ارتباط با مشتریان (CRM)</h2><p className="text-sm text-gray-400 mt-0.5">{customers.length} مشتری</p></div>
      </div>

      {/* Tag filters */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setTagFilter('')} className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all ${!tagFilter ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-500 border-gray-100'}`}>همه</button>
        {allTags.map(t => (
          <button key={t} onClick={() => setTagFilter(tagFilter === t ? '' : t)} className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all ${tagFilter === t ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-500 border-gray-100'}`}>{t}</button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="relative max-w-md"><Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو نام، ایمیل یا موبایل..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400" /></div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-right text-xs text-gray-400 font-bold px-5 py-4">مشتری</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden md:table-cell">برچسب</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden sm:table-cell">سفارشات</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden lg:table-cell">مجموع خرید</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden lg:table-cell">امتیاز</th>
              <th className="text-center text-xs text-gray-400 font-bold px-5 py-4">عملیات</th>
            </tr></thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors group cursor-pointer" onClick={() => openProfile(c)}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0">{c.name[0]}</div>
                      <div><p className="text-sm font-bold text-gray-800">{c.name}</p><p className="text-[11px] text-gray-500" dir="ltr">{c.phone}</p></div>
                    </div>
                  </td>
                  <td className="px-3 py-4 hidden md:table-cell"><div className="flex gap-1 flex-wrap">{c.tags.map(t => <span key={t} className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${tagColors[t] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>{t}</span>)}</div></td>
                  <td className="px-3 py-4 hidden sm:table-cell"><span className="text-sm font-bold text-gray-700">{c.totalOrders}</span></td>
                  <td className="px-3 py-4 hidden lg:table-cell"><span className="text-sm font-bold text-teal-700">{fmt(c.totalSpent)}</span></td>
                  <td className="px-3 py-4 hidden lg:table-cell">
                    <div className="flex items-center gap-2"><div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${scoreBg(c.score)}`} style={{ width: `${c.score}%` }} /></div><span className={`text-xs font-black ${scoreColor(c.score)}`}>{c.score}</span></div>
                  </td>
                  <td className="px-5 py-4"><button className="text-xs font-bold text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-xl transition-colors">مشاهده</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
