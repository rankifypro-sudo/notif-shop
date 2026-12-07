"use client";

import { useEffect, useState } from 'react';
import { Clock, ArrowLeft, Tag } from 'lucide-react';
import { blogPosts as fallbackBlogPosts, BlogPost } from '@/data';
import { api, mapApiBlogPost } from '@/lib/api';

export default function BlogPage() {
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-teal-700 via-teal-600 to-teal-800 rounded-3xl p-8 sm:p-12 mb-10 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-20 w-60 h-60 bg-white rounded-full blur-3xl" />
          <div className="absolute -bottom-10 right-10 w-72 h-72 bg-teal-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">وبلاگ نوتیف</h1>
          <p className="text-teal-100 text-sm sm:text-base max-w-lg mx-auto leading-7">
            آخرین اخبار، مقایسه محصولات، راهنمای خرید و آموزش‌های کاربردی دنیای موبایل و تکنولوژی
          </p>
        </div>
      </div>

      {/* Featured post */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-8 group cursor-pointer hover:shadow-lg transition-all">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="h-56 sm:h-64 lg:h-auto overflow-hidden">
            <img src={blogPosts[0].image} alt={blogPosts[0].title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-teal-50 text-teal-700 text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                <Tag size={12} />
                {blogPosts[0].category}
              </span>
              <span className="text-gray-400 text-xs flex items-center gap-1">
                <Clock size={12} />
                {blogPosts[0].readTime} مطالعه
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-800 mb-3 leading-9 group-hover:text-teal-700 transition-colors">
              {blogPosts[0].title}
            </h2>
            <p className="text-gray-500 text-sm leading-7 mb-4">{blogPosts[0].excerpt}</p>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-xs">{blogPosts[0].date}</span>
              <span className="text-teal-600 text-sm font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                ادامه مطلب <ArrowLeft size={16} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Blog grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.slice(1).map((post) => (
          <article key={post.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all">
            <div className="h-44 sm:h-48 overflow-hidden relative">
              <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-3 right-3">
                <span className="bg-white/90 backdrop-blur-sm text-teal-700 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                  <Tag size={10} />
                  {post.category}
                </span>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3 mb-2.5 text-gray-400 text-xs">
                <span className="flex items-center gap-1"><Clock size={12} />{post.readTime}</span>
                <span>{post.date}</span>
              </div>
              <h3 className="font-bold text-gray-800 leading-7 mb-2 line-clamp-2 group-hover:text-teal-700 transition-colors">
                {post.title}
              </h3>
              <p className="text-gray-500 text-sm leading-6 line-clamp-2 mb-3">{post.excerpt}</p>
              <span className="text-teal-600 text-sm font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                ادامه مطلب <ArrowLeft size={14} />
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
