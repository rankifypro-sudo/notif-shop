"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Edit2, Trash2, Eye, FileText, Search, PenSquare } from 'lucide-react';
import { getBlogStore, setBlogStore } from '@/dashboard/blogStore';
import { api } from '@/lib/api';

const statusCfg: Record<string, { label: string; cls: string }> = {
  published: { label: 'منتشر شده', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  draft: { label: 'پیش‌نویس', cls: 'bg-gray-100 text-gray-500 border-gray-200' },
};
const seoColor = (s: number) => s >= 70 ? 'text-emerald-500' : s >= 40 ? 'text-yellow-500' : 'text-red-500';
const seoBg = (s: number) => s >= 70 ? 'bg-emerald-500' : s >= 40 ? 'bg-yellow-500' : 'bg-red-500';

export default function BlogManagePage() {
  const [posts, setPosts] = useState(getBlogStore());

  // بارگذاری نوشته‌ها از بک‌اند؛ اگر API در دسترس نباشد همان استور محلی باقی می‌ماند
  useEffect(() => {
    api.getBlogPosts(false)
      .then((rows) => {
        if (!rows.length) return;
        setBlogStore(rows.map((r: any) => ({
          id: r.id, title: r.title, slug: r.slug, excerpt: r.excerpt ?? '',
          content: r.content ?? '', category: r.category ?? 'عمومی',
          status: r.is_published ? 'published' : 'draft', views: r.views ?? 0,
          date: r.created_at ? new Date(r.created_at).toLocaleDateString('fa-IR') : '',
          seoScore: r.seo_score ?? 0, image: r.image ?? '', imageAlt: r.image_alt ?? '',
          tags: r.tags ?? [], focusKeyword: r.focus_keyword ?? '',
          metaTitle: r.meta_title ?? '', metaDesc: r.meta_description ?? '',
        })));
        setPosts(getBlogStore());
      })
      .catch((err) => console.warn('اتصال به API برقرار نشد؛ نمایش نوشته‌های محلی.', err));
  }, []);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const router = useRouter();

  const filtered = posts.filter(p =>
    (filter === 'all' || p.status === filter) &&
    (p.title.includes(search) || p.slug.includes(search))
  );

  const deletePost = (id: number) => {
    if (!confirm('حذف این نوشته؟')) return;
    const updated = posts.filter(p => p.id !== id);
    setPosts(updated);
    setBlogStore(updated);
  };

  const editPost = (id: number) => router.push(`/admin/blog/edit/${id}`);

  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">همه نوشته‌ها</h2><p className="text-sm text-gray-400 mt-0.5">{posts.length} نوشته</p></div>
        <Link href="/admin/blog/new" className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 w-fit"><PenSquare size={16} /> نوشته جدید</Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[{ k: 'all', l: 'همه', c: posts.length }, { k: 'published', l: 'منتشر', c: posts.filter(p => p.status === 'published').length }, { k: 'draft', l: 'پیش‌نویس', c: posts.filter(p => p.status === 'draft').length }].map(f => (
          <button key={f.k} onClick={() => setFilter(f.k)} className={`px-4 py-2 rounded-xl text-sm font-black border-2 transition-all ${filter === f.k ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-500 border-gray-100'}`}>{f.l} ({f.c})</button>
        ))}
        <div className="flex-1 min-w-[200px]"><div className="relative"><Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 pr-9 pl-4 text-sm outline-none focus:border-teal-400" /></div></div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-right text-xs text-gray-400 font-bold px-5 py-4">عنوان</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden md:table-cell">دسته</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden sm:table-cell">وضعیت</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden lg:table-cell">سئو</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4">بازدید</th>
              <th className="text-center text-xs text-gray-400 font-bold px-5 py-4">عملیات</th>
            </tr></thead>
            <tbody>
              {filtered.map(post => (
                <tr key={post.id} className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors group">
                  <td className="px-5 py-4"><p className="text-sm font-bold text-gray-800 line-clamp-1">{post.title}</p><p className="text-[11px] text-gray-400 mt-1" dir="ltr">/{post.slug}</p></td>
                  <td className="px-3 py-4 hidden md:table-cell"><span className="text-xs bg-teal-50 text-teal-700 font-bold px-2.5 py-1 rounded-lg">{post.category}</span></td>
                  <td className="px-3 py-4 hidden sm:table-cell"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusCfg[post.status]?.cls || ''}`}>{statusCfg[post.status]?.label || post.status}</span></td>
                  <td className="px-3 py-4 hidden lg:table-cell">
                    <div className="flex items-center gap-2"><div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${seoBg(post.seoScore)}`} style={{ width: `${post.seoScore}%` }} /></div><span className={`text-xs font-black ${seoColor(post.seoScore)}`}>{post.seoScore}</span></div>
                  </td>
                  <td className="px-3 py-4"><span className="text-sm font-bold text-gray-700 flex items-center gap-1"><Eye size={13} className="text-gray-400" />{post.views.toLocaleString('fa-IR')}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => editPost(post.id)} className="w-8 h-8 bg-teal-50 hover:bg-teal-100 rounded-lg flex items-center justify-center transition-colors" title="ویرایش"><Edit2 size={14} className="text-teal-600" /></button>
                      <button onClick={() => deletePost(post.id)} className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors" title="حذف"><Trash2 size={14} className="text-red-500" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="flex flex-col items-center py-16 text-gray-400"><FileText size={48} className="mb-3 opacity-20" /><p className="font-bold">نوشته‌ای یافت نشد</p></div>}
      </div>
    </div>
  );
}
