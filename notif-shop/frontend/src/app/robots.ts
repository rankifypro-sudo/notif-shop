import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/cart', '/favorites', '/account', '/api/'],
      },
    ],
    sitemap: 'https://notif-shop.ir/sitemap.xml',
    host: 'https://notif-shop.ir',
  };
}
