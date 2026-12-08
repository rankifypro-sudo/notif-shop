"use client";

import { useState, useRef, useEffect } from 'react';
import {
  Plus, Trash2, Save, X, Eye, EyeOff, Upload,
  Megaphone, Zap, ArrowUpDown, Palette, Clock, ChevronDown,
  TicketPercent, Percent, CircleDollarSign, CheckCircle2, AlertCircle, Loader2,
} from 'lucide-react';

import { api, mapApiPromo, promoToPayload, uploadImage, type UIPromo, type AdminDiscountCode } from '@/lib/api';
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


// ─────────────────────────── کدهای تخفیف ───────────────────────────
const faDigits = (s: string | number) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

interface DiscountFormState {
  code: string;
  description: string;
  discount_type: 'percent' | 'amount';
  discount_value: number;
  min_total: number;
  max_uses: string;      // خالی = نامحدود
  expires_at: string;    // datetime-local یا خالی
  is_active: boolean;
}
const emptyForm: DiscountFormState = {
  code: '', description: '', discount_type: 'percent', discount_value: 10,
  min_total: 0, max_uses: '', expires_at: '', is_active: true,
};
const toLocalInput = (iso: string | null | undefined) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function DiscountCodesSection() {
  const [codes, setCodes] = useState<AdminDiscountCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<DiscountFormState>(emptyForm);

  const load = () => {
    setLoading(true);
    api.getDiscountCodes()
      .then((list) => { setCodes(list); setError(null); })
      .catch(() => setError('اتصال به سرور برقرار نشد؛ کدهای تخفیف بارگذاری نشدند.'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };
  const openEdit = (c: AdminDiscountCode) => {
    setEditingId(c.id);
    setForm({
      code: c.code,
      description: c.description ?? '',
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      min_total: c.min_total ?? 0,
      max_uses: c.max_uses == null ? '' : String(c.max_uses),
      expires_at: toLocalInput(c.expires_at),
      is_active: c.is_active,
    });
    setFormOpen(true);
  };

  const submit = async () => {
    const code = form.code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,50}$/.test(code)) { setError('کد باید ۳ تا ۵۰ کاراکتر انگلیسی/عدد (با _ و -) باشد'); return; }
    if (form.discount_value < 1) { setError('مقدار تخفیف باید حداقل ۱ باشد'); return; }
    if (form.discount_type === 'percent' && form.discount_value > 100) { setError('درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد'); return; }
    setBusy(true); setError(null);
    const payload = {
      code,
      description: form.description.trim(),
      discount_type: form.discount_type,
      discount_value: Math.floor(form.discount_value),
      min_total: Math.max(0, Math.floor(form.min_total || 0)),
      max_uses: form.max_uses.trim() === '' ? null : Math.max(1, Math.floor(Number(form.max_uses))),
      is_active: form.is_active,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
    };
    try {
      if (editingId) await api.updateDiscountCode(editingId, payload);
      else await api.createDiscountCode(payload);
      setFormOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره کد تخفیف ناموفق بود');
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (c: AdminDiscountCode) => {
    setCodes((prev) => prev.map((x) => (x.id === c.id ? { ...x, is_active: !x.is_active } : x)));
    try { await api.toggleDiscountCode(c.id); } catch { load(); }
  };
  const remove = async (c: AdminDiscountCode) => {
    if (typeof window !== 'undefined' && !window.confirm(`کد «${c.code}» حذف شود؟`)) return;
    setCodes((prev) => prev.filter((x) => x.id !== c.id));
    try { await api.deleteDiscountCode(c.id); } catch { load(); }
  };

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-l from-amber-50/60 to-transparent">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-amber-100 flex items-center justify-center"><TicketPercent size={20} className="text-amber-600" /></span>
          <div>
            <h2 className="text-base font-black text-gray-800">کدهای تخفیف</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">ساخت و مدیریت کد تخفیف برای سبد خرید مشتریان</p>
          </div>
        </div>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black px-4 py-2.5 rounded-xl transition-colors shadow-sm">
          <Plus size={14} /> کد جدید
        </button>
      </div>

      {error && (
        <p className="mx-5 sm:mx-6 mt-4 flex items-center gap-2 text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5"><AlertCircle size={14} className="shrink-0" />{error}</p>
      )}

      {/* فرم ساخت/ویرایش */}
      {formOpen && (
        <div className="mx-5 sm:mx-6 mt-4 rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/40 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-amber-800">{editingId ? 'ویرایش کد تخفیف' : 'کد تخفیف جدید'}</p>
            <button onClick={() => setFormOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-[11px] font-bold text-gray-600">کد (انگلیسی)
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} dir="ltr" placeholder="NOTAF1404" maxLength={50}
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-sm font-black tracking-[0.15em] text-center uppercase focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" />
            </label>
            <label className="text-[11px] font-bold text-gray-600">توضیح (داخل سایت نمایش داده نمی‌شود)
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="کمپین شب یلدا"
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" />
            </label>
            <label className="text-[11px] font-bold text-gray-600">نوع تخفیف
              <div className="mt-1 grid grid-cols-2 gap-1.5 bg-white border border-amber-200 rounded-xl p-1.5">
                <button type="button" onClick={() => setForm({ ...form, discount_type: 'percent' })}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-black transition-all ${form.discount_type === 'percent' ? 'bg-amber-500 text-white shadow' : 'text-amber-700 hover:bg-amber-50'}`}><Percent size={13} /> درصدی</button>
                <button type="button" onClick={() => setForm({ ...form, discount_type: 'amount' })}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-black transition-all ${form.discount_type === 'amount' ? 'bg-amber-500 text-white shadow' : 'text-amber-700 hover:bg-amber-50'}`}><CircleDollarSign size={13} /> مبلغی (تومان)</button>
              </div>
            </label>
            <label className="text-[11px] font-bold text-gray-600">{form.discount_type === 'percent' ? 'درصد تخفیف (۱ تا ۱۰۰)' : 'مبلغ تخفیف (تومان)'}
              <input type="number" min={1} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })}
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-sm font-black focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" dir="ltr" />
            </label>
            <label className="text-[11px] font-bold text-gray-600">حداقل مبلغ سبد (تومان — ۰ یعنی بدون حداقل)
              <input type="number" min={0} value={form.min_total} onChange={(e) => setForm({ ...form, min_total: Number(e.target.value) })}
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" dir="ltr" />
            </label>
            <label className="text-[11px] font-bold text-gray-600">سقف تعداد استفاده (خالی = نامحدود)
              <input type="number" min={1} value={form.max_uses} onChange={(e) => setForm({ ...form, max_uses: e.target.value })} placeholder="∞"
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" dir="ltr" />
            </label>
            <label className="text-[11px] font-bold text-gray-600">مهلت انقضا (اختیاری)
              <input type="datetime-local" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" dir="ltr" />
            </label>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div className={`w-10 h-5 rounded-full relative transition-colors ${form.is_active ? 'bg-emerald-500' : 'bg-gray-200'}`} onClick={() => setForm({ ...form, is_active: !form.is_active })}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.is_active ? 'right-0.5' : 'left-0.5'}`} />
                </div>
                <span className="text-[11px] font-black text-gray-700">{form.is_active ? 'فعال' : 'غیرفعال'}</span>
              </label>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button onClick={submit} disabled={busy} className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-black px-5 py-2.5 rounded-xl transition-colors">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {editingId ? 'ذخیره تغییرات' : 'ساخت کد'}
            </button>
            <button onClick={() => setFormOpen(false)} className="text-xs font-bold text-gray-500 hover:text-gray-700 px-4 py-2.5">انصراف</button>
          </div>
        </div>
      )}

      {/* لیست کدها */}
      <div className="p-4 sm:p-5">
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="animate-spin text-amber-500" size={26} /></div>
        ) : codes.length === 0 ? (
          <p className="text-center text-xs text-gray-400 py-8">هنوز کدی نساخته‌اید. «کد جدید» را بزنید.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {codes.map((c) => {
              const expired = c.expires_at ? new Date(c.expires_at).getTime() < Date.now() : false;
              const usedUp = c.max_uses != null && c.used_count >= c.max_uses;
              const usable = c.is_active && !expired && !usedUp;
              return (
                <div key={c.id} className={`relative rounded-2xl border p-4 transition-all ${usable ? 'border-emerald-200 bg-emerald-50/30' : 'border-gray-100 bg-gray-50/40 opacity-75'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-black text-sm text-teal-900 tracking-[0.18em] flex items-center gap-2" dir="ltr">
                        {c.code}
                        {usable
                          ? <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                          : <AlertCircle size={13} className="text-gray-400 shrink-0" />}
                      </p>
                      {c.description && <p className="text-[10px] text-gray-500 mt-0.5 truncate">{c.description}</p>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button onClick={() => toggle(c)} title={c.is_active ? 'غیرفعال کن' : 'فعال کن'}
                        className={`text-[9px] font-black px-2.5 py-1.5 rounded-lg border transition-colors ${c.is_active ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'}`}>
                        {c.is_active ? 'فعال' : 'غیرفعال'}
                      </button>
                      <button onClick={() => openEdit(c)} className="text-[10px] font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg px-2.5 py-1.5 transition-colors">ویرایش</button>
                      <button onClick={() => remove(c)} aria-label="حذف کد" className="p-1.5 text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[9px] font-bold">
                    <span className="bg-white border border-amber-200 text-amber-800 rounded-full px-2 py-0.5">
                      {c.discount_type === 'percent' ? `${faDigits(c.discount_value)}٪ تخفیف` : `${formatPrice(c.discount_value)} تومان تخفیف`}
                    </span>
                    {c.min_total > 0 && <span className="bg-white border border-gray-200 text-gray-600 rounded-full px-2 py-0.5">حداقل سبد {formatPrice(c.min_total)}</span>}
                    <span className="bg-white border border-gray-200 text-gray-600 rounded-full px-2 py-0.5">استفاده: {faDigits(c.used_count)}{c.max_uses != null ? `/${faDigits(c.max_uses)}` : ' از ∞'}</span>
                    {c.expires_at && <span className={`rounded-full px-2 py-0.5 border ${expired ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-200 text-gray-600'}`}>انقضا: {new Date(c.expires_at).toLocaleDateString('fa-IR')}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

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

      <DiscountCodesSection />
    </div>
  );
}
