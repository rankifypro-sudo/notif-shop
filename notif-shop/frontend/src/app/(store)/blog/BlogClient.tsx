"use client";



import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Clock, ArrowLeft, Tag, Eye } from 'lucide-react';
import { toFaDigits } from '@/lib/jalali';
import { blogPosts as fallbackBlogPosts, BlogPost } from '@/data';
import { api, mapApiBlogPost } from '@/lib/api';
import Breadcrumb from '@/components/Breadcrumb';
import Pagination from '@/components/Pagination';
import BlogSidebar from '@/components/BlogSidebar';

const PAGE_SIZE = 6;

function BlogListContent() {
  const searchParams = useSearchParams();
  const search = (searchParams?.get('search') ?? '').trim();
  const category = (searchParams?.get('category') ?? '').trim();

  const [allPosts, setAllPosts] = useState<BlogPost[]>(fallbackBlogPosts);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.getBlogPosts(true)
      .then((posts) => { if (!cancelled && posts.length) setAllPosts(posts.map(mapApiBlogPost)); })
      .catch((err) => console.warn('اتصال به API برقرار نشد؛ نمایش مقالات محلی.', err))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    let rows = allPosts;
    if (category) rows = rows.filter((p) => p.category === category);
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((p) =>
        [p.title, p.excerpt, p.category, p.content].join(' ').toLowerCase().includes(q));
    }
    return rows;
  }, [allPosts, search, category]);

  const featured = filtered[0];
  const rest = filtered.slice(1);
  const pages = Math.max(1, Math.ceil(rest.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const pageItems = rest.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, category]);

  const postHref = (p: BlogPost) => `/blog/${p.slug ?? p.id}`;

  return (
    <>
      <Breadcrumb items={[
        { label: 'وبلاگ', href: '/blog' },
        ...(search ? [{ label: `جستجو: ${search}` }] : category ? [{ label: category }] : []),
      ]} />

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 pt-4">
        <div className="relative bg-gradient-to-br from-teal-700 via-teal-600 to-teal-800 rounded-3xl p-8 sm:p-12 overflow-hidden">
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
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <div>
          {(search || category) && (
            <p className="text-sm text-gray-500 mb-4">
              {search && <>نتیجهٔ جستجوی «<span className="font-bold text-teal-700">{search}</span>»: </>}
              {category && <>دستهٔ «<span className="font-bold text-teal-700">{category}</span>»: </>}
              <span className="font-bold">{filtered.length} نوشته</span>
              <Link href="/blog" className="text-teal-600 hover:text-teal-800 mr-3 text-xs underline">پاک‌سازی فیلتر</Link>
            </p>
          )}

          {/* Featured post */}
          {featured && (
            <Link
              href={postHref(featured)}
              className="block bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-8 group cursor-pointer hover:shadow-lg transition-all"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="h-56 sm:h-64 lg:h-full overflow-hidden">
                  <img src={featured.image} alt={featured.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-6 sm:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="bg-teal-50 text-teal-700 text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                      <Tag size={12} />
                      {featured.category}
                    </span>
                    <span className="text-gray-400 text-xs flex items-center gap-1">
                      <Clock size={12} />
                      {featured.readTime} مطالعه
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-800 mb-3 leading-9 group-hover:text-teal-700 transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-gray-500 text-sm leading-7 mb-4">{featured.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-xs">{featured.date}</span>
                    <span className="text-teal-600 text-sm font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                      ادامه مطلب <ArrowLeft size={16} />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Blog grid */}
          {pageItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {pageItems.map((post) => (
                <Link
                  key={post.id}
                  href={postHref(post)}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all"
                >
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
                      <span className="flex items-center gap-1 mr-auto text-teal-700 font-bold tabular-nums" title="بازدیدهای این نوشته">
                        <Eye size={12} />{toFaDigits(post.views ?? 0)} بازدید
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-800 leading-7 mb-2 line-clamp-2 group-hover:text-teal-700 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-6 line-clamp-2 mb-3">{post.excerpt}</p>
                    <span className="text-teal-600 text-sm font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                      ادامه مطلب <ArrowLeft size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            !loading && (
              <div className="text-center py-16 text-gray-400 text-sm">نوشته‌ای با این مشخصات یافت نشد.</div>
            )
          )}

          {/* پجینیشن */}
          <Pagination page={safePage} pages={pages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </div>

        {/* سایدبار */}
        <BlogSidebar posts={allPosts} currentCategory={category || undefined} />
      </div>
    </>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-24 text-center text-gray-400">در حال بارگذاری…</div>}>
      <BlogListContent />
    </Suspense>
  );
}
