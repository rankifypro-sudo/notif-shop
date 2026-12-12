"use client";

import { useState, useRef, useEffect } from 'react';
import {
  Plus, Trash2, Save, X, Eye, EyeOff, Upload,
  Megaphone, Zap, ArrowUpDown, Palette, Clock, ChevronDown,
} from 'lucide-react';

import { api, mapApiPromo, promoToPayload, uploadImage, type UIPromo } from '@/lib/api';
import { formatPrice } from '@/data';

const effectOptions = [
  { value: '-translate-x-32', label: 'ورود از چپ ←' },
  { value: 'translate-x-32', label: 'ورود از راست →' },
  { value: 'translate-y-20', label: 'ورود از پایین ↑' },
  { value: '-translate-y-20', label: 'ورود از بالا ↓' },
  { value: 'scale-50 opacity-0', label: 'زوم از مرکز ⊕' },
  { value: 'rotate-12 scale-75', label: 'چرخش + زوم ↻' },
];

const gradientOptions = [
  { value: 'from-teal-900 via-teal-800 to-teal-900', label: 'سبز کله‌غازی', preview: 'bg-teal-700' },
  { value: 'from-gray-900 via-gray-800 to-gray-900', label: 'مشکی', preview: 'bg-gray-800' },
  { value: 'from-indigo-900 via-purple-900 to-indigo-900', label: 'بنفش', preview: 'bg-purple-800' },
  { value: 'from-rose-900 via-red-900 to-rose-900', label: 'قرمز', preview: 'bg-red-800' },
  { value: 'from-amber-900 via-orange-900 to-amber-900', label: 'نارنجی', preview: 'bg-orange-800' },
  { value: 'from-cyan-900 via-teal-900 to-cyan-900', label: 'آبی فیروزه‌ای', preview: 'bg-cyan-800' },
];

const titleColorOptions = [
  { value: 'from-yellow-300 via-orange-300 to-yellow-200', label: 'طلایی', preview: 'bg-yellow-400' },
  { value: 'from-cyan-300 via-blue-300 to-cyan-200', label: 'آبی', preview: 'bg-cyan-400' },
  { value: 'from-purple-300 via-pink-300 to-purple-200', label: 'بنفش-صورتی', preview: 'bg-purple-400' },
  { value: 'from-emerald-300 via-green-300 to-emerald-200', label: 'سبز', preview: 'bg-emerald-400' },
  { value: 'from-white via-gray-200 to-white', label: 'سفید', preview: 'bg-white' },
  { value: 'from-red-300 via-rose-300 to-red-200', label: 'قرمز', preview: 'bg-red-400' },
];

const initialPromos: UIPromo[] = [
  { id: 1, title: 'جشنواره فروش ویژه نوتیف', subtitle: 'تا ۵۰٪ تخفیف روی تمامی لوازم جانبی', tag: 'MEGA SALE', cta: 'مشاهده تخفیف‌ها', ctaLink: '/products', image: '', imageAlt: '', isActive: true, sortOrder: 0, bgGradient: 'from-teal-900 via-teal-800 to-teal-900', titleColor: 'from-yellow-300 via-orange-300 to-yellow-200', enterEffect: '-translate-x-32', showTimer: true, timerHours: 7, duration: 5 },
  { id: 2, title: 'ارسال رایگان به سراسر کشور', subtitle: 'برای سبدهای بالای ۲ میلیون تومان', tag: 'FREE DELIVERY', cta: 'شرایط ارسال', ctaLink: '/shipping', image: '', imageAlt: '', isActive: true, sortOrder: 1, bgGradient: 'from-teal-900 via-teal-800 to-teal-900', titleColor: 'from-cyan-300 via-blue-300 to-cyan-200', enterEffect: 'translate-x-32', showTimer: false, timerHours: 0, duration: 5 },
  { id: 3, title: 'هفته گیمینگ نوتیف', subtitle: 'تا ۳۰٪ تخفیف لوازم گیمینگ', tag: 'GAMING WEEK', cta: 'لوازم گیمینگ', ctaLink: '/gaming', image: '', imageAlt: '', isActive: true, sortOrder: 2, bgGradient: 'from-indigo-900 via-purple-900 to-indigo-900', titleColor: 'from-purple-300 via-pink-300 to-purple-200', enterEffect: 'translate-y-20', showTimer: false, timerHours: 0, duration: 5 },
];


