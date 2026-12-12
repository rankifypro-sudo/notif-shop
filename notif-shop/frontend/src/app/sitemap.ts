import type { MetadataRoute } from 'next';
import { getSiteNoIndex } from '@/lib/siteSettings';

/**
 * نقشهٔ سایت — کاملاً داینامیک:
 * هر محصول/مقاله/دسته‌ای که الان در دیتابیس است (و در آینده اضافه می‌شود)
 * از /api/v1/seo/sitemap-data خوانده و خودکار وارد می‌شود — بدون نیاز به تغییر کد.
 * علاوه بر آن: مسیرهای ثابتی که وجود دارند + مسیرهای اضافه‌ای که ادمین در
 * «سئو تکنیکال» ثبت کرده + (در آینده) هر نوع محتوای جدید همین‌طور خودکار می‌آید.
 */
export const dynamic = 'force-dynamic';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';
const SITE = 'https://notif-shop.ir';

// مسیرهای ایستا که همیشه در نقشه هستند (صفحات استاتیک فرانت)
const STATIC_ROUTES: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
  { path: '', changeFrequency: 'daily', priority: 1 },
  { path: '/products', changeFrequency: 'daily', priority: 0.9 },
  { path: '/blog', changeFrequency: 'daily', priority: 0.7 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
];

interface SitemapData {
  products?: Array<{ slug: string; lastmod?: string | null }>;
  posts?: Array<{ slug: string; lastmod?: string | null }>;
  categories?: Array<{ slug: string }>;
}

interface PublicSeo {
  sitemap_extra?: string[];
}

// داده‌های حجیم (محصولات/مقالات) ساعتی کش می‌شوند؛
// مسیرهای اضافه‌ای که ادمین ثبت می‌کند همیشه تازه هستند
async function fetchJson<T>(path: string, revalidate = 3600): Promise<T | null> {
  try {
    const r = await fetch(`${API}/api/v1${path}`, { next: { revalidate } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

function toDate(value: string | null | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // وقتی ادمین «پنهان‌سازی از موتورهای جستجو» را روشن کرده، نقشهٔ سایت هم خالی سرو می‌شود
  if (await getSiteNoIndex()) return [];
  const now = new Date();
  const [data, pub] = await Promise.all([
    fetchJson<SitemapData>('/seo/sitemap-data'),
    fetchJson<PublicSeo>('/seo/public', 60),
  ]);

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  if (data) {
    for (const p of data.products ?? []) {
      entries.push({
        url: `${SITE}/products/${p.slug}`,
        lastModified: toDate(p.lastmod, now),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
    for (const c of data.categories ?? []) {
      entries.push({
        url: `${SITE}/category/${c.slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.85,
      });
    }
    for (const p of data.posts ?? []) {
      entries.push({
        url: `${SITE}/blog/${p.slug}`,
        lastModified: toDate(p.lastmod, now),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  // مسیرهای اضافه‌ای که ادمین در پنل «سئو تکنیکال» ثبت کرده
  const seen = new Set(entries.map((e) => e.url));
  for (const raw of pub?.sitemap_extra ?? []) {
    const path = String(raw).trim();
    if (!path.startsWith('/')) continue;
    const url = `${SITE}${path}`;
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({ url, lastModified: now, changeFrequency: 'weekly', priority: 0.5 });
  }

  return entries;
}
