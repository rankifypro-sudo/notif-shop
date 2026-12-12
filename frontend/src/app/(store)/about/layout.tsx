import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'درباره ما',
  description: 'فروشگاه تخصصی موبایل و لوازم جانبی در رشت — کیستیم، چه می‌کنیم و چرا نوتیف',
  alternates: { canonical: 'https://notif-shop.ir/about' },
  openGraph: {
    title: 'درباره ما | نوتیف',
    description: 'فروشگاه تخصصی موبایل و لوازم جانبی در رشت — کیستیم، چه می‌کنیم و چرا نوتیف',
    url: 'https://notif-shop.ir/about',
    images: ['https://notif-shop.ir/images/og-cover.jpg'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
