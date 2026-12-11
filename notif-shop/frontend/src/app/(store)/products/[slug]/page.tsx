import type { Metadata } from 'next';
import ProductDetailClient from './ProductDetailClient';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';
const SITE = 'https://notif-shop.ir';

async function fetchProduct(slug: string): Promise<Record<string, unknown> | null> {
  try {
    const r = await fetch(`${API}/api/v1/products/${encodeURIComponent(slug)}`, { next: { revalidate: 600 } });
    if (!r.ok) return null;
    return (await r.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await fetchProduct(slug);
  if (!p) {
    return { title: 'محصول', alternates: { canonical: `${SITE}/products/${slug}` } };
  }
  const name = String(p.name ?? 'محصول');
  const description = String(p.description || 'با ضمانت اصالت از فروشگاه نوتیف').slice(0, 160);
  const images = Array.isArray(p.gallery) && p.gallery.length
    ? String(p.gallery[0])
    : p.image
      ? String(p.image)
      : 'https://notif-shop.ir/images/og-cover.jpg';
  return {
    title: name,
    description,
    alternates: { canonical: `${SITE}/products/${slug}` },
    openGraph: {
      type: 'website',
      title: `${name} | نوتیف`,
      description,
      url: `${SITE}/products/${slug}`,
      images: [images],
    },
    twitter: { card: 'summary_large_image', title: `${name} | نوتیف`, description, images: [images] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await fetchProduct(slug);
  const jsonLd = p
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: String(p.name ?? ''),
        description: String(p.description ?? '').slice(0, 500),
        sku: p.id ? `NOTIF-${p.id}` : undefined,
        brand: p.brand ? { '@type': 'Brand', name: String(p.brand) } : { '@type': 'Brand', name: 'نوتیف' },
        aggregateRating:
          typeof p.rating === 'number' && p.rating > 0
            ? { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: Number(p.reviews_count) || 1 }
            : undefined,
        offers: {
          '@type': 'Offer',
          price: typeof p.price === 'number' ? p.price : Number(p.price) || 0,
          priceCurrency: 'IRR',
          availability: Number(p.stock) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: `${SITE}/products/${slug}`,
          seller: { '@type': 'Organization', name: 'فروشگاه نوتیف' },
        },
      }
    : null;
  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <ProductDetailClient />
    </>
  );
}
