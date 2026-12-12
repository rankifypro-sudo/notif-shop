export interface Product {
  id: number;
  slug?: string;
  name: string;
  category: string;
  categorySlug?: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  likes?: number;
  image: string;
  badge?: string;
  discount?: number;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  count: number;
}

export const categories: Category[] = [
  { id: 1, name: 'موبایل', icon: 'mobile', count: 45 },
  { id: 2, name: 'قاب و گلس', icon: 'case', count: 120 },
  { id: 3, name: 'هندزفری', icon: 'headphone', count: 65 },
  { id: 4, name: 'پاوربانک', icon: 'powerbank', count: 30 },
  { id: 5, name: 'شارژر و کابل', icon: 'charger', count: 85 },
  { id: 6, name: 'ساعت هوشمند', icon: 'watch', count: 25 },
  { id: 7, name: 'لوازم گیمینگ', icon: 'gaming', count: 40 },
  { id: 8, name: 'اسپیکر', icon: 'speaker', count: 35 },
];

export const products: Product[] = [
  {
    id: 1,
    name: 'گوشی موبایل iPhone 15 Pro',
    category: 'موبایل',
    price: 61090000,
    originalPrice: 65000000,
    rating: 4.8,
    reviews: 234,
    image: 'https://images.pexels.com/photos/14979020/pexels-photo-14979020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'پرفروش',
    discount: 6,
  },
  {
    id: 2,
    name: 'هندزفری بیسیم Airpods Pro 2',
    category: 'هندزفری',
    price: 12550000,
    originalPrice: 14000000,
    rating: 4.9,
    reviews: 189,
    image: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'جدید',
    discount: 10,
  },
  {
    id: 3,
    name: 'پاوربانک ۲۰۰۰۰mAh',
    category: 'پاوربانک',
    price: 2041000,
    originalPrice: 2500000,
    rating: 4.7,
    reviews: 156,
    image: 'https://images.pexels.com/photos/6296911/pexels-photo-6296911.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 18,
  },
  {
    id: 4,
    name: 'قاب سیلیکونی iPhone',
    category: 'قاب و گلس',
    price: 691000,
    originalPrice: 850000,
    rating: 4.6,
    reviews: 312,
    image: 'https://images.pexels.com/photos/1670768/pexels-photo-1670768.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'تخفیف ویژه',
    discount: 19,
  },
  {
    id: 5,
    name: 'ساعت هوشمند سری ۹',
    category: 'ساعت هوشمند',
    price: 18500000,
    originalPrice: 21000000,
    rating: 4.8,
    reviews: 98,
    image: 'https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'جدید',
    discount: 12,
  },
  {
    id: 6,
    name: 'اسپیکر بلوتوثی JBL',
    category: 'اسپیکر',
    price: 3250000,
    originalPrice: 3800000,
    rating: 4.5,
    reviews: 76,
    image: 'https://images.pexels.com/photos/4917455/pexels-photo-4917455.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 14,
  },
  {
    id: 7,
    name: 'دسته بازی بیسیم',
    category: 'لوازم گیمینگ',
    price: 1890000,
    originalPrice: 2200000,
    rating: 4.4,
    reviews: 65,
    image: 'https://images.pexels.com/photos/4714924/pexels-photo-4714924.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 14,
  },
  {
    id: 8,
    name: 'کابل شارژ تایپ سی',
    category: 'شارژر و کابل',
    price: 289000,
    originalPrice: 350000,
    rating: 4.3,
    reviews: 423,
    image: 'https://images.pexels.com/photos/12671356/pexels-photo-12671356.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 17,
  },
];

export const newProducts: Product[] = [
  {
    id: 9,
    name: 'گوشی Samsung Galaxy S24 Ultra',
    category: 'موبایل',
    price: 55900000,
    originalPrice: 59000000,
    rating: 4.9,
    reviews: 167,
    image: 'https://images.pexels.com/photos/18311092/pexels-photo-18311092.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'جدیدترین',
    discount: 5,
  },
  {
    id: 10,
    name: 'گلس محافظ صفحه',
    category: 'قاب و گلس',
    price: 195000,
    originalPrice: 250000,
    rating: 4.5,
    reviews: 540,
    image: 'https://images.pexels.com/photos/7742506/pexels-photo-7742506.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 22,
  },
  {
    id: 11,
    name: 'شارژر دیواری فست شارژ',
    category: 'شارژر و کابل',
    price: 489000,
    originalPrice: 600000,
    rating: 4.6,
    reviews: 198,
    image: 'https://images.pexels.com/photos/4072683/pexels-photo-4072683.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 19,
  },
  {
    id: 12,
    name: 'ساعت هوشمند اپل',
    category: 'ساعت هوشمند',
    price: 22500000,
    originalPrice: 25000000,
    rating: 4.9,
    reviews: 87,
    image: 'https://images.pexels.com/photos/31406895/pexels-photo-31406895.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'ویژه',
    discount: 10,
  },
  {
    id: 13,
    name: 'اسپیکر قابل حمل',
    category: 'اسپیکر',
    price: 1750000,
    originalPrice: 2100000,
    rating: 4.3,
    reviews: 54,
    image: 'https://images.pexels.com/photos/4171746/pexels-photo-4171746.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 17,
  },
  {
    id: 14,
    name: 'قاب ضد ضربه',
    category: 'قاب و گلس',
    price: 450000,
    originalPrice: 550000,
    rating: 4.4,
    reviews: 265,
    image: 'https://images.pexels.com/photos/7360460/pexels-photo-7360460.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 18,
  },
  {
    id: 15,
    name: 'پاوربانک مگنتی',
    category: 'پاوربانک',
    price: 3100000,
    originalPrice: 3600000,
    rating: 4.7,
    reviews: 112,
    image: 'https://images.pexels.com/photos/14706040/pexels-photo-14706040.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    badge: 'محبوب',
    discount: 14,
  },
  {
    id: 16,
    name: 'دسته بازی موبایل',
    category: 'لوازم گیمینگ',
    price: 950000,
    originalPrice: 1200000,
    rating: 4.2,
    reviews: 89,
    image: 'https://images.pexels.com/photos/3945662/pexels-photo-3945662.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    discount: 21,
  },
];

