import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'تماس با ما',
  description: 'آدرس، تلفن، نقشهٔ گوگل‌مپ و ساعات کاری فروشگاه نوتیف در رشت',
  alternates: { canonical: 'https://notif-shop.ir/contact' },
  openGraph: {
    title: 'تماس با ما | نوتیف',
    description: 'آدرس، تلفن، نقشهٔ گوگل‌مپ و ساعات کاری فروشگاه نوتیف در رشت',
    url: 'https://notif-shop.ir/contact',
    images: ['https://notif-shop.ir/images/og-cover.jpg'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
