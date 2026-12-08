"use client";

import { useState, useRef, useEffect } from 'react';
import {
  Plus, Trash2, Eye, EyeOff, Upload, BarChart2,
  Save, X, Link2, Tag, Info, ArrowUpDown
} from 'lucide-react';

// ─── Placement config — ابعاد استاندارد هر موقعیت ───
const placements: {
  key: string;
  label: string;
  desc: string;
  size: string;
  ratio: string;
  recW: number;
  recH: number;
}[] = [
  {
    key: 'hero',
    label: 'هیرو اسلایدر',
    desc: 'بنر اصلی وسط صفحه‌ی اول',
    size: '۱۲۲۰ × ۴۲۰',
    ratio: '۲٫۹:۱',
    recW: 1220,
    recH: 420,
  },
  {
    key: 'sidebar_left',
    label: 'بنر کناری چپ (۲ تایی)',
    desc: 'دو بنر مربع در سمت چپ اسلایدر',
    size: '۴۴۰ × ۲۰۰',
    ratio: '۲٫۲:۱',
    recW: 440,
    recH: 200,
  },
  {
    key: 'sidebar_right',
    label: 'بنر کناری راست (کشیده)',
    desc: 'بنر عمودی بلند در سمت راست اسلایدر',
    size: '۴۴۰ × ۴۲۰',
    ratio: '۱٫۰۵:۱',
    recW: 440,
    recH: 420,
  },
  {
    key: 'promo',
    label: 'بنر پروموشن (۲ تایی)',
    desc: 'دو بنر کنار هم زیر محصولات',
    size: '۵۸۰ × ۱۹۰',
    ratio: '۳٫۱:۱',
    recW: 580,
    recH: 190,
  },
];

const initialBanners: UIBanner[] = [
  { id: 1, title: 'هیرو ۱ — موبایل', subtitle: 'نسل جدید گوشی‌ها', img: '/images/hero-mobile.jpg', link: '/products?category=mobile', alt: 'خرید گوشی موبایل در نوتیف', description: 'نسل جدید گوشی‌های موبایل با بهترین قیمت در فروشگاه نوتیف', placement: 'hero', sort_order: 0, status: 'active', clicks: 1240, impressions: 8900 },
  { id: 2, title: 'هیرو ۲ — لوازم جانبی', subtitle: 'بهترین لوازم جانبی', img: '/images/hero-accessories.jpg', link: '/products?category=accessories', alt: 'لوازم جانبی موبایل اورجینال', description: 'لوازم جانبی اورجینال با ضمانت اصالت', placement: 'hero', sort_order: 1, status: 'active', clicks: 980, impressions: 8900 },
  { id: 3, title: 'هیرو ۳ — هندزفری', subtitle: 'صدای بی‌نظیر', img: '/images/hero-earbuds.jpg', link: '/products?category=headphones', alt: 'خرید هندزفری بلوتوثی', description: 'هندزفری بی‌سیم با کیفیت صدای استثنایی', placement: 'hero', sort_order: 2, status: 'active', clicks: 760, impressions: 8900 },
  { id: 4, title: 'بنر کناری چپ — بالا', subtitle: 'هندزفری ویژه', img: '/images/banner-left.jpg', link: '/products?category=headphones', alt: 'هندزفری بی‌سیم نوتیف', description: 'هندزفری بی‌سیم با آزادی کامل', placement: 'sidebar_left', sort_order: 0, status: 'active', clicks: 420, impressions: 5100 },
  { id: 5, title: 'بنر کناری راست', subtitle: 'لوازم جانبی خاص', img: '/images/banner-right.jpg', link: '/products?category=accessories', alt: 'لوازم جانبی تخصصی موبایل', description: 'لوازم جانبی اختصاصی موبایل با بهترین کیفیت', placement: 'sidebar_right', sort_order: 0, status: 'inactive', clicks: 310, impressions: 4800 },
];

function SizeBadge({ placement }: { placement: string }) {
  const p = placements.find(pl => pl.key === placement);
  if (!p) return null;
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg">
      <Info size={10} />
      {p.size} px — نسبت {p.ratio}
    </div>
  );
}

import { api, mapApiBanner, bannerToPayload, uploadImage, type UIBanner } from '@/lib/api';

