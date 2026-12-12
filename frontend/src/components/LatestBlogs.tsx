"use client";

import { useEffect, useState } from 'react';
import { Clock, ArrowLeft, Tag, BookOpen, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { blogPosts as fallbackBlogPosts, BlogPost } from '@/data';
import { api, mapApiBlogPost } from '@/lib/api';

export default function LatestBlogs() {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(fallbackBlogPosts);

  useEffect(() => {
    let cancelled = false;
    api.getBlogPosts(true)
      .then((posts) => {
        if (!cancelled && posts.length) setBlogPosts(posts.map(mapApiBlogPost));
      })
      .catch((err) => console.warn('اتصال به API برقرار نشد؛ نمایش مقالات محلی.', err));
    return () => { cancelled = true; };
  }, []);

  const latest = blogPosts.slice(0, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 mt-10">
      <div className="relative bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 overflow-hidden">

        {/* Yellow glow top-right */}
        <div className="absolute -top-10 -left-10 w-44 h-44 bg-yellow-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-teal-400/5 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between mb-6 relative">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center">
              <BookOpen size={20} className="text-teal-600" />
              {/* yellow dot */}
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white shadow-sm" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-gray-800 flex items-center gap-2">
                آخرین مطالب وبلاگ
                <Sparkles size={15} className="text-yellow-400" />
              </h2>
              <p className="text-gray-400 text-xs mt-0.5">اخبار و آموزش‌های دنیای موبایل</p>
            </div>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-1 text-sm text-teal-600 hover:text-yellow-500 font-semibold transition-colors"
          >
            همه مقالات
            <ArrowLeft size={16} />
          </Link>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative">
          {latest.map((post, idx) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug ?? post.id}`}
              className="group cursor-pointer rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1.5 transition-all bg-white"
            >
              <div className="h-36 sm:h-40 overflow-hidden relative">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute top-2.5 right-2.5">
                  <span className="bg-white/92 backdrop-blur-sm text-teal-700 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
                    <Tag size={9} />
                    {post.category}
                  </span>
                </div>
                {/* yellow accent number badge */}
                <div className="absolute bottom-2.5 left-2.5 w-7 h-7 bg-yellow-400 rounded-full flex items-center justify-center shadow-md shadow-yellow-400/40">
                  <span className="text-teal-900 text-[11px] font-black">{idx + 1}</span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 text-gray-400 text-[11px] mb-2">
                  <span className="flex items-center gap-1"><Clock size={11} />{post.readTime}</span>
                  <span>•</span>
                  <span>{post.date}</span>
                </div>
                <h3 className="font-bold text-gray-800 text-sm leading-6 line-clamp-2 group-hover:text-teal-700 transition-colors min-h-[48px]">
                  {post.title}
                </h3>
                <p className="text-gray-400 text-xs leading-5 line-clamp-2 mt-1.5 mb-3">{post.excerpt}</p>
                <span className="text-teal-600 text-xs font-bold flex items-center gap-1 group-hover:gap-2 group-hover:text-yellow-500 transition-all">
                  مطالعه <ArrowLeft size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
