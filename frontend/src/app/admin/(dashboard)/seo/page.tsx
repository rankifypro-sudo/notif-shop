"use client";

import { useEffect, useMemo, useState } from 'react';
import {
  Search, Save, Loader2, ExternalLink, FileCode2, FileText, ListTree, Braces,
  Plus, Pencil, Trash2, CheckCircle2, XCircle, Wand2, Globe, ShoppingBag, FolderOpen, Newspaper, ChevronLeft,
} from 'lucide-react';
import { api, type TechnicalSeoSettings, type SeoSchemaEntry, type SeoSchemaLocation } from '@/lib/api';
import { DEFAULT_ROBOTS_TXT, DEFAULT_LLMS_TXT } from '@/lib/seoDefaults';

type Tab = 'robots' | 'llms' | 'schema' | 'sitemap';
const TABS: Array<{ id: Tab; label: string; icon: any }> = [
  { id: 'robots', label: 'رباتس (robots.txt)', icon: FileText },
  { id: 'llms', label: 'llms.txt (GEO)', icon: FileCode2 },
  { id: 'schema', label: 'اسکیماهای JSON-LD', icon: Braces },
  { id: 'sitemap', label: 'نقشهٔ سایت', icon: ListTree },
];

const LOCATION_META: Record<SeoSchemaLocation, { label: string; icon: any; hint: string }> = {
  website: { label: 'کل سایت (WebSite)', icon: Globe, hint: 'در همهٔ صفحات — مناسب Organization، WebSite، SearchAction' },
  product: { label: 'صفحهٔ محصول', icon: ShoppingBag, hint: 'کنار اسکیمای Product موجود — مناسب AggregateOffer، Brand' },
  category: { label: 'صفحهٔ دسته‌بندی', icon: FolderOpen, hint: 'کنار اسکیمای ItemList — مناسب CollectionPage' },
  blog: { label: 'لیست وبلاگ', icon: Newspaper, hint: 'صفحهٔ /blog — مناسب Blog و ItemList مقالات' },
  blog_post: { label: 'صفحهٔ مقاله', icon: FileText, hint: 'کنار BlogPosting موجود — مناسب FAQPage، HowTo' },
};

const EMPTY_SCHEMA_JSON = `{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "فروشگاه نوتیف",
  "url": "https://notif-shop.ir",
  "logo": "https://notif-shop.ir/images/logo.png"
}`;

const SCHEMA_EXAMPLES = [
  {
    title: 'FAQPage (سوالات متداول صفحه محصول)',
    json: `{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "ضمانت اصالت داره؟", "acceptedAnswer": { "@type": "Answer", "text": "بله، همهٔ کالاها با ضمانت اصالت ارائه می‌شوند." } }
  ]
}`,
  },
  {
    title: 'SearchAction (جستجوی سایت در گوگل)',
    json: `{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "url": "https://notif-shop.ir",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://notif-shop.ir/products?search={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}`,
  },
];

const inputCls = 'w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-400 focus:bg-white transition-colors';
const monoCls = 'w-full bg-gray-950 text-emerald-300 font-mono text-[11px] leading-6 rounded-2xl p-4 outline-none border border-gray-800 focus:border-teal-500 resize-y min-h-[220px] placeholder:text-gray-600';