export default function PromosPage() {
  const [promos, setPromos] = useState<UIPromo[]>(initialPromos);

  // بارگذاری پروموهای واقعی از API — در نبود API، دمو باقی می‌ماند
  useEffect(() => {
    api.getPromos()
      .then(list => setPromos(list.map(mapApiPromo)))
      .catch(() => {});
  }, []);
  const [editing, setEditing] = useState<UIPromo | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

const isLocalId = (id: number) => id > 1_000_000_000;
  const openNew = () => setEditing({
    id: Date.now(), title: '', subtitle: '', tag: '', cta: '', ctaLink: '', image: '', imageAlt: '',
    isActive: true, sortOrder: promos.length, bgGradient: 'from-teal-900 via-teal-800 to-teal-900',
    titleColor: 'from-yellow-300 via-orange-300 to-yellow-200', enterEffect: '-translate-x-32',
    showTimer: false, timerHours: 0, duration: 5,
  });

  const save = async () => {
    if (!editing) return;
    const isNew = editing.id > 1_000_000_000;
    try {
      if (isNew) {
        const created = await api.createPromo(promoToPayload(editing));
        setPromos(prev => [...prev.filter(p => p.id !== editing.id), mapApiPromo(created)]);
      } else {
        const updated = await api.updatePromo(editing.id, promoToPayload(editing));
        setPromos(prev => prev.map(p => p.id === editing.id ? mapApiPromo(updated) : p));
      }
    } catch {
      // API در دسترس نیست — ذخیره محلی
      const exists = promos.find(p => p.id === editing.id);
      if (exists) setPromos(promos.map(p => p.id === editing.id ? editing : p));
      else setPromos([...promos, editing]);
    }
    setEditing(null);
  };

  const upd = (k: keyof UIPromo, v: any) => setEditing(prev => prev ? { ...prev, [k]: v } : null);

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      upd('image', await uploadImage(file, 'banners')); // فعلاً endpoint مجزای آپلود پرومو وجود ندارد
    } catch {
      upd('image', URL.createObjectURL(file));
    }
  };

  // ─── Edit Form ───
  if (editing) {
    const e = editing;
    return (
      <div className="p-5 sm:p-6 max-w-5xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setEditing(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><X size={18} className="text-gray-500" /></button>
            <h1 className="text-xl font-black text-gray-800">{e.id > 1000000 ? 'پرومو جدید' : 'ویرایش پرومو'}</h1>
          </div>
          <button onClick={save} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2"><Save size={16} /> ذخیره</button>
        </div>

        {/* Live Preview */}
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <div className={`relative bg-gradient-to-r ${e.bgGradient} py-5 px-6`}>
            <div className="flex items-center justify-center gap-6 text-white">
              <div className="text-center">
                <h3 className="font-black text-lg"><span className={`text-transparent bg-clip-text bg-gradient-to-r ${e.titleColor}`}>{e.title || 'عنوان پرومو'}</span></h3>
                <p className="text-white/80 text-xs mt-1">{e.subtitle || 'زیرعنوان...'}</p>
              </div>
              {e.cta && <button className="bg-yellow-400 text-teal-900 font-black text-xs px-4 py-2 rounded-xl">{e.cta}</button>}
            </div>
            <span className="absolute top-2 left-2 text-[8px] text-white/30 font-bold border border-white/10 px-2 py-0.5 rounded">پیش‌نمایش زنده</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
          {/* Content */}
          <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3">📝 محتوا</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان اصلی</label><input value={e.title} onChange={ev => upd('title', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">زیرعنوان</label><input value={e.subtitle} onChange={ev => upd('subtitle', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">تگ لاتین <span className="text-xs text-gray-400">(مثل MEGA SALE)</span></label><input value={e.tag} onChange={ev => upd('tag', ev.target.value)} dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">متن دکمه</label><input value={e.cta} onChange={ev => upd('cta', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">لینک دکمه</label><input value={e.ctaLink} onChange={ev => upd('ctaLink', ev.target.value)} dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          </div>

          {/* Image */}
          <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3 pt-2">🖼️ تصویر (اختیاری)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-200 hover:border-teal-300 rounded-2xl h-32 flex items-center justify-center cursor-pointer group transition-all overflow-hidden">
              {e.image ? <img src={e.image} alt={e.imageAlt} className="w-full h-full object-cover" /> : <div className="text-center text-gray-400 group-hover:text-teal-500"><Upload size={24} className="mx-auto mb-1" /><p className="text-xs font-bold">آپلود تصویر</p></div>}
            </div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Alt Text تصویر</label><input value={e.imageAlt} onChange={ev => upd('imageAlt', ev.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none" /></div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />

          {/* Style */}
          <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3 pt-2 flex items-center gap-2"><Palette size={16} className="text-purple-500" /> استایل و افکت</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">رنگ پس‌زمینه</label>
              <div className="flex flex-wrap gap-2">
                {gradientOptions.map(g => (
                  <button key={g.value} onClick={() => upd('bgGradient', g.value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-bold transition-all ${e.bgGradient === g.value ? 'border-teal-500 ring-2 ring-teal-200' : 'border-gray-100 hover:border-gray-200'}`}>
                    <span className={`w-4 h-4 rounded-full ${g.preview}`} /> {g.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">رنگ عنوان</label>
              <div className="flex flex-wrap gap-2">
                {titleColorOptions.map(c => (
                  <button key={c.value} onClick={() => upd('titleColor', c.value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-bold transition-all ${e.titleColor === c.value ? 'border-teal-500 ring-2 ring-teal-200' : 'border-gray-100 hover:border-gray-200'}`}>
                    <span className={`w-4 h-4 rounded-full ${c.preview}`} /> {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> افکت ورود</label>
              <div className="flex flex-wrap gap-2">
                {effectOptions.map(ef => (
                  <button key={ef.value} onClick={() => upd('enterEffect', ef.value)}
                    className={`px-4 py-2.5 rounded-xl border-2 text-xs font-bold transition-all ${e.enterEffect === ef.value ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200'}`}>
                    {ef.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5"><Clock size={14} className="text-gray-400" /> مدت نمایش (ثانیه)</label>
                <input type="number" value={e.duration} onChange={ev => upd('duration', Number(ev.target.value))} min={2} max={30} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none" />
              </div>
              <div className="flex items-end gap-3">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div className={`w-10 h-5 rounded-full relative transition-colors ${e.showTimer ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => upd('showTimer', !e.showTimer)}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${e.showTimer ? 'right-0.5' : 'left-0.5'}`} />
                  </div>
                  <span className="text-sm font-bold text-gray-700">تایمر شمارش معکوس</span>
                </label>
              </div>
              {e.showTimer && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">ساعت تایمر</label>
                  <input type="number" value={e.timerHours} onChange={ev => upd('timerHours', Number(ev.target.value))} min={1} max={72} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none" />
                </div>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div className={`w-10 h-5 rounded-full relative transition-colors ${e.isActive ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => upd('isActive', !e.isActive)}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${e.isActive ? 'right-0.5' : 'left-0.5'}`} />
              </div>
              <span className="text-sm font-bold text-gray-700">{e.isActive ? '✅ فعال' : '⛔ غیرفعال'}</span>
            </label>
            <div className="flex items-center gap-2">
              <ArrowUpDown size={14} className="text-gray-400" />
              <span className="text-sm font-bold text-gray-700">اولویت:</span>
              <input type="number" value={e.sortOrder} onChange={ev => upd('sortOrder', Number(ev.target.value))} min={0} className="w-16 bg-gray-50/50 border-2 border-gray-100 rounded-xl py-1.5 px-3 text-sm font-bold focus:border-teal-400 focus:outline-none" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── List ───
  return (
    <div className="p-5 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-black text-gray-800">مدیریت پروموشن</h2><p className="text-sm text-gray-400 mt-0.5">نوار تبلیغاتی بالای سایت</p></div>
        <button onClick={openNew} className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20"><Plus size={16} /> پرومو جدید</button>
      </div>

      <div className="space-y-4">
        {promos.map(promo => (
          <div key={promo.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group hover:shadow-lg transition-all">
            <div className={`bg-gradient-to-r ${promo.bgGradient} py-4 px-5 flex items-center justify-between`}>
              <div className="flex items-center gap-4 text-white">
                <Megaphone size={20} className="shrink-0" />
                <div>
                  <h3 className="font-black text-sm"><span className={`text-transparent bg-clip-text bg-gradient-to-r ${promo.titleColor}`}>{promo.title}</span></h3>
                  <p className="text-white/60 text-xs mt-0.5">{promo.subtitle}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setPromos(promos.map(p => p.id === promo.id ? { ...p, isActive: !p.isActive } : p));
                  if (!isLocalId(promo.id)) api.togglePromo(promo.id).catch(() => {});
                }}
                title="تغییر وضعیت"
                className={`text-[10px] font-black px-2.5 py-1 rounded-full transition-colors ${promo.isActive ? 'bg-emerald-400/30 text-emerald-200 hover:bg-emerald-400/50' : 'bg-gray-500/30 text-gray-300 hover:bg-gray-500/50'}`}>
                {promo.isActive ? '✦ فعال' : '⛔ غیرفعال'}
              </button>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="bg-gray-100 px-2 py-0.5 rounded font-bold">{promo.tag}</span>
                <span>افکت: {effectOptions.find(e => e.value === promo.enterEffect)?.label}</span>
                {promo.showTimer && <span className="text-yellow-600 font-bold">⏰ تایمر {promo.timerHours} ساعت</span>}
                <span>{promo.duration} ثانیه</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setEditing(promo)} className="text-xs font-bold text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-xl transition-colors">ویرایش</button>
                <button onClick={() => { setPromos(promos.filter(p => p.id !== promo.id)); if (!isLocalId(promo.id)) api.deletePromo(promo.id).catch(() => {}); }} className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-xl flex items-center justify-center transition-colors"><Trash2 size={14} className="text-red-500" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