export const heroSlides = [
  {
    id: 1,
    title: 'نسل جدید موبایل‌ها در نوتیف',
    subtitle: 'خرید مطمئن با ضمانت اصالت و بهترین قیمت',
    cta: 'خرید موبایل',
    image: '/images/hero-mobile.jpg',
    bgColor: 'from-teal-700 to-teal-900',
  },
  {
    id: 2,
    title: 'لوازم جانبی اورجینال',
    subtitle: 'بهترین برندها با گارانتی معتبر',
    cta: 'مشاهده محصولات',
    image: '/images/hero-accessories.jpg',
    bgColor: 'from-teal-800 to-teal-600',
  },
  {
    id: 3,
    title: 'هندزفری بی‌سیم',
    subtitle: 'صدای شفاف، آزادی کامل',
    cta: 'خرید هندزفری',
    image: '/images/hero-earbuds.jpg',
    bgColor: 'from-teal-600 to-teal-800',
  },
];

export interface BlogPost {
  id: number;
  slug?: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  category: string;
  readTime: string;
  content: string;
  views?: number;
}

export interface FAQ {
  id: number;
  question: string;
  answer: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    title: 'راهنمای خرید بهترین گوشی موبایل در سال ۱۴۰۴',
    excerpt: 'با توجه به تنوع زیاد گوشی‌های موجود در بازار، انتخاب بهترین گزینه کار ساده‌ای نیست. در این مقاله بهترین گوشی‌ها را معرفی می‌کنیم.',
    image: 'https://images.pexels.com/photos/18311092/pexels-photo-18311092.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    date: '۱۵ آبان ۱۴۰۴',
    category: 'راهنمای خرید',
    readTime: '۸ دقیقه',
    content: 'خرید گوشی موبایل یکی از مهم‌ترین تصمیم‌هایی است که می‌تونید بگیرید. در این مقاله ما بهترین گوشی‌های سال ۱۴۰۴ رو از نظر دوربین، باتری، پردازنده و قیمت بررسی می‌کنیم. آیفون ۱۵ پرو مکس با دوربین ۴۸ مگاپیکسلی و چیپ A17 Pro همچنان یکی از بهترین انتخاب‌هاست. سامسونگ گلکسی S24 اولترا هم با قلم S Pen و هوش مصنوعی Galaxy AI گزینه فوق‌العاده‌ای محسوب میشه.',
  },
  {
    id: 2,
    title: 'مقایسه ایرپاد پرو ۲ با سامسونگ گلکسی بادز ۳ پرو',
    excerpt: 'دو تا از بهترین هندزفری‌های بی‌سیم بازار رو با هم مقایسه کردیم. کدوم ارزش خرید بیشتری داره؟',
    image: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    date: '۱۰ آبان ۱۴۰۴',
    category: 'مقایسه',
    readTime: '۶ دقیقه',
    content: 'هندزفری بی‌سیم یکی از ضروری‌ترین لوازم جانبی محسوب میشه. ایرپاد پرو ۲ با قابلیت نویز کنسلینگ فعال و صدای فضایی، تجربه صوتی عالی ارائه میده. از طرفی گلکسی بادز ۳ پرو هم با درایورهای دینامیک و حالت ۳۶۰ Audio رقابت سختی رو ایجاد کرده.',
  },
  {
    id: 3,
    title: 'چرا پاوربانک برای سفر ضروری است؟',
    excerpt: 'اگه اهل سفر هستید، پاوربانک یکی از مهم‌ترین وسایلیه که باید همراهتون باشه. بهترین پاوربانک‌ها رو معرفی می‌کنیم.',
    image: 'https://images.pexels.com/photos/6296911/pexels-photo-6296911.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    date: '۵ آبان ۱۴۰۴',
    category: 'معرفی محصول',
    readTime: '۵ دقیقه',
    content: 'در سفر، باتری گوشی اولین چیزیه که شما رو ناامید می‌کنه. یک پاوربانک خوب با ظرفیت ۲۰۰۰۰ میلی‌آمپر ساعت می‌تونه گوشی شما رو ۴ تا ۵ بار شارژ کنه. برندهایی مثل Anker و Baseus بهترین کیفیت رو دارن.',
  },
  {
    id: 4,
    title: 'بهترین قاب‌های محافظ برای آیفون ۱۵',
    excerpt: 'گوشی آیفون ۱۵ خریدید؟ حتماً باید یه قاب محافظ مناسب براش تهیه کنید. ما بهترین گزینه‌ها رو معرفی می‌کنیم.',
    image: 'https://images.pexels.com/photos/1670768/pexels-photo-1670768.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    date: '۱ آبان ۱۴۰۴',
    category: 'لوازم جانبی',
    readTime: '۴ دقیقه',
    content: 'قاب محافظ نه تنها گوشی شما رو از ضربه محافظت می‌کنه بلکه می‌تونه استایل خاصی هم بهش بده. قاب‌های سیلیکونی اپل، قاب‌های ضد ضربه Spigen و قاب‌های چرمی Nomad از بهترین انتخاب‌ها هستن.',
  },
  {
    id: 5,
    title: 'ساعت هوشمند یا دستبند سلامت؟ کدوم رو بخریم؟',
    excerpt: 'تفاوت ساعت هوشمند با دستبند سلامت چیه و کدوم برای شما مناسب‌تره؟ در این مقاله کامل بررسی می‌کنیم.',
    image: 'https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    date: '۲۸ مهر ۱۴۰۴',
    category: 'مقایسه',
    readTime: '۷ دقیقه',
    content: 'ساعت‌های هوشمند امکانات بیشتری مثل نصب اپلیکیشن، پاسخ به تماس و GPS دارن ولی گرون‌ترن. دستبندهای سلامت برای کسایی که فقط ورزش و سلامتشون مهمه، گزینه اقتصادی‌تری هستن.',
  },
  {
    id: 6,
    title: 'آموزش نگهداری صحیح از باتری گوشی',
    excerpt: 'باتری گوشیت زود خالی میشه؟ با این ترفندهای ساده عمر باتری گوشیت رو چند برابر کن.',
    image: 'https://images.pexels.com/photos/14706040/pexels-photo-14706040.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    date: '۲۵ مهر ۱۴۰۴',
    category: 'آموزش',
    readTime: '۳ دقیقه',
    content: 'نگهداری صحیح از باتری گوشی می‌تونه عمر اون رو تا ۲ برابر افزایش بده. شارژ بین ۲۰ تا ۸۰ درصد، استفاده از شارژر اصلی و اجتناب از حرارت بالا مهم‌ترین نکات هستن.',
  },
];

