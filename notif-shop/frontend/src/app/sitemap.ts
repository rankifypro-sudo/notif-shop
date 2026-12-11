import type { MetadataRoute } from 'next';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';
const SITE = 'https://notif-shop.ir';

async function fetchProducts(): Promise<{ slug: string; updated_at?: string }[]> {
  try {
    const r = await fetch(`${API}/api/v1/products?limit=1000`, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const data = await r.json();
    const items: unknown[] = Array.isArray(data) ? data : (data.items ?? data.results ?? []);
    return items
      .map((p) => {
        const o = p as Record<string, unknown>;
        return { slug: String(o.slug ?? ''), updated_at: o.updated_at ? String(o.updated_at) : undefined };
      })
      .filter((p) => p.slug);
  } catch {
    return [];
  }
}

async function fetchPosts(): Promise<{ slug: string; updated_at?: string }[]> {
  try {
    const r = await fetch(`${API}/api/v1/blog/posts?limit=1000`, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const data = await r.json();
    const items: unknown[] = Array.isArray(data) ? data : (data.items ?? data.results ?? []);
    return items
      .map((p) => {
        const o = p as Record<string, unknown>;
        return { slug: String(o.slug ?? ''), updated_at: (o.updated_at ?? o.created_at) ? String(o.updated_at ?? o.created_at) : undefined };
      })
      .filter((p) => p.slug);
  } catch {
    return [];
  }
}

async function fetchCategories(): Promise<{ slug: string }[]> {
  try {
    const r = await fetch(`${API}/api/v1/categories`, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const data = await r.json();
    const items: unknown[] = Array.isArray(data) ? data : (data.items ?? data.results ?? []);
    return items
      .map((c) => ({ slug: String((c as Record<string, unknown>).slug ?? '') }))
      .filter((c) => c.slug);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/products`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const [products, posts, categories] = await Promise.all([fetchProducts(), fetchPosts(), fetchCategories()]);

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE}/category/${c.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE}/products/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${SITE}/blog/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...postRoutes];
}
