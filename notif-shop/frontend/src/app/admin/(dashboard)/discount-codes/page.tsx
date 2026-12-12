"use client";

import { useState, useEffect } from 'react';
import {
  Plus, Trash2, Save, X, TicketPercent, Percent, CircleDollarSign,
  CheckCircle2, AlertCircle, Loader2,
} from 'lucide-react';

import { api, type AdminDiscountCode } from '@/lib/api';
import { formatPrice } from '@/data';
import { toFaDigits } from '@/lib/jalali';
import ShamsiDatePicker from '@/components/ShamsiDatePicker';

interface DiscountFormState {
  code: string;
  description: string;
  discount_type: 'percent' | 'amount';
  discount_value: number;
  min_total: number;
  max_uses: string;      // خالی = نامحدود
  expires_at: string;    // ISO یا خالی
  starts_at: string;     // ISO یا خالی
  customer_id: string;   // '' = عمومی، در غیر این صورت شناسهٔ مشتری CRM
  is_active: boolean;
}
const emptyForm: DiscountFormState = {
  code: '', description: '', discount_type: 'percent', discount_value: 10,
  min_total: 0, max_uses: '', expires_at: '', starts_at: '', customer_id: '', is_active: true,
};

function DiscountCodesPage() {
  const [codes, setCodes] = useState<AdminDiscountCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<DiscountFormState>(emptyForm);
  const [customers, setCustomers] = useState<{ id: number; name: string; phone: string | null }[]>([]);

  const load = () => {
    setLoading(true);
    api.getDiscountCodes()
      .then((list) => { setCodes(list); setError(null); })
      .catch(() => setError('اتصال به سرور برقرار نشد؛ کدهای تخفیف بارگذاری نشدند.'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  useEffect(() => {
    api.getCustomers()
      .then((list) => setCustomers(list.map((c) => ({ id: c.id, name: c.name, phone: c.phone ?? null }))))
      .catch(() => setCustomers([]));
  }, []);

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
      expires_at: c.expires_at ?? '',
      starts_at: c.starts_at ?? '',
      customer_id: c.customer_id == null ? '' : String(c.customer_id),
      is_active: c.is_active,
    });
    setFormOpen(true);
  };

  const submit = async () => {
    const code = form.code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,50}$/.test(code)) { setError('کد باید ۳ تا ۵۰ کاراکتر انگلیسی/عدد (با _ و -) باشد'); return; }
    if (form.discount_value < 1) { setError('مقدار تخفیف باید حداقل ۱ باشد'); return; }
    if (form.discount_type === 'percent' && form.discount_value > 100) { setError('درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد'); return; }
    if (form.starts_at && form.expires_at && new Date(form.starts_at).getTime() >= new Date(form.expires_at).getTime()) {
      setError('«شروع اعتبار» باید قبل از «پایان اعتبار» باشد'); return;
    }
    setBusy(true); setError(null);
    const toIso = (v: string) => {
      if (!v.trim()) return null;
      // مقدار تقویم ISO مثل 2025-12-06 یا 2025-12-06T23:59 است؛ فقط آفست اضافه کن (نه تغییر زمان)
      return v.length === 10 ? new Date(`${v}T00:00:00`).toISOString() : new Date(`${v}:00`).toISOString();
    };
    const payload = {
      code,
      description: form.description.trim(),
      discount_type: form.discount_type,
      discount_value: Math.floor(form.discount_value),
      min_total: Math.max(0, Math.floor(form.min_total || 0)),
      max_uses: form.max_uses.trim() === '' ? null : Math.max(1, Math.floor(Number(form.max_uses))),
      is_active: form.is_active,
      expires_at: toIso(form.expires_at),
      starts_at: toIso(form.starts_at),
      customer_id: form.customer_id === '' ? null : Number(form.customer_id),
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

  const now = Date.now();
  const stats = {
    total: codes.length,
    usable: codes.filter((c) => c.is_active && !(c.starts_at && new Date(c.starts_at).getTime() > now) && !(c.expires_at && new Date(c.expires_at).getTime() < now) && !(c.max_uses != null && c.used_count >= c.max_uses)).length,
    scoped: codes.filter((c) => c.customer_id != null).length,
    uses: codes.reduce((acc, c) => acc + (c.used_count || 0), 0),
  };

  return (
    <div className="space-y-6">
      {/* نوار آمار کدهای تخفیف */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'کل کدها', value: toFaDigits(stats.total), cls: 'from-amber-400 to-orange-500' },
          { label: 'قابل استفاده', value: toFaDigits(stats.usable), cls: 'from-emerald-400 to-teal-600' },
          { label: 'اختصاصی CRM', value: toFaDigits(stats.scoped), cls: 'from-violet-400 to-purple-600' },
          { label: 'مجموع استفاده‌ها', value: toFaDigits(stats.uses), cls: 'from-cyan-400 to-sky-600' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl bg-gradient-to-br ${s.cls} text-white p-4 shadow-sm`}>
            <p className="text-[11px] font-bold text-white/85">{s.label}</p>
            <p className="text-2xl font-black mt-1 tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-l from-amber-50/60 to-transparent">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-amber-100 flex items-center justify-center"><TicketPercent size={20} className="text-amber-600" /></span>
          <div>
            <h1 className="text-base font-black text-gray-800">کدهای تخفیف</h1>
            <p className="text-[11px] text-gray-400 mt-0.5">ساخت و مدیریت کد تخفیف برای سبد خرید مشتریان — عمومی یا اختصاصی مشتری CRM</p>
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
            <div className="text-[11px] font-bold text-gray-600">شروع اعتبار (اختیاری)
              <ShamsiDatePicker mode="datetime" value={form.starts_at} onChange={(v) => setForm({ ...form, starts_at: v })} placeholder="بدون محدودیت شروع" className="mt-1" />
            </div>
            <div className="text-[11px] font-bold text-gray-600">پایان اعتبار (اختیاری)
              <ShamsiDatePicker mode="datetime" value={form.expires_at} onChange={(v) => setForm({ ...form, expires_at: v })} placeholder="بدون محدودیت پایان" className="mt-1" />
            </div>
            <div className="text-[11px] font-bold text-gray-600 sm:col-span-2">صاحب کد
              <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                className="mt-1 w-full border border-amber-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
                <option value="">همهٔ مشتریان (کد عمومی)</option>
                {customers.map((cust) => (
                  <option key={cust.id} value={String(cust.id)}>اختصاصی: {cust.name}{cust.phone ? ` — ${cust.phone}` : ''}</option>
                ))}
              </select>
              <p className="text-[10px] font-normal text-gray-400 mt-1">کدهای اختصاصی فقط با شمارهٔ موبایل همان مشتری در سبد خرید پذیرفته می‌شوند.</p>
            </div>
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
              const now = Date.now();
              const notStarted = c.starts_at ? new Date(c.starts_at).getTime() > now : false;
              const expired = c.expires_at ? new Date(c.expires_at).getTime() < now : false;
              const usedUp = c.max_uses != null && c.used_count >= c.max_uses;
              const usable = c.is_active && !notStarted && !expired && !usedUp;
              const fmtShort = (iso: string) => new Date(iso).toLocaleDateString('fa-IR');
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
                      {c.discount_type === 'percent' ? `${toFaDigits(c.discount_value)}٪ تخفیف` : `${formatPrice(c.discount_value)} تومان تخفیف`}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 border ${c.customer_id ? 'bg-violet-50 border-violet-200 text-violet-700' : 'bg-white border-gray-200 text-gray-600'}`}>
                      {c.customer_id ? `اختصاصی: ${c.customer_name ?? 'مشتری'}` : 'عمومی'}
                    </span>
                    {c.min_total > 0 && <span className="bg-white border border-gray-200 text-gray-600 rounded-full px-2 py-0.5">حداقل سبد {formatPrice(c.min_total)}</span>}
                    <span className="bg-white border border-gray-200 text-gray-600 rounded-full px-2 py-0.5">استفاده: {toFaDigits(c.used_count)}{c.max_uses != null ? `/${toFaDigits(c.max_uses)}` : ' از ∞'}</span>
                    {c.starts_at && <span className={`rounded-full px-2 py-0.5 border ${notStarted ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-gray-200 text-gray-600'}`}>شروع: {fmtShort(c.starts_at)}</span>}
                    {c.expires_at && <span className={`rounded-full px-2 py-0.5 border ${expired ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-200 text-gray-600'}`}>انقضا: {fmtShort(c.expires_at)}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
    </div>
  );
}

export default function DiscountCodesAdminPage() {
  return (
    <div className="p-5 sm:p-6 space-y-2 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-800">مدیریت کدهای تخفیف</h2>
          <p className="text-sm text-gray-400 mt-0.5">کدهای تخفیف عمومی و اختصاصی مشتریان CRM با مهلت تقویم شمسی</p>
        </div>
      </div>
      <DiscountCodesPage />
    </div>
  );
}
