import type { Metadata } from 'next';
import BlogPostClient from './BlogPostClient';
import { jsonLdScript } from '@/lib/jsonLd';
import AdminSchemas from '@/components/AdminSchemas';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';
const SITE = 'https://notif-shop.ir';

async function fetchPost(slug: string): Promise<Record<string, unknown> | null> {
  try {
    const r = await fetch(`${API}/api/v1/blog/posts/slug/${encodeURIComponent(slug)}?count_view=0`, { next: { revalidate: 600 } });
    if (!r.ok) return null;
    return (await r.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) {
    return { title: 'مقاله', alternates: { canonical: `${SITE}/blog/${slug}` } };
  }
  const title = String(post.title ?? 'مقاله');
  const description = String(post.excerpt || 'از وبلاگ فروشگاه نوتیف').slice(0, 160);
  const image = post.image ? String(post.image) : 'https://notif-shop.ir/images/og-cover.jpg';
  return {
    title,
    description,
    alternates: { canonical: `${SITE}/blog/${slug}` },
    openGraph: {
      type: 'article',
      title: `${title} | نوتیف`,
      description,
      url: `${SITE}/blog/${slug}`,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: `${title} | نوتیف`, description, images: [image] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await fetchPost(slug);
  const jsonLd = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: String(post.title ?? ''),
        description: String(post.excerpt ?? '').slice(0, 300),
        image: post.image ? [String(post.image)] : undefined,
        datePublished: post.created_at ? String(post.created_at) : undefined,
        dateModified: String(post.updated_at ?? post.created_at ?? '') || undefined,
        inLanguage: 'fa',
        author: { '@type': 'Organization', name: 'فروشگاه نوتیف' },
        publisher: { '@type': 'Organization', name: 'فروشگاه نوتیف', url: SITE },
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/blog/${slug}` },
      }
    : null;
  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      )}
      <AdminSchemas location="blog_post" />
      <BlogPostClient />
    </>
  );
}
