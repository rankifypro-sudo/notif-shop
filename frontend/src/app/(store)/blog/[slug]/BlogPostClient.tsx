"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Clock, Tag, CalendarDays, Eye, ArrowRight, Loader2 } from 'lucide-react';
import { blogPosts as fallbackBlogPosts, BlogPost } from '@/data';
import { api, mapApiBlogPost } from '@/lib/api';
import Breadcrumb from '@/components/Breadcrumb';
import BlogSidebar from '@/components/BlogSidebar';

export default function BlogPostPage() {
  const params = useParams();
  const slug = String(params?.slug ?? '');

  const [post, setPost] = useState<BlogPost | null>(null);
  const [views, setViews] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    const fromFallback = () => {
      const match = fallbackBlogPosts.find((p) => String(p.id) === slug || p.slug === slug);
      if (match && !cancelled) setPost(match);
      else if (!cancelled) setNotFound(true);
    };

    const fetcher = /^\d+$/.test(slug) ? api.getBlogPostById(slug) : api.getBlogPost(slug);
    fetcher
      .then((row) => {
        if (cancelled) return;
        setPost(mapApiBlogPost(row));
        setViews(row.views ?? null);
      })
      .catch(() => { if (!cancelled) fromFallback(); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center gap-4 text-gray-400">
        <Loader2 className="animate-spin" size={36} />
        <p className="text-sm">در حال بارگذاری نوشته…</p>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <Breadcrumb items={[{ label: 'وبلاگ', href: '/blog' }, { label: 'نوشته یافت نشد' }]} />
        <p className="text-6xl font-black text-teal-100 mt-6">۴۰۴</p>
        <h1 className="text-xl font-black text-gray-700 mt-4">نوشته‌ای با این آدرس یافت نشد</h1>
        <Link href="/blog" className="inline-flex items-center gap-2 mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors">
          <ArrowRight size={16} />
          بازگشت به وبلاگ
        </Link>
      </div>
    );
  }

  const paragraphs = (post.content || '').split(/\n+/).filter(Boolean);

  return (
    <>
      <Breadcrumb items={[
        { label: 'وبلاگ', href: '/blog' },
        { label: post.title },
      ]} />

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <article className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="h-56 sm:h-80 overflow-hidden">
            <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
          </div>
          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-4 mb-4 text-gray-400 text-xs">
              <span className="bg-teal-50 text-teal-700 font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                <Tag size={12} />{post.category}
              </span>
              <span className="flex items-center gap-1"><CalendarDays size={14} />{post.date}</span>
              <span className="flex items-center gap-1"><Clock size={14} />{post.readTime} مطالعه</span>
              {views !== null && <span className="flex items-center gap-1"><Eye size={14} />{views.toLocaleString('fa-IR')} بازدید</span>}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-10 mb-4">{post.title}</h1>
            <p className="text-gray-500 leading-8 border-r-4 border-teal-500 pr-4 mb-6">{post.excerpt}</p>

            <div className="text-gray-700 text-[15px] leading-8 space-y-4">
              {paragraphs.length > 0
                ? paragraphs.map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)
                : <p className="whitespace-pre-line">{post.content}</p>}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
              <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-800 transition-colors">
                <ArrowRight size={16} />
                همهٔ نوشته‌ها
              </Link>
              <Link href="/products" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-teal-700 transition-colors">
                مشاهدهٔ محصولات نوتیف
              </Link>
            </div>
          </div>
        </article>

        <BlogSidebar />
      </div>
    </>
  );
}