export default function TechnicalSeoPage() {
  const [seo, setSeo] = useState<TechnicalSeoSettings>({ robots_txt: '', llms_txt: '', schemas: [], sitemap_extra: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedTick, setSavedTick] = useState(false);
  const [tab, setTab] = useState<Tab>('robots');

  // ─── ویرایشگر اسکیما ───
  const [editingId, setEditingId] = useState<string | null>(null); // null = لیست، 'new' = اسکیمای جدید
  const [draftName, setDraftName] = useState('');
  const [draftLocation, setDraftLocation] = useState<SeoSchemaLocation>('website');
  const [draftJson, setDraftJson] = useState(EMPTY_SCHEMA_JSON);
  const [draftActive, setDraftActive] = useState(true);
  const draftParsed = useMemo(() => {
    try { return { ok: true as const, value: JSON.parse(draftJson) }; } catch { return { ok: false as const, value: null }; }
  }, [draftJson]);

  const [sitemapCounts, setSitemapCounts] = useState<{ products: number; posts: number; categories: number } | null>(null);

  useEffect(() => {
    api.getTechnicalSeo()
      .then((data) => setSeo({ ...data, schemas: data.schemas ?? [] }))
      .catch((err) => setError(err?.message ?? 'بارگذاری تنظیمات سئو ناموفق بود'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab !== 'sitemap') return;
    api.getSeoSitemapData()
      .then((d) => setSitemapCounts({ products: d.products.length, posts: d.posts.length, categories: d.categories.length }))
      .catch(() => setSitemapCounts(null));
  }, [tab]);

  const save = (next?: TechnicalSeoSettings) => {
    const payload = next ?? seo;
    setSaving(true);
    setError(null);
    api.saveTechnicalSeo(payload)
      .then((res) => {
        setSeo({ robots_txt: res.robots_txt ?? payload.robots_txt, llms_txt: res.llms_txt ?? payload.llms_txt, schemas: res.schemas ?? payload.schemas, sitemap_extra: res.sitemap_extra ?? payload.sitemap_extra });
        setSavedTick(true);
        window.setTimeout(() => setSavedTick(false), 2500);
      })
      .catch((err) => setError(err?.message ?? 'ذخیره ناموفق بود'))
      .finally(() => setSaving(false));
  };

  // ─── عملیات اسکیما (روی state محلی — با «ذخیرهٔ تغییرات» ثبت می‌شود) ───
  const openNewSchema = () => {
    setEditingId('new'); setDraftName(''); setDraftLocation('website');
    setDraftJson(EMPTY_SCHEMA_JSON); setDraftActive(true);
  };
  const openEditSchema = (s: SeoSchemaEntry) => {
    setEditingId(s.id); setDraftName(s.name); setDraftLocation(s.location);
    setDraftJson(JSON.stringify(s.json, null, 2)); setDraftActive(s.is_active);
  };
  const closeSchemaEditor = () => setEditingId(null);
  const commitSchemaDraft = () => {
    if (!draftParsed.ok) { setError('JSON اسکیما نامعتبر است — ابتدا خطا را برطرف کنید.'); return; }
    const next: SeoSchemaEntry = {
      id: editingId === 'new' ? Math.random().toString(36).slice(2, 14) : editingId!,
      name: draftName.trim() || 'اسکیمای بدون نام',
      location: draftLocation,
      json: draftParsed.value as SeoSchemaEntry['json'],
      is_active: draftActive,
    };
    setSeo((prev) => ({
      ...prev,
      schemas: editingId === 'new' ? [...prev.schemas, next] : prev.schemas.map((s) => (s.id === editingId ? next : s)),
    }));
    setEditingId(null);
    setError(null);
  };
  const removeSchema = (id: string) => {
    const target = seo.schemas.find((s) => s.id === id);
    if (typeof window !== 'undefined' && !window.confirm(`اسکیمای «${target?.name ?? ''}» حذف شود؟`)) return;
    setSeo((prev) => ({ ...prev, schemas: prev.schemas.filter((s) => s.id !== id) }));
  };
  const toggleSchema = (id: string) => {
    setSeo((prev) => ({ ...prev, schemas: prev.schemas.map((s) => (s.id === id ? { ...s, is_active: !s.is_active } : s)) }));
  };
  const formatDraftJson = () => {
    if (draftParsed.ok) setDraftJson(JSON.stringify(draftParsed.value, null, 2));
  };

  const extraPaths = seo.sitemap_extra.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

  if (loading) {
    return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-teal-500" size={30} /></div>;
  }

  return (
    <div className="p-5 sm:p-6 space-y-5 max-w-6xl">
      {/* ─── سربرگ ─── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-gray-800 flex items-center gap-2"><Search size={20} className="text-teal-600" /> سئو تکنیکال</h2>
          <p className="text-xs text-gray-400 mt-0.5">robots.txt، llms.txt برای موتورهای پاسخ‌گو، اسکیماهای JSON-LD پویا و نقشهٔ سایت — همه از همین‌جا مدیریت می‌شوند</p>
        </div>
        <div className="flex items-center gap-2">
          {savedTick && <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1.5">ذخیره شد ✓</span>}
          <button onClick={() => save()} disabled={saving}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-sm transition-colors">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} ذخیرهٔ تغییرات
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{error}</p>}

      {/* ─── تب‌ها ─── */}
      <div className="flex flex-wrap gap-1.5 bg-gray-100/80 rounded-2xl p-1.5 w-fit" role="tablist">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} role="tab" aria-selected={active} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-black transition-all ${active ? 'bg-white text-teal-800 shadow-sm ring-1 ring-teal-200' : 'text-gray-500 hover:text-teal-700'}`}>
              <Icon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ════════ تب رباتس ════════ */}
      {tab === 'robots' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-black text-gray-800 text-sm">محتوای robots.txt</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">اگر خالی بگذارید، پیش‌فرض استاندارد سایت سرو می‌شود. · <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-teal-600 font-bold inline-flex items-center gap-0.5">مشاهدهٔ فایل زنده <ExternalLink size={10} /></a></p>
              </div>
              <button onClick={() => setSeo((p) => ({ ...p, robots_txt: DEFAULT_ROBOTS_TXT }))}
                className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-100 rounded-lg px-2.5 py-1.5 hover:bg-teal-100">درج پیش‌فرض</button>
            </div>
            <textarea dir="ltr" spellCheck={false} value={seo.robots_txt} onChange={(e) => setSeo((p) => ({ ...p, robots_txt: e.target.value }))}
              className={monoCls} placeholder={DEFAULT_ROBOTS_TXT} aria-label="robots.txt" />
            <p className="text-[10px] text-gray-400 tabular-nums">{new Blob([seo.robots_txt]).size} بایت · {seo.robots_txt.split('\n').filter(Boolean).length} خط فعال{seo.robots_txt.trim() ? '' : ' (خالی → پیش‌فرض سرو می‌شود)'}</p>
          </div>
          <aside className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3 text-[11px] leading-6 text-gray-600">
            <h4 className="font-black text-gray-800 text-xs">راهنمای سریع</h4>
            <ul className="list-disc pr-4 space-y-1.5">
              <li><code dir="ltr">Disallow</code> جلوی ایندکس مسیر را می‌گیرد — برای <code dir="ltr">/admin</code> و سبد/حساب لازم است.</li>
              <li><code dir="ltr">Sitemap:</code> آدرس نقشهٔ سایت را معرفی می‌کند — خط <code dir="ltr">Sitemap: https://notif-shop.ir/sitemap.xml</code> را نگه دارید.</li>
              <li>برای مسدودسازی ربات خاص: <code dir="ltr">User-agent: BadBot</code> + <code dir="ltr">Disallow: /</code></li>
              <li>مسیرهای <code dir="ltr">/api/</code> نباید ایندکس شوند.</li>
            </ul>
            <p className="text-[10px] text-gray-400 border-t border-gray-100 pt-2">تغییرها حداکثر ظرف ۵ دقیقه در فایل زنده اعمال می‌شود (کش CDN).</p>
          </aside>
        </div>
      )}

      {/* ════════ تب llms.txt ════════ */}
      {tab === 'llms' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-black text-gray-800 text-sm">محتوای llms.txt</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">راهنمای ماشینی سایت برای موتورهای پاسخ‌گو (ChatGPT، Perplexity، Gemini و…) · <a href="/llms.txt" target="_blank" rel="noreferrer" className="text-teal-600 font-bold inline-flex items-center gap-0.5">مشاهدهٔ فایل زنده <ExternalLink size={10} /></a></p>
              </div>
              <button onClick={() => setSeo((p) => ({ ...p, llms_txt: DEFAULT_LLMS_TXT }))}
                className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-100 rounded-lg px-2.5 py-1.5 hover:bg-teal-100">درج پیش‌فرض</button>
            </div>
            <textarea dir="ltr" spellCheck={false} value={seo.llms_txt} onChange={(e) => setSeo((p) => ({ ...p, llms_txt: e.target.value }))}
              className={monoCls + ' min-h-[280px]'} placeholder={DEFAULT_LLMS_TXT} aria-label="llms.txt" />
            <p className="text-[10px] text-gray-400 tabular-nums">{new Blob([seo.llms_txt]).size} بایت{seo.llms_txt.trim() ? '' : ' (خالی → پیش‌فرض سرو می‌شود)'}</p>
          </div>
          <aside className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3 text-[11px] leading-6 text-gray-600">
            <h4 className="font-black text-gray-800 text-xs">چرا llms.txt؟ (GEO)</h4>
            <p>موتورهای پاسخ‌گو وقتی می‌خواهند دربارهٔ کسب‌وکار شما جواب بسازند، این فایل را می‌خوانند. ساختار استاندارد:</p>
            <ul className="list-disc pr-4 space-y-1.5">
              <li>خط اول: <code dir="ltr"># نام فروشگاه</code></li>
              <li>خط دوم (blockquote): خلاصهٔ یک‌جمله‌ای از هویت فروشگاه</li>
              <li>بخش <code dir="ltr">## صفحات کلیدی</code> با لینک‌های مهم</li>
              <li>بخش <code dir="ltr">## نکات</code> برای پاسخ‌های دقیق‌تر (ارز، ضمانت، ارسال)</li>
            </ul>
            <p className="text-[10px] text-gray-400 border-t border-gray-100 pt-2">صادقانه بنویسید: موتورهای پاسخ‌گو خروجی را استناد می‌کنند؛ اغراق برند را نابود می‌کند.</p>
          </aside>
        </div>
      )}

      {/* ════════ تب اسکیماها ════════ */}
      {tab === 'schema' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* لیست / ویرایشگر */}
          <div className="lg:col-span-3 bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
            {editingId === null ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-black text-gray-800 text-sm">اسکیماهای JSON-LD تعریف‌شده</h3>
                    <p className="text-[10px] text-gray-400 mt-0.5">هر اسکیما در «محل انتخابی» صفحات inject می‌شود — اسکیماهای غیرفعال رندر نمی‌شوند</p>
                  </div>
                  <button onClick={openNewSchema} className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-black px-3 py-2 rounded-xl"><Plus size={13} /> اسکیمای جدید</button>
                </div>
                {seo.schemas.length === 0 ? (
                  <div className="text-center py-12">
                    <Braces size={34} className="mx-auto text-gray-200 mb-3" />
                    <p className="text-xs text-gray-400 leading-7">هنوز اسکیمایی تعریف نشده.<br />مثلاً «FAQPage» برای صفحهٔ محصول یا «SearchAction» برای کل سایت.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-50">
                    {seo.schemas.map((s) => {
                      const meta = LOCATION_META[s.location];
                      const LocIcon = meta.icon;
                      return (
                        <li key={s.id} className="flex items-center gap-3 py-3">
                          <button onClick={() => toggleSchema(s.id)} title={s.is_active ? 'فعال — کلیک برای غیرفعال‌سازی' : 'غیرفعال — کلیک برای فعال‌سازی'}
                            className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${s.is_active ? 'bg-teal-500' : 'bg-gray-200'}`} aria-pressed={s.is_active}>
                            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${s.is_active ? 'right-0.5' : 'right-4'}`} />
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-bold text-gray-800 truncate">{s.name}</p>
                            <p className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5"><LocIcon size={10} /> {meta.label} · <span dir="ltr">{new Blob([JSON.stringify(s.json)]).size} B</span></p>
                          </div>
                          <button onClick={() => openEditSchema(s)} className="p-2 rounded-lg text-gray-400 hover:text-teal-700 hover:bg-teal-50" title="ویرایش"><Pencil size={15} /></button>
                          <button onClick={() => removeSchema(s.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50" title="حذف"><Trash2 size={15} /></button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <details className="mt-4 border border-dashed border-gray-200 rounded-2xl">
                  <summary className="cursor-pointer select-none text-[11px] font-bold text-gray-500 px-4 py-3">نمونه‌های آماده (کلیک کنید)</summary>
                  <div className="px-4 pb-4 space-y-3">
                    {SCHEMA_EXAMPLES.map((ex) => (
                      <div key={ex.title}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[10px] font-black text-gray-600">{ex.title}</p>
                          <button onClick={() => navigator?.clipboard?.writeText(ex.json)} className="text-[9px] font-bold text-teal-700 hover:underline">کپی JSON</button>
                        </div>
                        <pre dir="ltr" className="text-[9px] leading-5 bg-gray-950 text-emerald-300/90 rounded-xl p-3 overflow-x-auto">{ex.json}</pre>
                      </div>
                    ))}
                  </div>
                </details>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black text-gray-800 text-sm">{editingId === 'new' ? 'اسکیمای جدید' : 'ویرایش اسکیما'}</h3>
                  <button onClick={closeSchemaEditor} className="text-[10px] font-bold text-gray-400 hover:text-gray-700 flex items-center gap-1"><ChevronLeft size={12} /> بازگشت به لیست</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="text-[10px] font-black text-gray-500 mb-1 block" htmlFor="schema-name">نام (برای تشخیص خودتان)</label>
                    <input id="schema-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} className={inputCls} placeholder="مثلاً: FAQ صفحهٔ محصول" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 mb-1 block" htmlFor="schema-loc">محل نمایش</label>
                    <select id="schema-loc" value={draftLocation} onChange={(e) => setDraftLocation(e.target.value as SeoSchemaLocation)} className={inputCls}>
                      {(Object.keys(LOCATION_META) as SeoSchemaLocation[]).map((loc) => (
                        <option key={loc} value={loc}>{LOCATION_META[loc].label}</option>
                      ))}
                    </select>
                    <p className="text-[9px] text-gray-400 mt-1">{LOCATION_META[draftLocation].hint}</p>
                  </div>
                </div>
                <label className="text-[10px] font-black text-gray-500 mb-1 flex items-center justify-between" htmlFor="schema-json">
                  <span>JSON-LD (کاملاً آزاد — @context خودکار «https://schema.org» می‌شود اگر نباشد)</span>
                  <span className={`flex items-center gap-1 tabular-nums ${draftParsed.ok ? 'text-emerald-600' : 'text-red-500'}`}>
                    {draftParsed.ok ? <><CheckCircle2 size={11} /> JSON معتبر</> : <><XCircle size={11} /> نامعتبر</>}
                  </span>
                </label>
                <textarea id="schema-json" dir="ltr" spellCheck={false} value={draftJson} onChange={(e) => setDraftJson(e.target.value)} className={monoCls} />
                <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                  <label className="flex items-center gap-2 text-[11px] font-bold text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={draftActive} onChange={(e) => setDraftActive(e.target.checked)} className="w-4 h-4 accent-teal-600" /> فعال (در صفحات رندر شود)
                  </label>
                  <div className="flex items-center gap-2">
                    <button onClick={formatDraftJson} className="flex items-center gap-1 text-[10px] font-bold text-gray-500 hover:text-teal-700 border border-gray-200 rounded-lg px-2.5 py-1.5"><Wand2 size={12} /> فرمت‌دهی</button>
                    <button onClick={closeSchemaEditor} className="text-[11px] font-bold text-gray-500 border border-gray-200 rounded-xl px-4 py-2 hover:bg-gray-50">انصراف</button>
                    <button onClick={commitSchemaDraft} className="text-[11px] font-black text-white bg-teal-600 hover:bg-teal-700 rounded-xl px-4 py-2">{editingId === 'new' ? 'افزودن به لیست' : 'ذخیرهٔ اسکیما'}</button>
                  </div>
                </div>
              </>
            )}
          </div>
          {/* توضیح محل‌ها */}
          <aside className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3 text-[11px] leading-6 text-gray-600">
            <h4 className="font-black text-gray-800 text-xs">اسکیما در کدام صفحه رندر می‌شود؟</h4>
            <ul className="space-y-1.5">
              {(Object.keys(LOCATION_META) as SeoSchemaLocation[]).map((loc) => {
                const meta = LOCATION_META[loc];
                const Icon = meta.icon;
                return <li key={loc} className="flex items-start gap-2"><Icon size={13} className="text-teal-600 mt-0.5 shrink-0" /><span><b>{meta.label}</b> — {meta.hint}</span></li>;
              })}
            </ul>
            <p className="text-[10px] text-gray-400 border-t border-gray-100 pt-2">هیچ‌کدام از این‌ها جایگزین اسکیمای پیش‌فرض سایت نمی‌شوند؛ <b>کنار</b> آن‌ها اضافه می‌شوند. بعد از «ذخیرهٔ تغییرات»، صفحات حداکثر ظرف ۵ دقیقه اسکیمای جدید را نشان می‌دهند.</p>
          </aside>
        </div>
      )}

      {/* ════════ تب نقشهٔ سایت ════════ */}
      {tab === 'sitemap' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3">
            <div>
              <h3 className="font-black text-gray-800 text-sm">مسیرهای اضافهٔ نقشهٔ سایت</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">هر سطر یک مسیر داخلی (مثل <code dir="ltr">/landing/nowruz</code>). خطوط با # نادیده گرفته می‌شوند. URL کامل قبول نیست. · <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-teal-600 font-bold inline-flex items-center gap-0.5">مشاهدهٔ نقشهٔ زنده <ExternalLink size={10} /></a></p>
            </div>
            <textarea dir="ltr" spellCheck={false} value={seo.sitemap_extra} onChange={(e) => setSeo((p) => ({ ...p, sitemap_extra: e.target.value }))}
              className={monoCls + ' min-h-[180px]'} placeholder={'/landing/nowruz\n/landing/black-friday\n/brands/anker'} aria-label="sitemap extra paths" />
            <p className="text-[10px] text-gray-400 tabular-nums">{extraPaths.length} مسیر اضافه ثبت خواهد شد</p>
          </div>
          <aside className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3 text-[11px] leading-6 text-gray-600">
            <h4 className="font-black text-gray-800 text-xs">چه چیزهایی خودکار در نقشه هستند؟</h4>
            <p>این نقشه <b>کاملاً داینامیک</b> است — هر چیزی که الان وجود دارد و هر چیزی که بعداً اضافه می‌شود، خودش وارد می‌شود:</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100"><p className="text-lg font-black text-teal-700 tabular-nums">{sitemapCounts ? sitemapCounts.products.toLocaleString('fa-IR') : '…'}</p><p className="text-[9px] font-bold text-gray-400">محصول منتشرشده</p></div>
              <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100"><p className="text-lg font-black text-teal-700 tabular-nums">{sitemapCounts ? sitemapCounts.posts.toLocaleString('fa-IR') : '…'}</p><p className="text-[9px] font-bold text-gray-400">مقالهٔ منتشرشده</p></div>
              <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100"><p className="text-lg font-black text-teal-700 tabular-nums">{sitemapCounts ? sitemapCounts.categories.toLocaleString('fa-IR') : '…'}</p><p className="text-[9px] font-bold text-gray-400">دسته‌بندی</p></div>
            </div>
            <ul className="list-disc pr-4 space-y-1.5 text-[10px]">
              <li>محصولاتِ فعال و منتشرشده (با <code dir="ltr">lastmod</code> واقعی) — <b>پیش‌نویس‌ها هرگز</b></li>
              <li>مقالات منتشرشده وبلاگ</li>
              <li>همهٔ دسته‌بندی‌ها</li>
              <li>صفحات ثابت: خانه، فروشگاه، وبلاگ، دربارهٔ ما، تماس</li>
              <li>مسیرهای اضافهٔ همین فرم</li>
            </ul>
            <p className="text-[10px] text-gray-400 border-t border-gray-100 pt-2">بازسازی نقشه هر ۱ ساعت (revalidate) انجام می‌شود؛ محتوای جدید حداکثر ظرف همان بازه دیده می‌شود.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
