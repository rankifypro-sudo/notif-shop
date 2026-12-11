"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save, ArrowRight, Image, Plus, Search,
  FileText, Globe, Share2, Settings2,
  Layers, RefreshCcw, Trash2, CheckCircle2, X, Tag, FolderTree,
  Loader2, Send, FileClock, UploadCloud
} from 'lucide-react';
import ClassicEditor from '@/dashboard/components/ClassicEditor';
import { api, uploadImage, uploadGallery } from '@/lib/api';

// ─── Clean Slug (Latin only — no Finglish) ───
function cleanSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\-]/g, '') // فقط حروف لاتین، عدد و خط‌تیره
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// ─── Reusable UI (OUTSIDE component to prevent remount) ───
function FieldLabel({ children, hint }: { children: string; hint?: string }) {
  return (
    <label className="block text-sm font-bold text-gray-700 mb-1.5">
      <span>{children}</span>
      {hint && <span className="text-[10px] text-gray-400 font-normal mr-2 px-1.5 py-0.5 bg-gray-50 rounded border border-gray-100">({hint})</span>}
    </label>
  );
}

function FieldInput({ value, onChange, placeholder, dir, maxLength, type = 'text', disabled = false }: {
  value: string; onChange: (v: string) => void; placeholder?: string; dir?: string;
  maxLength?: number; type?: string; disabled?: boolean;
}) {
  return (
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        dir={dir}
        maxLength={maxLength}
        disabled={disabled}
        className={`w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      />
      {maxLength && (
        <span className={`absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-bold ${(value?.length || 0) > maxLength * 0.9 ? 'text-red-400' : 'text-gray-300'}`}>
          {value?.length || 0}/{maxLength}
        </span>
      )}
    </div>
  );
}

// ─── Price Input — stable typing + thousands separator ───
function PriceInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const normalizeDigits = (str: string) =>
    str
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  const formatted = value ? Number(value).toLocaleString('fa-IR') : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const normalized = normalizeDigits(e.target.value);
    const rawDigits = normalized.replace(/[^0-9]/g, '');
    onChange(rawDigits);
  };

  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        value={formatted}
        onChange={handleChange}
        placeholder="مثلاً ۱٬۵۰۰٬۰۰۰"
        className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 pl-16 text-sm font-bold focus:border-teal-400 focus:bg-white focus:outline-none transition-all text-left"
        dir="ltr"
      />
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-bold pointer-events-none">تومان</span>
    </div>
  );
}

// ─── Types ───
interface Attribute { name: string; options: string[]; }
interface Variation { id: string; attributes: Record<string, string>; price: string; stock: string; sku: string; image: string; }

const DOMAIN = 'https://notif-shop.ir';

const FALLBACK_CATEGORIES = [
  { id: '1', name: 'موبایل', slug: 'mobile' },
  { id: '2', name: 'قاب و گلس', slug: 'case-glass' },
  { id: '3', name: 'هندزفری', slug: 'headphone' },
  { id: '4', name: 'پاوربانک', slug: 'powerbank' },
  { id: '5', name: 'شارژر و کابل', slug: 'charger-cable' },
  { id: '6', name: 'ساعت هوشمند', slug: 'smartwatch' },
  { id: '7', name: 'لوازم گیمینگ', slug: 'gaming' },
  { id: '8', name: 'اسپیکر', slug: 'speaker' },
];

type TabType = 'general' | 'category' | 'media' | 'variations' | 'seo' | 'social';

// ─── Main Component ───
interface ProductFormProps {
  mode: 'create' | 'edit';
  productId?: number;
}

export default function ProductForm({ mode, productId }: ProductFormProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('');
  const [stock, setStock] = useState('0');
  const [weight, setWeight] = useState('');
  const [brand, setBrand] = useState('');
  const [badge, setBadge] = useState('');
  const [image, setImage] = useState('');
  const [gallery, setGallery] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [ogTitle, setOgTitle] = useState('');
  const [ogDesc, setOgDesc] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [twTitle, setTwTitle] = useState('');
  const [twDesc, setTwDesc] = useState('');
  const [twImage, setTwImage] = useState('');
  const [robotsMeta, setRobotsMeta] = useState('index, follow');

  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [hasVariations, setHasVariations] = useState(false);
  const [seoScore, setSeoScore] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [categoryOptions, setCategoryOptions] = useState(FALLBACK_CATEGORIES);
  const [saving, setSaving] = useState<'draft' | 'published' | null>(null);
  const [initialLoading, setInitialLoading] = useState(mode === 'edit');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const featuredFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const seoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // دسته‌بندی‌ها از API (با fallback محلی)
  useEffect(() => {
    api.getCategories()
      .then((rows) => {
        if (rows.length) setCategoryOptions(rows.map((c) => ({ id: String(c.id), name: c.name, slug: c.slug })));
      })
      .catch(() => { /* fallback محلی باقی می‌ماند */ });
  }, []);

  // بارگذاری محصول برای ویرایش
  useEffect(() => {
    if (mode !== 'edit' || !productId) return;
    let cancelled = false;
    setInitialLoading(true);
    api.getProduct(String(productId))
      .then((p: any) => {
        if (cancelled) return;
        setName(p.name ?? ''); setSlug(p.slug ?? '');
        setDescription(p.description ?? ''); setFullDescription(p.full_description ?? '');
        setSku(p.sku ?? ''); setBarcode(p.barcode ?? '');
        setPrice(p.price != null ? String(p.price) : '');
        setDiscount(p.discount != null ? String(p.discount) : '');
        setStock(p.stock != null ? String(p.stock) : '0');
        setWeight(p.weight != null ? String(p.weight) : '');
        setBrand(p.brand ?? ''); setBadge(p.badge ?? '');
        setImage(p.image ?? ''); setGallery(Array.isArray(p.gallery) ? p.gallery : []);
        setVideoUrl(p.video_url ?? '');
        setIsActive(Boolean(p.is_active)); setIsFeatured(Boolean(p.is_featured)); setIsNew(Boolean(p.is_new));
        setHasVariations(Boolean(p.has_variations));
        setCategoryId(p.category?.id != null ? String(p.category.id) : '');
        setTags(Array.isArray(p.tags) ? p.tags : []);
        setMetaTitle(p.meta_title ?? ''); setMetaDesc(p.meta_description ?? ''); setMetaKeywords(p.meta_keywords ?? '');
        setFocusKeyword(p.focus_keyword ?? '');
        setOgTitle(p.og_title ?? ''); setOgDesc(p.og_description ?? ''); setOgImage(p.og_image ?? '');
        setTwTitle(p.twitter_title ?? ''); setTwDesc(p.twitter_description ?? ''); setTwImage(p.twitter_image ?? '');
        setRobotsMeta(p.robots_meta ?? 'index, follow');
        setAttributes(Array.isArray(p.attributes) ? p.attributes.map((a: any) => ({ name: a.name ?? '', options: Array.isArray(a.options) ? a.options : [] })) : []);
        setVariations(Array.isArray(p.variations) ? p.variations.map((v: any) => ({
          id: String(v.id),
          attributes: (v.attributes && typeof v.attributes === 'object') ? v.attributes : {},
          price: v.price != null ? String(v.price) : '',
          stock: v.stock != null ? String(v.stock) : '0',
          sku: v.sku ?? '',
          image: v.image ?? '',
        })) : []);
      })
      .catch((err) => {
        console.error('بارگذاری محصول ناموفق بود', err);
        alert('بارگذاری محصول ناموفق بود');
      })
      .finally(() => { if (!cancelled) setInitialLoading(false); });
    return () => { cancelled = true; };
  }, [mode, productId]);

  // Name change — slug must be typed manually in English
  const handleNameChange = useCallback((val: string) => {
    setName(val);
  }, []);

  // Slug change — only accept Latin chars
  const handleSlugChange = useCallback((val: string) => {
    setSlug(cleanSlug(val));
  }, []);

  // Auto canonical
  const canonicalUrl = slug ? `${DOMAIN}/product/${slug}` : '';

  // Debounced SEO score
  useEffect(() => {
    if (seoTimer.current) clearTimeout(seoTimer.current);
    seoTimer.current = setTimeout(() => {
      let s = 0;
      if (focusKeyword) s += 10;
      if (metaTitle.length >= 30 && metaTitle.length <= 70) s += 15;
      if (metaDesc.length >= 120) s += 15;
      if (metaTitle && focusKeyword && metaTitle.includes(focusKeyword)) s += 10;
      if (image) s += 10;
      if (gallery.length >= 2) s += 5;
      if (slug) s += 10;
      if (brand) s += 5;
      if (fullDescription.split(' ').length >= 100) s += 20;
      setSeoScore(Math.min(s, 100));
    }, 600);
  }, [focusKeyword, metaTitle, metaDesc, image, gallery.length, slug, brand, fullDescription]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags([...tags, t]); setTagInput(''); }
  };

  const generateVariations = () => {
    const combine = (acc: any[], cur: Attribute): any[] => {
      if (!cur.options.length) return acc;
      const r: any[] = [];
      acc.forEach(a => cur.options.forEach(o => r.push({ ...a, [cur.name]: o })));
      return r;
    };
    let combos = [{}];
    attributes.forEach(a => { if (a.name && a.options.length) combos = combine(combos, a); });
    setVariations(combos.map((c, i) => ({ id: `v${i}`, attributes: c, price, stock: '10', sku: `${sku||'N'}-${i+1}`, image })));
    setHasVariations(true);
  };

  // ─── آپلود تصاویر ───
  const onPickFeatured = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setUploadingImage(true);
    try { setImage(await uploadImage(f, 'products')); }
    catch (err: any) { alert(err?.message ?? 'آپلود تصویر ناموفق بود'); }
    finally { setUploadingImage(false); }
  };
  const onPickGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;
    setUploadingGallery(true);
    try { const urls = await uploadGallery(files); setGallery((g) => [...g, ...urls]); }
    catch (err: any) { alert(err?.message ?? 'آپلود گالری ناموفق بود'); }
    finally { setUploadingGallery(false); }
  };

  // ─── ساخت payload و ذخیره ───
  const buildPayload = (status: 'draft' | 'published') => {
    const discountNum = discount.trim() ? Math.max(0, Math.min(100, Number(discount) || 0)) : null;
    const payload: Record<string, unknown> = {
      name: name.trim(),
      slug: slug.trim(),
      description: description || null,
      full_description: fullDescription || null,
      sku: sku.trim() || null,
      barcode: barcode.trim() || null,
      price: Math.max(0, Number(price) || 0),
      discount: discountNum,
      stock: hasVariations ? Number(variations.reduce((acc, v) => acc + (Number(v.stock) || 0), 0)) : Math.max(0, Number(stock) || 0),
      weight: weight.trim() ? Number(weight) : null,
      brand: brand.trim() || null,
      badge: badge || null,
      image: image || null,
      gallery: gallery,
      video_url: videoUrl.trim() || null,
      is_active: isActive,
      is_featured: isFeatured,
      is_new: isNew,
      has_variations: hasVariations,
      status,
      category_id: categoryId ? Number(categoryId) : null,
      tags,
      meta_title: metaTitle || null,
      meta_description: metaDesc || null,
      meta_keywords: metaKeywords || null,
      focus_keyword: focusKeyword || null,
      og_title: ogTitle || null,
      og_description: ogDesc || null,
      og_image: ogImage || null,
      twitter_title: twTitle || null,
      twitter_description: twDesc || null,
      twitter_image: twImage || null,
      canonical_url: slug ? `${DOMAIN}/product/${slug}` : null,
      robots_meta: robotsMeta || 'index, follow',
    };
    if (hasVariations) {
      payload.attributes = attributes.filter((a) => a.name.trim()).map((a) => ({ name: a.name.trim(), options: a.options }));
      payload.variations = variations.map((v) => ({
        sku: v.sku || `${sku || 'VAR'}-${v.id}`,
        price: Math.max(0, Number(v.price) || 0),
        stock: Math.max(0, Number(v.stock) || 0),
        image: v.image || null,
        attributes: v.attributes,
        is_active: true,
      }));
    }
    return payload;
  };

  const handleSave = async (status: 'draft' | 'published') => {
    if (!name.trim()) { alert('نام محصول الزامی است'); return; }
    if (!slug.trim()) { alert('لینک (Slug) الزامی است و باید فقط شامل حروف انگلیسی/عدد باشد'); return; }
    if (!price.trim() || Number(price) <= 0) { alert('قیمت محصول را وارد کنید'); return; }
    setSaving(status);
    try {
      const payload = buildPayload(status);
      if (mode === 'edit' && productId) {
        await api.updateProduct(productId, payload);
      } else {
        await api.createProduct(payload);
      }
      router.push('/admin/products');
    } catch (err: any) {
      alert('ذخیرهٔ محصول ناموفق بود: ' + (err?.message ?? 'خطای ناشناخته'));
      setSaving(null);
    }
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'general', label: 'اطلاعات اصلی', icon: FileText },
    { id: 'category', label: 'دسته‌بندی و برچسب', icon: FolderTree },
    { id: 'media', label: 'رسانه', icon: Image },
    { id: 'variations', label: 'متغیرها', icon: Layers },
    { id: 'seo', label: 'سئو', icon: Search },
    { id: 'social', label: 'شبکه‌ها', icon: Share2 },
  ];

  if (initialLoading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-gray-400 gap-3">
        <Loader2 size={36} className="animate-spin text-teal-600" />
        <p className="text-sm font-bold">در حال بارگذاری محصول…</p>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/admin/products')} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm">
            <ArrowRight size={18} className="text-gray-500" />
          </button>
          <div>
            <h1 className="text-xl font-black text-gray-800">{mode === 'edit' ? 'ویرایش محصول' : 'محصول جدید'}</h1>
            <p className="text-xs text-gray-400 mt-0.5">{mode === 'edit' ? 'به‌روزرسانی اطلاعات محصول' : 'افزودن محصول با سئوی پیشرفته و متغیرها'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-sm flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-400">SEO</span>
            <span className={`text-sm font-black ${seoScore >= 70 ? 'text-emerald-500' : seoScore >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>{seoScore}%</span>
          </div>
          <button onClick={() => handleSave('draft')} disabled={!!saving || initialLoading}
            className="bg-white border-2 border-gray-200 text-gray-700 font-black py-3 px-5 rounded-2xl shadow-sm hover:border-teal-400 hover:text-teal-700 transition-all flex items-center gap-2 disabled:opacity-60">
            {saving === 'draft' ? <Loader2 size={18} className="animate-spin" /> : <FileClock size={18} />} ذخیره پیش‌نویس
          </button>
          <button onClick={() => handleSave('published')} disabled={!!saving || initialLoading}
            className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-3 px-6 rounded-2xl shadow-xl shadow-teal-600/20 hover:from-teal-700 hover:to-teal-800 transition-all flex items-center gap-2 disabled:opacity-60">
            {saving === 'published' ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} {mode === 'edit' ? 'ذخیره و انتشار' : 'انتشار'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-black whitespace-nowrap shrink-0 border-2 transition-all ${
                activeTab === tab.id ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200 shadow-sm'
              }`}>
              <Icon size={16} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl shadow-teal-900/5 min-h-[400px]">

        {/* ═══ General ═══ */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <FieldLabel hint="عنوان جذاب بنویسید">نام محصول</FieldLabel>
                <FieldInput value={name} onChange={handleNameChange} placeholder="مثال: گوشی آیفون ۱۵ پرو" maxLength={255} />
              </div>
              <div>
                <FieldLabel hint="خودکار از نام ساخته می‌شود">لینک (Slug)</FieldLabel>
                <FieldInput value={slug} onChange={handleSlugChange} placeholder="iphone-15-pro" dir="ltr" />
              </div>
            </div>
            {/* Price Section */}
            <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100 space-y-4">
              <h4 className="font-black text-gray-700 text-sm flex items-center gap-2">💰 قیمت‌گذاری</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <FieldLabel>قیمت محصول (تومان)</FieldLabel>
                  <PriceInput value={price} onChange={setPrice} />
                </div>
                <div>
                  <FieldLabel hint="خالی = بدون تخفیف">تخفیف (٪)</FieldLabel>
                  <FieldInput type="number" value={discount} onChange={setDiscount} placeholder="مثلاً ۱۵" />
                </div>
                <div>
                  <FieldLabel>موجودی</FieldLabel>
                  <FieldInput type="number" value={stock} onChange={setStock} disabled={hasVariations} />
                </div>
              </div>
              {/* Auto discount preview */}
              {price && discount && Number(discount) > 0 && (
                <div className="bg-white rounded-xl p-4 border border-dashed border-teal-200 flex items-center gap-6">
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold mb-1">قیمت اصلی</p>
                    <p className="text-sm text-gray-400 line-through">{Number(price).toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className="text-2xl text-gray-300">←</div>
                  <div>
                    <p className="text-[10px] text-teal-600 font-bold mb-1">قیمت با تخفیف {discount}٪</p>
                    <p className="text-lg font-black text-teal-700">
                      {Math.round(Number(price) * (1 - Number(discount) / 100)).toLocaleString('fa-IR')} <span className="text-xs">تومان</span>
                    </p>
                  </div>
                  <div className="mr-auto bg-red-50 text-red-600 font-black text-sm px-3 py-1.5 rounded-xl border border-red-100">
                    {Number(discount)}٪ تخفیف
                  </div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              <div><FieldLabel>کد محصول (SKU)</FieldLabel><FieldInput value={sku} onChange={setSku} dir="ltr" /></div>
              <div><FieldLabel>بارکد</FieldLabel><FieldInput value={barcode} onChange={setBarcode} dir="ltr" /></div>
              <div><FieldLabel>برند</FieldLabel><FieldInput value={brand} onChange={setBrand} /></div>
              <div><FieldLabel>وزن (گرم)</FieldLabel><FieldInput type="number" value={weight} onChange={setWeight} /></div>
            </div>
            <ClassicEditor label="توضیحات کوتاه" value={description} onChange={setDescription} minHeight={150} placeholder="توضیح کوتاه..." />
            <ClassicEditor label="توضیحات کامل محصول" value={fullDescription} onChange={setFullDescription} minHeight={300} placeholder="توضیحات کامل با هدینگ و لیست..." />
            <div className="flex flex-wrap gap-4">
              {([['فعال',isActive,setIsActive],['محصول ویژه',isFeatured,setIsFeatured],['محصول جدید',isNew,setIsNew]] as [string,boolean,any][]).map(([lbl,val,fn]) => (
                <label key={lbl} className="flex items-center gap-2 cursor-pointer select-none">
                  <div className={`w-10 h-5 rounded-full relative transition-colors ${val ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => fn(!val)}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${val ? 'right-0.5' : 'left-0.5'}`} />
                  </div>
                  <span className="text-sm font-medium text-gray-600">{lbl}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* ═══ Category & Tags ═══ */}
        {activeTab === 'category' && (
          <div className="space-y-8">
            {/* Category */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center"><FolderTree size={20} className="text-teal-600" /></div>
                <div>
                  <h3 className="font-black text-gray-800">دسته‌بندی محصول</h3>
                  <p className="text-xs text-gray-400">دسته‌بندی مناسب انتخاب کنید</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categoryOptions.map(cat => (
                  <button key={cat.id} onClick={() => setCategoryId(cat.id)}
                    className={`p-4 rounded-2xl border-2 text-sm font-bold transition-all text-center ${
                      categoryId === cat.id ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-md shadow-teal-200/40' : 'border-gray-100 bg-gray-50/50 text-gray-600 hover:border-gray-200'
                    }`}>
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center"><Tag size={20} className="text-yellow-600" /></div>
                <div>
                  <h3 className="font-black text-gray-800">برچسب‌ها (Tags)</h3>
                  <p className="text-xs text-gray-400">برچسب‌ها در سئو و فیلتر محصولات بسیار مؤثر هستند</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {tags.map(t => (
                  <span key={t} className="flex items-center gap-1.5 bg-teal-50 text-teal-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-teal-100">
                    {t}
                    <button onClick={() => setTags(tags.filter(x => x !== t))} className="hover:text-red-500 transition-colors"><X size={12} /></button>
                  </span>
                ))}
                {tags.length === 0 && <span className="text-xs text-gray-400">هنوز برچسبی اضافه نشده</span>}
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <FieldInput
                    value={tagInput}
                    onChange={setTagInput}
                    placeholder="برچسب جدید بنویسید و Enter بزنید..."
                  />
                </div>
                <button onClick={addTag} className="bg-teal-100 hover:bg-teal-200 text-teal-700 font-bold px-4 rounded-xl transition-colors flex items-center gap-1">
                  <Plus size={16} /> افزودن
                </button>
              </div>
            </div>

            {/* Badge */}
            <div>
              <FieldLabel hint="پرفروش، جدید، ویژه">نشان محصول (Badge)</FieldLabel>
              <div className="flex gap-2 flex-wrap">
                {['پرفروش', 'جدید', 'ویژه', 'تخفیف ویژه', 'محبوب'].map(b => (
                  <button key={b} onClick={() => setBadge(badge === b ? '' : b)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border-2 ${
                      badge === b ? 'bg-teal-500 text-white border-teal-500' : 'bg-gray-50 text-gray-600 border-gray-100 hover:border-gray-200'
                    }`}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══ Media ═══ */}
        {activeTab === 'media' && (
          <div className="space-y-6">
            <div>
              <FieldLabel hint="مهم‌ترین تصویر">عکس شاخص</FieldLabel>
              <input ref={featuredFileRef} type="file" accept="image/*" className="hidden" onChange={onPickFeatured} />
              <div onClick={() => featuredFileRef.current?.click()}
                className="border-2 border-dashed border-gray-200 hover:border-teal-300 rounded-2xl p-8 text-center bg-gray-50/50 hover:bg-teal-50/30 transition-all cursor-pointer group min-h-[12rem] flex flex-col items-center justify-center">
                {uploadingImage ? (
                  <div className="flex flex-col items-center gap-2 text-teal-600"><Loader2 size={32} className="animate-spin" /><p className="text-xs font-bold">در حال آپلود…</p></div>
                ) : image ? (
                  <div className="relative inline-block">
                    <img src={image} alt="Featured" className="max-h-48 rounded-xl shadow-lg" />
                    <button onClick={(e) => { e.stopPropagation(); setImage(''); }} className="absolute -top-2 -left-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg">✕</button>
                  </div>
                ) : (
                  <div><Image size={32} className="mx-auto mb-3 text-gray-300 group-hover:text-teal-500" /><p className="text-sm font-bold text-gray-500">آپلود عکس شاخص</p><p className="text-[10px] text-gray-400 mt-1">برای تغییر، روی کادر کلیک کنید</p></div>
                )}
              </div>
            </div>
            <div>
              <FieldLabel hint="حداقل ۲ تصویر توصیه می‌شود">گالری</FieldLabel>
              <input ref={galleryFileRef} type="file" accept="image/*" multiple className="hidden" onChange={onPickGallery} />
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {gallery.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 group/img">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => setGallery(gallery.filter((_, j) => j !== i))} className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">✕</button>
                  </div>
                ))}
                <button onClick={() => galleryFileRef.current?.click()} disabled={uploadingGallery}
                  className="aspect-square border-2 border-dashed border-gray-200 hover:border-teal-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-teal-500 transition-all">
                  {uploadingGallery ? <Loader2 size={24} className="animate-spin" /> : <Plus size={24} />}
                  <span className="text-[10px] font-bold mt-1">{uploadingGallery ? 'در حال آپلود…' : 'افزودن'}</span>
                </button>
              </div>
            </div>
            <div><FieldLabel>لینک ویدیو</FieldLabel><FieldInput value={videoUrl} onChange={setVideoUrl} placeholder="https://..." dir="ltr" /></div>
          </div>
        )}

        {/* ═══ Variations ═══ */}
        {activeTab === 'variations' && (
          <div className="space-y-8">
            <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 flex items-start gap-4">
              <Layers size={24} className="text-amber-600 shrink-0 mt-1" />
              <div><h4 className="font-black text-amber-800 text-sm mb-1">محصولات متغیر</h4><p className="text-amber-700/70 text-xs leading-6">ویژگی‌ها (رنگ، سایز...) تعریف کنید و متغیرها ساخته می‌شوند.</p></div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-gray-800 flex items-center gap-2"><Settings2 size={16} className="text-teal-600" /> ویژگی‌ها</h3>
                <button onClick={() => setAttributes([...attributes, { name: '', options: [] }])} className="text-xs font-bold text-teal-600 flex items-center gap-1 py-2 px-3 bg-teal-50 rounded-xl"><Plus size={14} /> ویژگی جدید</button>
              </div>
              {attributes.map((attr, idx) => (
                <div key={idx} className="bg-gray-50/50 border border-gray-100 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-1/3">
                    <FieldLabel>نام ویژگی</FieldLabel>
                    <FieldInput value={attr.name} onChange={v => { const a = [...attributes]; a[idx] = { ...a[idx], name: v }; setAttributes(a); }} placeholder="مثلاً: رنگ" />
                  </div>
                  <div className="flex-1 w-full">
                    <FieldLabel hint="با کاما جدا کنید">گزینه‌ها</FieldLabel>
                    <FieldInput value={attr.options.join(', ')} onChange={v => { const a = [...attributes]; a[idx] = { ...a[idx], options: v.split(',').map(s => s.trim()).filter(Boolean) }; setAttributes(a); }} placeholder="آبی, قرمز, مشکی" />
                  </div>
                  <button onClick={() => setAttributes(attributes.filter((_, i) => i !== idx))} className="sm:mt-8 p-2 text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                </div>
              ))}
              {attributes.length > 0 && (
                <button onClick={generateVariations} className="w-full py-4 border-2 border-dashed border-teal-200 rounded-2xl text-teal-600 font-black text-sm hover:bg-teal-50 flex items-center justify-center gap-2">
                  <RefreshCcw size={18} /> ساخت تمام ترکیب‌ها
                </button>
              )}
            </div>
            {variations.length > 0 && (
              <div className="space-y-3 pt-6 border-t border-gray-100">
                <h3 className="font-black text-gray-800 flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500" /> متغیرها ({variations.length})</h3>
                {variations.map(v => (
                  <div key={v.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-wrap items-center gap-4 shadow-sm">
                    <div className="bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-100 flex gap-2">
                      {Object.entries(v.attributes).map(([k, val]) => <span key={k} className="text-[11px] font-black text-teal-700">{k}: {val}</span>)}
                    </div>
                    <div className="flex-1 flex gap-3 min-w-[200px]">
                      <FieldInput type="number" value={v.price} onChange={(val) => setVariations(variations.map((x) => x.id === v.id ? { ...x, price: val } : x))} placeholder="قیمت" />
                      <div className="w-24"><FieldInput type="number" value={v.stock} onChange={(val) => setVariations(variations.map((x) => x.id === v.id ? { ...x, stock: val } : x))} placeholder="موجودی" /></div>
                    </div>
                    <button onClick={() => setVariations(variations.filter(x => x.id !== v.id))} className="text-red-300 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ SEO ═══ */}
        {activeTab === 'seo' && (
          <div className="space-y-6">
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 flex items-start gap-4">
              <Search size={24} className="text-emerald-600 shrink-0 mt-1" />
              <div><h4 className="font-black text-emerald-800 text-sm mb-1">سئوی هوشمند</h4><p className="text-emerald-700/70 text-xs leading-6">Canonical خودکار تنظیم شده. Focus Keyword را وارد کنید.</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><FieldLabel hint="Focus Keyphrase">🎯 کلمه کلیدی اصلی</FieldLabel><FieldInput value={focusKeyword} onChange={setFocusKeyword} placeholder="خرید آیفون ۱۵ پرو" /></div>
              <div><FieldLabel hint="خودکار">Canonical URL</FieldLabel><FieldInput value={canonicalUrl} onChange={() => {}} disabled dir="ltr" /></div>
            </div>
            <div><FieldLabel hint="۳۰ تا ۷۰ کاراکتر">عنوان سئو (Meta Title)</FieldLabel><FieldInput value={metaTitle} onChange={setMetaTitle} maxLength={70} /></div>
            <div><FieldLabel hint="۱۲۰ تا ۱۶۰ کاراکتر">توضیحات متا</FieldLabel>
              <textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} rows={3} maxLength={160} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all resize-none" />
            </div>
            <div><FieldLabel hint="با کاما جدا کنید">کلمات کلیدی</FieldLabel><FieldInput value={metaKeywords} onChange={setMetaKeywords} /></div>
            <div><FieldLabel>Robots</FieldLabel>
              <select value={robotsMeta} onChange={e => setRobotsMeta(e.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
                <option value="index, follow">index, follow</option><option value="noindex, follow">noindex, follow</option><option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
            {/* Google Preview */}
            <div className="pt-4 border-t border-gray-100">
              <FieldLabel>🔍 پیش‌نمایش گوگل</FieldLabel>
              <div className="mt-3 bg-white border border-gray-200 rounded-3xl p-6 max-w-2xl shadow-sm" dir="ltr">
                <p className="text-[13px] text-green-700 truncate">{canonicalUrl || `${DOMAIN}/product/...`}</p>
                <p className="text-xl text-[#1a0dab] font-medium mt-1 truncate">{metaTitle || name || 'عنوان محصول'}</p>
                <p className="text-sm text-[#4d5156] mt-1 line-clamp-2">{metaDesc || 'توضیحات متا...'}</p>
              </div>
            </div>
          </div>
        )}

        {/* ═══ Social ═══ */}
        {activeTab === 'social' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2 bg-blue-50 p-3 rounded-xl border border-blue-100"><Globe size={18} className="text-blue-500" /><h3 className="font-black text-blue-800 text-sm">Open Graph</h3></div>
              <div><FieldLabel>OG Title</FieldLabel><FieldInput value={ogTitle} onChange={setOgTitle} maxLength={100} /></div>
              <div><FieldLabel>OG Description</FieldLabel><textarea value={ogDesc} onChange={e => setOgDesc(e.target.value)} maxLength={200} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
              <div><FieldLabel>OG Image</FieldLabel><FieldInput value={ogImage} onChange={setOgImage} dir="ltr" /></div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2 bg-sky-50 p-3 rounded-xl border border-sky-100"><Share2 size={18} className="text-sky-500" /><h3 className="font-black text-sky-800 text-sm">Twitter Card</h3></div>
              <div><FieldLabel>Twitter Title</FieldLabel><FieldInput value={twTitle} onChange={setTwTitle} maxLength={100} /></div>
              <div><FieldLabel>Twitter Description</FieldLabel><textarea value={twDesc} onChange={e => setTwDesc(e.target.value)} maxLength={200} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
              <div><FieldLabel>Twitter Image</FieldLabel><FieldInput value={twImage} onChange={setTwImage} dir="ltr" /></div>
            </div>
          </div>
        )}



      </div>
    </div>
  );
}
