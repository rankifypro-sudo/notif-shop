import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ApiCategory } from '@/lib/api';
import CategoryClient from './CategoryClient';
import { jsonLdScript } from '@/lib/jsonLd';
import AdminSchemas from '@/components/AdminSchemas';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';
const SITE = 'https://notif-shop.ir';

export const revalidate = 600;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const r = await fetch(`${API}/api/v1/categories`, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const data = await r.json();
    const items: unknown[] = Array.isArray(data) ? data : (data.items ?? data.results ?? []);
    return items
      .map((c) => String((c as Record<string, unknown>).slug ?? ''))
      .filter(Boolean)
      .map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

async function fetchCategory(slug: string): Promise<ApiCategory | null> {
  try {
    const r = await fetch(`${API}/api/v1/categories/${encodeURIComponent(slug)}`, { next: { revalidate: 600 } });
    if (!r.ok) return null;
    return (await r.json()) as ApiCategory;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await fetchCategory(slug);
  if (!c) {
    return { title: 'دسته‌بندی', alternates: { canonical: `${SITE}/category/${slug}` } };
  }
  const name = String(c.name ?? 'دسته‌بندی');
  const title = c.meta_title?.trim() ? c.meta_title.trim() : `خرید ${name}`;
  const description = (c.meta_description?.trim()
    ? c.meta_description.trim()
    : `بهترین قیمت ${name} اورجینال با ضمانت اصالت و ارسال سریع در نوتیف — فروشگاه آنلاین موبایل و لوازم جانبی`
  ).slice(0, 160);
  const url = `${SITE}/category/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title: `${title} | نوتیف`,
      description,
      url,
      images: ['https://notif-shop.ir/images/og-cover.jpg'],
    },
    twitter: { card: 'summary_large_image', title: `${title} | نوتیف`, description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await fetchCategory(slug);
  if (!c) notFound();

  const name = String(c.name);
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name,
      url: `${SITE}/category/${slug}`,
      description: c.meta_description ?? undefined,
      isPartOf: { '@type': 'WebSite', name: 'نوتیف', url: SITE },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'فروشگاه', item: `${SITE}/products` },
        { '@type': 'ListItem', position: 3, name },
      ],
    },
  ];

  return (
    <>
      {jsonLd.map((obj, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(obj) }} />
      ))}
      <AdminSchemas location="category" />
      <CategoryClient slug={slug} name={name} description={c.meta_description ?? null} />
    </>
  );
}
