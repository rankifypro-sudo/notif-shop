"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Save, ArrowRight, Image, Globe, Plus, X } from 'lucide-react';
import ClassicEditor from '@/dashboard/components/ClassicEditor';
import { getBlogStore, setBlogStore } from '@/dashboard/blogStore';

function cleanSlug(t: string) { return t.toLowerCase().replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''); }
const DOMAIN = 'https://notif-shop.ir';

export default function BlogPostFormPage() {
  const params = useParams<{ id?: string }>();
  const id = params?.id;
  const isEdit = !!id;
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState('draft');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [ogTitle, setOgTitle] = useState('');
  const [ogDesc, setOgDesc] = useState('');
  const [robotsMeta, setRobotsMeta] = useState('index, follow');
  const [seoScore, setSeoScore] = useState(0);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'social'>('content');
  const seoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load existing post for editing
  useEffect(() => {
    if (isEdit) {
      const post = getBlogStore().find(p => p.id === Number(id));
      if (post) {
        setTitle(post.title); setSlug(post.slug); setExcerpt(post.excerpt); setContent(post.content);
        setFeaturedImage(post.image); setImageAlt(post.imageAlt); setCategory(post.category);
        setTags(post.tags); setStatus(post.status); setFocusKeyword(post.focusKeyword);
        setMetaTitle(post.metaTitle); setMetaDesc(post.metaDesc);
      }
    }
  }, [id, isEdit]);

  const canonicalUrl = slug ? `${DOMAIN}/blog/${slug}` : '';
  const plainText = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = plainText ? plainText.split(' ').length : 0;
  const charCount = plainText.length;
  const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} دقیقه`;

  // SEO Score
  useEffect(() => {
    if (seoTimer.current) clearTimeout(seoTimer.current);
    seoTimer.current = setTimeout(() => {
      let s = 0;
      if (focusKeyword) s += 10;
      if (metaTitle.length >= 30 && metaTitle.length <= 70) s += 15;
      if (metaDesc.length >= 120 && metaDesc.length <= 160) s += 15;
      if (metaTitle && focusKeyword && metaTitle.includes(focusKeyword)) s += 10;
      if (featuredImage) s += 10;
      if (slug) s += 10;
      if (wordCount >= 300) s += 15;
      if (ogTitle) s += 5;
      if (tags.length >= 2) s += 5;
      if (focusKeyword && content.toLowerCase().includes(focusKeyword.toLowerCase())) s += 5;
      setSeoScore(Math.min(s, 100));
    }, 500);
  }, [focusKeyword, metaTitle, metaDesc, featuredImage, slug, wordCount, ogTitle, tags.length, content]);

  const addTag = () => { const t = tagInput.trim(); if (t && !tags.includes(t)) { setTags([...tags, t]); setTagInput(''); } };

  const handleSave = (publishStatus: string) => {
    const store = getBlogStore();
    const postData = {
      id: isEdit ? Number(id) : Date.now(),
      title, slug, excerpt, content, image: featuredImage, imageAlt, category, tags,
      status: publishStatus, views: 0, date: '۱۴۰۴/۰۶/۲۰', seoScore,
      focusKeyword, metaTitle, metaDesc,
    };
    if (isEdit) {
      const existing = store.find(p => p.id === Number(id));
      if (existing) postData.views = existing.views;
      setBlogStore(store.map(p => p.id === Number(id) ? postData : p));
    } else {
      setBlogStore([postData, ...store]);
    }
    setSaved(true);
    setTimeout(() => router.push('/admin/blog'), 800);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFeaturedImage(url);
    }
  };

  const seoColor = seoScore >= 70 ? 'text-emerald-500' : seoScore >= 40 ? 'text-yellow-500' : 'text-red-500';
  const seoBg = seoScore >= 70 ? 'bg-emerald-500' : seoScore >= 40 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="p-5 sm:p-6 max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/admin/blog')} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><ArrowRight size={18} className="text-gray-500" /></button>
          <div><h1 className="text-xl font-black text-gray-800">{isEdit ? 'ویرایش نوشته' : 'نوشته جدید'}</h1></div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-white border border-gray-100 rounded-xl px-3 py-2 shadow-sm flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-gray-400">SEO</span>
            <span className={`text-sm font-black ${seoColor}`}>{seoScore}%</span>
          </div>
          <div className="bg-white border border-gray-100 rounded-xl px-3 py-2 shadow-sm">
            <span className="text-xs font-bold text-gray-500">{wordCount.toLocaleString('fa-IR')} کلمه</span>
          </div>
          {saved && <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl">✅ ذخیره شد!</span>}
          <button onClick={() => handleSave('draft')} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-sm px-4 py-2.5 rounded-xl transition-all">پیش‌نویس</button>
          <button onClick={() => handleSave('published')} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-5 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2 transition-all hover:scale-[1.02]"><Save size={16} /> انتشار</button>
        </div>
      </div>

      {/* SEO Bar */}
      <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full rounded-full transition-all duration-700 ${seoBg}`} style={{ width: `${seoScore}%` }} /></div>
        <span className={`text-xs font-black shrink-0 ${seoColor}`}>{seoScore >= 70 ? '✅ عالی' : seoScore >= 40 ? '⚠️ بهبود' : '❌ ضعیف'}</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {([['content', '📝 محتوا'], ['seo', '🔍 سئو'], ['social', '🌐 اشتراک']] as [typeof activeTab, string][]).map(([k, l]) => (
          <button key={k} onClick={() => setActiveTab(k)} className={`px-5 py-2.5 rounded-xl text-sm font-black border-2 transition-all ${activeTab === k ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100'}`}>{l}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
          {activeTab === 'content' && (<>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان نوشته</label><input value={title} onChange={e => setTitle(e.target.value)} placeholder="عنوان جذاب بنویسید..." className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-base font-bold focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">اسلاگ <span className="text-xs text-gray-400 font-normal">(لاتین)</span></label><input value={slug} onChange={e => setSlug(cleanSlug(e.target.value))} placeholder="my-blog-post" dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">خلاصه مطلب</label><textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} rows={2} maxLength={500} placeholder="خلاصه جذاب..." className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all resize-none" /></div>
            <ClassicEditor label="متن کامل نوشته" value={content} onChange={setContent} minHeight={400} placeholder="متن مقاله را اینجا بنویسید..." />
          </>)}
          {activeTab === 'seo' && (<>
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4"><p className="text-xs text-emerald-700 leading-6"><strong>راهنما:</strong> کلمه کلیدی اصلی را در عنوان سئو، توضیحات متا و متن مقاله قرار دهید.</p></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">🎯 کلمه کلیدی اصلی</label><input value={focusKeyword} onChange={e => setFocusKeyword(e.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Canonical URL <span className="text-xs text-gray-400 font-normal">(خودکار)</span></label><input value={canonicalUrl} disabled dir="ltr" className="w-full bg-gray-100 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm opacity-60" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان سئو <span className="text-xs text-gray-400 font-normal">(۷۰ کاراکتر)</span></label><div className="relative"><input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} maxLength={70} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-gray-300">{metaTitle.length}/70</span></div></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات متا <span className="text-xs text-gray-400 font-normal">(۱۶۰ کاراکتر)</span></label><div className="relative"><textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} rows={3} maxLength={160} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /><span className="absolute left-3 bottom-2.5 text-[9px] font-bold text-gray-300">{metaDesc.length}/160</span></div></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">کلمات کلیدی</label><input value={metaKeywords} onChange={e => setMetaKeywords(e.target.value)} placeholder="با کاما جدا کنید" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Robots</label><select value={robotsMeta} onChange={e => setRobotsMeta(e.target.value)} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none"><option value="index, follow">index, follow</option><option value="noindex, follow">noindex, follow</option><option value="noindex, nofollow">noindex, nofollow</option></select></div>
            <div className="pt-4 border-t border-gray-100"><label className="block text-sm font-bold text-gray-700 mb-3">🔍 پیش‌نمایش گوگل</label><div className="bg-white border border-gray-200 rounded-2xl p-5 max-w-2xl shadow-sm" dir="ltr"><p className="text-[13px] text-green-700 truncate">{canonicalUrl || `${DOMAIN}/blog/...`}</p><p className="text-xl text-[#1a0dab] font-medium mt-1 truncate">{metaTitle || title || 'عنوان نوشته'}</p><p className="text-sm text-[#4d5156] mt-1 line-clamp-2">{metaDesc || excerpt || 'توضیحات...'}</p></div></div>
          </>)}
          {activeTab === 'social' && (<>
            <div className="flex items-center gap-2 mb-2 bg-blue-50 p-3 rounded-xl border border-blue-100"><Globe size={18} className="text-blue-500" /><h3 className="font-black text-blue-800 text-sm">Open Graph</h3></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">OG Title</label><input value={ogTitle} onChange={e => setOgTitle(e.target.value)} maxLength={100} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">OG Description</label><textarea value={ogDesc} onChange={e => setOgDesc(e.target.value)} maxLength={200} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
          </>)}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Featured Image */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-black text-gray-800 text-sm border-b border-gray-100 pb-3">🖼️ تصویر شاخص</h3>
            <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-200 hover:border-teal-300 rounded-2xl overflow-hidden cursor-pointer group transition-all">
              {featuredImage ? (
                <div className="relative">
                  <img src={featuredImage} alt={imageAlt || title} className="w-full h-36 object-cover" />
                  <button onClick={(e) => { e.stopPropagation(); setFeaturedImage(''); }} className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">✕</button>
                </div>
              ) : (
                <div className="h-36 flex flex-col items-center justify-center gap-2 text-gray-400 group-hover:text-teal-500 transition-colors"><Image size={28} /><p className="text-xs font-bold">کلیک برای آپلود</p><p className="text-[10px] opacity-60">JPG, PNG, WebP</p></div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <div><label className="block text-xs font-bold text-gray-700 mb-1">Alt Text تصویر</label><input value={imageAlt} onChange={e => setImageAlt(e.target.value)} maxLength={125} placeholder="توضیح تصویر..." className="w-full bg-gray-50/50 border border-gray-100 rounded-lg py-2 px-3 text-xs focus:border-teal-400 focus:outline-none" /></div>
          </div>

          {/* Category */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-2">
            <h3 className="font-black text-gray-800 text-sm border-b border-gray-100 pb-3">📂 دسته‌بندی</h3>
            {['راهنمای خرید', 'مقایسه', 'معرفی محصول', 'آموزش', 'لوازم جانبی', 'اخبار'].map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} className={`w-full text-right px-3 py-2 rounded-xl text-sm font-bold transition-all ${category === cat ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'text-gray-600 hover:bg-gray-50'}`}>{cat}</button>
            ))}
          </div>

          {/* Tags */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-black text-gray-800 text-sm border-b border-gray-100 pb-3">🏷️ برچسب‌ها</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map(t => <span key={t} className="flex items-center gap-1 bg-teal-50 text-teal-700 text-xs font-bold px-2.5 py-1 rounded-xl border border-teal-100">{t}<button onClick={() => setTags(tags.filter(x => x !== t))} className="hover:text-red-500"><X size={11} /></button></span>)}
            </div>
            <div className="flex gap-2"><input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} placeholder="برچسب..." className="flex-1 bg-gray-50/50 border border-gray-100 rounded-lg py-2 px-3 text-xs focus:border-teal-400 focus:outline-none" /><button onClick={addTag} className="bg-teal-100 hover:bg-teal-200 text-teal-700 px-3 rounded-lg"><Plus size={14} /></button></div>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <h3 className="font-black text-gray-800 text-sm border-b border-gray-100 pb-3 mb-3">📊 آمار</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-gray-500">کلمات:</span><span className="font-black text-gray-700">{wordCount.toLocaleString('fa-IR')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">کاراکتر:</span><span className="font-black text-gray-700">{charCount.toLocaleString('fa-IR')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">مطالعه:</span><span className="font-black text-gray-700">{readTime}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">امتیاز سئو:</span><span className={`font-black ${seoColor}`}>{seoScore}/100</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
