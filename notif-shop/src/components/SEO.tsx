import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

const defaults = {
  siteName: 'فروشگاه نوتیف',
  title: 'نوتیف | فروشگاه تخصصی موبایل و لوازم جانبی در رشت',
  description: 'خرید گوشی موبایل، هندزفری، قاب، پاوربانک و لوازم جانبی اورجینال با ضمانت اصالت و بهترین قیمت در رشت. ارسال سریع.',
  keywords: 'نوتیف, فروشگاه موبایل رشت, لوازم جانبی, خرید گوشی, هندزفری, قاب گوشی',
  image: 'https://notif-shop.ir/images/og-cover.jpg',
  url: 'https://notif-shop.ir',
};

export default function SEO({ title, description, keywords, image, url, type = 'website' }: SEOProps) {
  const pageTitle = title ? `${title} | ${defaults.siteName}` : defaults.title;
  const pageDesc = description || defaults.description;
  const pageImage = image || defaults.image;
  const pageUrl = url || defaults.url;

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={pageDesc} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={pageUrl} />

      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDesc} />
      <meta property="og:image" content={pageImage} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:type" content={type} />

      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDesc} />
      <meta name="twitter:image" content={pageImage} />
    </Helmet>
  );
}
