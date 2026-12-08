'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, FolderOpen, Newspaper, ChevronLeft } from 'lucide-react';
import { api, mapApiBlogPost, ApiBlogCategory } from '@/lib/api';
import type { BlogPost } from '@/data';
import { blogPosts as fallbackPosts } from '@/data';

/**
 * سایدبار وبلاگ — جستجو + دسته‌بندی‌ها + تازه‌ترین نوشته‌ها (همهٔ لینک‌ها واقعی).
 */
export default function BlogSidebar({ posts, currentCategory }: { posts?: BlogPost[]; currentCategory?: string }) {
  const [categories, setCategories] = useState<ApiBlogCategory[]>([]);
  const [recent, setRecent] = useState<BlogPost[]>((posts ?? fallbackPosts).slice(0, 4));
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.getBlogCategories()
      .then((cats) => { if (!cancelled) setCategories(cats); })
      .catch(() => { /* دسته‌بندی اختیاری است */ });
    if (!posts) {
      api.getBlogPosts(true)
        .then((rows) => { if (!cancelled && rows.length) setRecent(rows.map(mapApiBlogPost).slice(0, 4)); })
        .catch(() => { });
    }
    return () => { cancelled = true; };
  }, [posts]);

  useEffect(() => {
    if (posts) setRecent(posts.slice(0, 4));
  }, [posts]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    window.location.href = q ? `/blog?search=${encodeURIComponent(q)}` : '/blog';
  };

  return (
    <aside className="space-y-6">
      {/* جستجو */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-black text-gray-800 mb-3 flex items-center gap-2 text-sm">
          <Search size={16} className="text-teal-600" />
          جستجو در وبلاگ
        </h3>
        <form onSubmit={submitSearch} className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="کلیدواژهٔ مورد نظر…"
            className="w-full border border-gray-200 rounded-xl pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50"
          />
          <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </form>
      </div>

      {/* دسته‌بندی‌ها */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-black text-gray-800 mb-3 flex items-center gap-2 text-sm">
          <FolderOpen size={16} className="text-teal-600" />
          دسته‌بندی‌ها
        </h3>
        {categories.length > 0 ? (
          <ul className="divide-y divide-gray-50">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/blog?category=${encodeURIComponent(cat.name)}`}
                  className={`flex items-center justify-between py-2.5 text-sm transition-colors group ${
                    currentCategory === cat.name ? 'text-teal-700 font-bold' : 'text-gray-600 hover:text-teal-700'
                  }`}
                >
                  <span>{cat.name}</span>
                  <ChevronLeft size={14} className="text-gray-300 group-hover:text-teal-500 group-hover:-translate-x-0.5 transition-all" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-400">دسته‌بندی ثبت نشده است.</p>
        )}
      </div>

      {/* تازه‌ترین نوشته‌ها */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-black text-gray-800 mb-3 flex items-center gap-2 text-sm">
          <Newspaper size={16} className="text-teal-600" />
          تازه‌ترین نوشته‌ها
        </h3>
        <ul className="space-y-3">
          {recent.map((post) => (
            <li key={post.id}>
              <Link href={`/blog/${post.slug ?? post.id}`} className="flex items-center gap-3 group">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-16 h-12 rounded-lg object-cover shrink-0 border border-gray-100"
                />
                <span className="text-xs text-gray-600 leading-5 line-clamp-2 group-hover:text-teal-700 transition-colors">
                  {post.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