export const faqs: FAQ[] = [
  {
    id: 1,
    question: 'آیا محصولات نوتیف اصل هستند؟',
    answer: 'بله، تمامی محصولات فروشگاه نوتیف دارای ضمانت اصالت کالا هستند و مستقیماً از نمایندگی‌های رسمی تهیه می‌شوند. در صورت تشخیص غیر اصل بودن، مبلغ به صورت کامل بازگشت داده می‌شود.',
  },
  {
    id: 2,
    question: 'شرایط گارانتی محصولات چگونه است؟',
    answer: 'تمامی گوشی‌های موبایل دارای ۱۸ ماه گارانتی شرکتی و لوازم جانبی دارای ۶ تا ۱۲ ماه گارانتی هستند. برای استفاده از خدمات گارانتی کافیست با شماره ۰۹۰۲۷۴۸۴۲۹ تماس بگیرید.',
  },
  {
    id: 3,
    question: 'ارسال سفارشات چقدر طول می‌کشد؟',
    answer: 'سفارشات در شهر رشت همان روز و حداکثر تا ۲۴ ساعت تحویل داده می‌شوند. برای سایر شهرها، ارسال از ۲ تا ۵ روز کاری طول می‌کشد. ارسال برای خریدهای بالای ۲ میلیون تومان رایگان است.',
  },
  {
    id: 4,
    question: 'آیا امکان خرید حضوری هم وجود دارد؟',
    answer: 'بله، شما می‌توانید به آدرس فروشگاه ما در رشت، حمیدیان، خیابان جمهوری، نبش کوچه ایثار، پلاک ۲۳، طبقه همکف مراجعه کنید. ساعت کاری فروشگاه از ۹ صبح تا ۹ شب است.',
  },
  {
    id: 5,
    question: 'آیا امکان مرجوع کردن کالا وجود دارد؟',
    answer: 'بله، شما تا ۷ روز پس از دریافت کالا امکان مرجوع کردن آن را دارید. کالا باید در بسته‌بندی اصلی و بدون آسیب باشد. هزینه ارسال مرجوعی بر عهده خریدار است.',
  },
  {
    id: 6,
    question: 'روش‌های پرداخت چیست؟',
    answer: 'پرداخت آنلاین از طریق درگاه بانکی، کارت به کارت و همچنین پرداخت نقدی در محل (فقط در رشت) امکان‌پذیر است. تمامی تراکنش‌های آنلاین از طریق درگاه امن بانکی انجام می‌شوند.',
  },
];

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('fa-IR').format(price);
}