export default function BannersPage() {
  const [items, setItems] = useState<UIBanner[]>(initialBanners);

  // بارگذاری بنرهای واقعی از API — در نبود API، دادهٔ دمو می‌ماند
  useEffect(() => {
    api.getBanners()
      .then(list => setItems(list.map(mapApiBanner)))
      .catch(() => {});
  }, []);
  const [editing, setEditing] = useState<UIBanner | null>(null);
  const [newForPlacement, setNewForPlacement] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

  const isLocalId = (id: number) => id > 1_000_000_000; // بنرهای ساخت محلی هنوز در DB نیستند
  const toggleStatus = (id: number) => {
    setItems(prev => prev.map(b => b.id === id ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b));
    if (!isLocalId(id)) api.toggleBanner(id).catch(() => {});
  };

  const deleteItem = (id: number) => {
    setItems(prev => prev.filter(b => b.id !== id));
    if (!isLocalId(id)) api.deleteBanner(id).catch(() => {});
  };

  const openEdit = (banner: UIBanner) => setEditing({ ...banner });

  const openNew = (placement: string) => {
    setNewForPlacement(placement);
    setEditing({
      id: Date.now(), title: '', subtitle: '', img: '', link: '', alt: '',
      description: '', placement, sort_order: 0, status: 'active', clicks: 0, impressions: 0,
    });
  };

  const saveEditing = async () => {
    if (!editing) return;
    const isNew = newForPlacement !== null || isLocalId(editing.id);
    try {
      if (isNew) {
        const created = await api.createBanner(bannerToPayload(editing));
        setItems(prev => [...prev.filter(b => b.id !== editing.id), mapApiBanner(created)]);
      } else {
        const updated = await api.updateBanner(editing.id, bannerToPayload(editing));
        setItems(prev => prev.map(b => b.id === updated.id ? mapApiBanner(updated) : b));
      }
    } catch {
      // API در دسترس نیست — همان رفتار قبلی (ذخیره محلی)
      const exists = items.find(b => b.id === editing.id);
      if (exists) setItems(prev => prev.map(b => b.id === editing.id ? editing : b));
      else setItems(prev => [...prev, editing]);
    }
    setEditing(null);
    setNewForPlacement(null);
  };

  const upd = (key: keyof UIBanner, val: any) => setEditing(prev => prev ? { ...prev, [key]: val } : null);

  // ─── Edit modal / form ───
  if (editing) {
    const pl = placements.find(p => p.key === editing.placement);
    return (
      <div className="p-5 sm:p-6 max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => { setEditing(null); setNewForPlacement(null); }} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><X size={18} className="text-gray-500" /></button>
            <h1 className="text-xl font-black text-gray-800">{newForPlacement ? 'بنر جدید' : 'ویرایش بنر'}</h1>
          </div>
          <button onClick={saveEditing} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-2xl shadow-lg shadow-teal-600/20 flex items-center gap-2 hover:scale-[1.02] transition-all">
            <Save size={18} /> ذخیره بنر
          </button>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xl shadow-teal-900/5 space-y-6">
          {/* Placement info */}
          {pl && (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <h4 className="font-black text-blue-800 text-sm">{pl.label}</h4>
                <p className="text-blue-600/70 text-xs mt-0.5">{pl.desc}</p>
              </div>
              <div className="text-left">
                <div className="text-[10px] text-blue-500 font-bold mb-1">ابعاد استاندارد</div>
                <div className="bg-white border border-blue-200 rounded-xl px-3 py-1.5 text-sm font-black text-blue-700 inline-block">{pl.size} px</div>
                <div className="text-[10px] text-blue-400 mt-1">نسبت تصویر: {pl.ratio}</div>
              </div>
            </div>
          )}

          {/* Image upload */}
          <div>
            <label className="block text-sm font-black text-gray-700 mb-2">تصویر بنر</label>
            <div onClick={() => editFileRef.current?.click()} className="border-2 border-dashed border-gray-200 hover:border-teal-300 rounded-2xl overflow-hidden cursor-pointer group transition-all">
              {editing.img ? (
                <div className="relative">
                  <img src={editing.img} alt={editing.alt || editing.title} className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-white rounded-xl px-4 py-2 font-bold text-sm flex items-center gap-2"><Upload size={16} /> تغییر تصویر</div>
                  </div>
                </div>
              ) : (
                <div className="h-52 flex flex-col items-center justify-center gap-3 text-gray-400 group-hover:text-teal-500 transition-colors">
                  <div className="w-16 h-16 bg-gray-100 group-hover:bg-teal-100 rounded-2xl flex items-center justify-center transition-colors"><Upload size={28} /></div>
                  <div className="text-center"><p className="text-sm font-bold">برای آپلود کلیک کنید</p><p className="text-xs mt-1 opacity-60">JPG, PNG, WebP — حداکثر ۵MB</p>{pl && <p className="text-xs mt-1 text-blue-500 font-bold">📐 اندازه پیشنهادی: {pl.recW}×{pl.recH} px</p>}</div>
                </div>
              )}
            </div>
            <input ref={editFileRef} type="file" accept="image/*" className="hidden" onChange={async e => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const url = await uploadImage(f, 'banners');
                upd('img', url);
              } catch {
                upd('img', URL.createObjectURL(f)); // پیش‌نمایش محلی در نبود API
              }
            }} />
          </div>

          {/* Basic info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان بنر</label>
              <input value={editing.title} onChange={e => upd('title', e.target.value)} placeholder="مثال: فروش ویژه موبایل" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">زیرعنوان</label>
              <input value={editing.subtitle} onChange={e => upd('subtitle', e.target.value)} placeholder="مثال: تا ۳۰٪ تخفیف" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5"><Link2 size={14} className="text-gray-400" /> لینک بنر</label>
              <input value={editing.link} onChange={e => upd('link', e.target.value)} placeholder="https://... یا /products" dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">موقعیت</label>
              <select value={editing.placement} onChange={e => upd('placement', e.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
                {placements.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
              </select>
            </div>
          </div>

          {/* SEO Section */}
          <div className="pt-4 border-t border-gray-100 space-y-4">
            <h3 className="font-black text-gray-700 flex items-center gap-2 text-sm"><Tag size={16} className="text-teal-500" /> تنظیمات سئو</h3>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">
                متن جایگزین تصویر (Alt Text)
                <span className="text-xs text-gray-400 font-normal mr-2">— مهم برای سئو و accessibility</span>
              </label>
              <input value={editing.alt} onChange={e => upd('alt', e.target.value)} maxLength={125} placeholder="مثال: خرید گوشی موبایل با تخفیف ویژه در فروشگاه نوتیف رشت" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
              <div className="flex justify-between mt-1">
                <p className="text-[10px] text-gray-400">کلمه کلیدی اصلی را در ابتدای Alt Text بنویسید</p>
                <span className={`text-[10px] font-bold ${editing.alt.length > 110 ? 'text-red-400' : 'text-gray-300'}`}>{editing.alt.length}/125</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات بنر <span className="text-xs text-gray-400 font-normal">(برای Schema.org / جستجو)</span></label>
              <textarea value={editing.description} onChange={e => upd('description', e.target.value)} rows={2} placeholder="توضیح کوتاه درباره محتوای بنر..." className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all resize-none" />
            </div>
          </div>

          {/* Status & Order */}
          <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div className={`w-10 h-5 rounded-full relative transition-colors ${editing.status === 'active' ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => upd('status', editing.status === 'active' ? 'inactive' : 'active')}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${editing.status === 'active' ? 'right-0.5' : 'left-0.5'}`} />
              </div>
              <span className="text-sm font-bold text-gray-700">{editing.status === 'active' ? '✅ فعال' : '⛔ غیرفعال'}</span>
            </label>
            <div className="flex items-center gap-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-1"><ArrowUpDown size={14} className="text-gray-400" /> اولویت نمایش:</label>
              <input type="number" value={editing.sort_order} onChange={e => upd('sort_order', Number(e.target.value))} min={0} max={99} className="w-20 bg-gray-50/50 border-2 border-gray-100 rounded-xl py-1.5 px-3 text-sm font-bold focus:border-teal-400 focus:outline-none" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── List View ───
  return (
    <div className="p-5 sm:p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-800">مدیریت بنرها</h2>
          <p className="text-sm text-gray-400 mt-0.5">تصاویر تبلیغاتی سایت را مدیریت کنید</p>
        </div>
      </div>

      {/* Placement groups */}
      {placements.map(placement => {
        const groupBanners = items.filter(b => b.placement === placement.key);
        return (
          <div key={placement.key} className="space-y-4">
            {/* Group header */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-1 h-6 bg-yellow-400 rounded-full" />
              <h3 className="font-black text-gray-800 text-base">{placement.label}</h3>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{groupBanners.length} بنر</span>
              {/* Standard size badge */}
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                📐 ابعاد: <span className="text-blue-700">{placement.size} px</span> — نسبت {placement.ratio}
              </div>
              <span className="text-[10px] text-gray-400 italic">{placement.desc}</span>
            </div>

            {/* Banners grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {groupBanners.map(banner => (
                <div key={banner.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group hover:shadow-lg transition-all">
                  {/* Image */}
                  <div className="relative h-44 overflow-hidden bg-gray-100">
                    <img src={banner.img} alt={banner.alt || banner.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                    {/* Status badge */}
                    <div className={`absolute top-3 right-3 flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full ${banner.status === 'active' ? 'bg-emerald-500 text-white' : 'bg-gray-500 text-white'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${banner.status === 'active' ? 'bg-white animate-pulse' : 'bg-gray-300'}`} />
                      {banner.status === 'active' ? 'فعال' : 'غیرفعال'}
                    </div>

                    {/* Alt indicator */}
                    {banner.alt && (
                      <div className="absolute top-3 left-3 bg-teal-500/90 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Tag size={9} /> Alt ✓
                      </div>
                    )}

                    {/* Hover actions */}
                    <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(banner)} className="w-10 h-10 bg-white/90 rounded-xl flex items-center justify-center hover:bg-white transition-colors shadow-lg" title="ویرایش">
                        <Upload size={16} className="text-blue-500" />
                      </button>
                      <button onClick={() => toggleStatus(banner.id)} className="w-10 h-10 bg-white/90 rounded-xl flex items-center justify-center hover:bg-white transition-colors shadow-lg" title="تغییر وضعیت">
                        {banner.status === 'active' ? <EyeOff size={16} className="text-gray-600" /> : <Eye size={16} className="text-teal-600" />}
                      </button>
                      <button onClick={() => deleteItem(banner.id)} className="w-10 h-10 bg-white/90 rounded-xl flex items-center justify-center hover:bg-red-50 transition-colors shadow-lg" title="حذف">
                        <Trash2 size={16} className="text-red-500" />
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm truncate">{banner.title}</h4>
                      {banner.subtitle && <p className="text-xs text-gray-500 mt-0.5 truncate">{banner.subtitle}</p>}
                    </div>

                    {/* SEO status */}
                    <div className="flex items-center gap-2">
                      {banner.alt ? (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">✓ Alt تنظیم شده</span>
                      ) : (
                        <span className="text-[10px] font-bold text-red-400 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">⚠ Alt خالی</span>
                      )}
                      <SizeBadge placement={banner.placement} />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-teal-50 rounded-xl p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1 text-teal-600 mb-0.5"><Eye size={11} /><span className="text-[10px] font-bold">نمایش</span></div>
                        <p className="font-black text-teal-700 text-sm">{banner.impressions.toLocaleString('fa-IR')}</p>
                      </div>
                      <div className="bg-yellow-50 rounded-xl p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1 text-yellow-600 mb-0.5"><BarChart2 size={11} /><span className="text-[10px] font-bold">کلیک</span></div>
                        <p className="font-black text-yellow-700 text-sm">{banner.clicks.toLocaleString('fa-IR')}</p>
                      </div>
                    </div>

                    {/* CTR */}
                    {banner.impressions > 0 && (
                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>نرخ کلیک (CTR)</span>
                          <span className="font-bold text-teal-600">{((banner.clicks / banner.impressions) * 100).toFixed(1)}٪</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-teal-500 to-teal-400 rounded-full" style={{ width: `${Math.min((banner.clicks / banner.impressions) * 100 * 7, 100)}%` }} />
                        </div>
                      </div>
                    )}

                    {/* Edit button */}
                    <button onClick={() => openEdit(banner)} className="w-full py-2 text-xs font-black text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors border border-teal-100">
                      ویرایش و تنظیمات سئو
                    </button>
                  </div>
                </div>
              ))}

              {/* Add new */}
              <button onClick={() => openNew(placement.key)}
                className="border-2 border-dashed border-gray-200 hover:border-teal-300 rounded-2xl min-h-[280px] flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-teal-500 transition-all group bg-gray-50/50 hover:bg-teal-50/30">
                <div className="w-14 h-14 bg-gray-100 group-hover:bg-teal-100 rounded-2xl flex items-center justify-center transition-colors"><Plus size={24} /></div>
                <div className="text-center">
                  <p className="text-sm font-bold">افزودن بنر</p>
                  <p className="text-xs opacity-60 mt-1">{placement.size} px</p>
                </div>
              </button>
            </div>
          </div>
        );
      })}

      <input ref={fileRef} type="file" accept="image/*" className="hidden" />
    </div>
  );
}
