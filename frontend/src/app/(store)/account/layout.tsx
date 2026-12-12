import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'حساب کاربری',
  description: 'حساب کاربری و سفارش‌های شما در فروشگاه نوتیف',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
