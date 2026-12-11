import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'بلاگ', template: '%s | نوتیف' },
  description: 'مقالات و راهنماهای خرید گوشی و لوازم جانبی — از کارشناسان فروشگاه نوتیف',
  alternates: { canonical: 'https://notif-shop.ir/blog' },
  openGraph: {
    title: 'بلاگ | نوتیف',
    description: 'مقالات و راهنماهای خرید گوشی و لوازم جانبی — از کارشناسان فروشگاه نوتیف',
    url: 'https://notif-shop.ir/blog',
    images: ['https://notif-shop.ir/images/og-cover.jpg'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
