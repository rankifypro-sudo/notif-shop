import type { Metadata, Viewport } from 'next';
import ScrollToTop from '@/components/ScrollToTop';
import { jsonLdScript } from '@/lib/jsonLd';
import AdminSchemas from '@/components/AdminSchemas';
import { getSiteNoIndex } from '@/lib/siteSettings';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  // وقتی ادمین «پنهان‌سازی کل سایت از موتورهای جستجو» را روشن کرده باشد
  // همهٔ صفحات با noindex, nofollow سرو می‌شوند
  const noindex = await getSiteNoIndex();
  return {
  metadataBase: new URL('https://notif-shop.ir'),
  title: {
    default: 'نوتیف | فروشگاه تخصصی موبایل و لوازم جانبی در رشت',
    template: '%s | نوتیف',
  },
  description:
    'فروشگاه نوتیف - خرید گوشی موبایل، هندزفری، قاب، پاوربانک، شارژر و لوازم جانبی اورجینال با ضمانت اصالت و بهترین قیمت در رشت. ارسال سریع و رایگان.',
  keywords:
    'نوتیف, فروشگاه موبایل رشت, لوازم جانبی موبایل, خرید گوشی, هندزفری, قاب گوشی, پاوربانک, شارژر, ساعت هوشمند, notif',
  authors: [{ name: 'نوتیف - طراحی شاهین بهزاد veroweb.ir' }],
  robots: noindex
    ? {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false, noimageindex: true },
      }
    : {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
  alternates: {
    canonical: 'https://notif-shop.ir/',
  },
  openGraph: {
    type: 'website',
    url: 'https://notif-shop.ir/',
    title: 'نوتیف | فروشگاه تخصصی موبایل و لوازم جانبی',
    description:
      'خرید گوشی موبایل، هندزفری، قاب و لوازم جانبی اورجینال با ضمانت اصالت و بهترین قیمت در رشت',
    images: ['https://notif-shop.ir/images/og-cover.jpg'],
    locale: 'fa_IR',
    siteName: 'فروشگاه نوتیف',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'نوتیف | فروشگاه تخصصی موبایل و لوازم جانبی',
    description:
      'خرید گوشی موبایل، هندزفری، قاب و لوازم جانبی اورجینال با ضمانت اصالت و بهترین قیمت در رشت',
    images: ['https://notif-shop.ir/images/og-cover.jpg'],
  },
  other: {
    'geo.region': 'IR-26',
    'geo.placename': 'Rasht',
  },
  };
}

export const viewport: Viewport = {
  themeColor: '#008B72',
  width: 'device-width',
  initialScale: 1,
};

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MobilePhoneStore',
  name: 'فروشگاه نوتیف',
  alternateName: 'Notif Store',
  url: 'https://notif-shop.ir',
  telephone: '+980902748429',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'حمیدیان، خیابان جمهوری، نبش کوچه ایثار، پلاک ۲۳، طبقه همکف',
    addressLocality: 'رشت',
    addressRegion: 'گیلان',
    addressCountry: 'IR',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 37.2808,
    longitude: 49.5832,
  },
  openingHours: ['Sa-We 09:00-21:00', 'Th 09:00-18:00'],
  priceRange: '$$',
  image: 'https://notif-shop.ir/images/og-cover.jpg',
  description: 'فروشگاه تخصصی موبایل و لوازم جانبی اورجینال با ضمانت اصالت در رشت',
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'فروشگاه نوتیف',
  url: 'https://notif-shop.ir',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://notif-shop.ir/search?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
};

// اسکیماهای ادمین‌سازِ «سئو تکنیکال» هر ۵ دقیقه تازه می‌شوند
export const revalidate = 300;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
        />
        <AdminSchemas location="website" />
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
