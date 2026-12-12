export const salesData = [
  { month: 'مهر', sales: 42000000, orders: 134, visitors: 3200 },
  { month: 'آبان', sales: 58000000, orders: 178, visitors: 4100 },
  { month: 'آذر', sales: 71000000, orders: 221, visitors: 5300 },
  { month: 'دی', sales: 95000000, orders: 298, visitors: 6800 },
  { month: 'بهمن', sales: 83000000, orders: 256, visitors: 5900 },
  { month: 'اسفند', sales: 110000000, orders: 342, visitors: 7200 },
  { month: 'فروردین', sales: 68000000, orders: 211, visitors: 4800 },
  { month: 'اردیبهشت', sales: 89000000, orders: 274, visitors: 6100 },
  { month: 'خرداد', sales: 102000000, orders: 318, visitors: 7000 },
  { month: 'تیر', sales: 115000000, orders: 361, visitors: 7800 },
  { month: 'مرداد', sales: 98000000, orders: 302, visitors: 6600 },
  { month: 'شهریور', sales: 127000000, orders: 395, visitors: 8400 },
];

export const categoryData = [
  { name: 'موبایل', value: 38, color: '#008B72', amount: 48260000 },
  { name: 'قاب و گلس', value: 22, color: '#33af9f', amount: 27940000 },
  { name: 'هندزفری', value: 18, color: '#FBBF24', amount: 22860000 },
  { name: 'پاوربانک', value: 10, color: '#f97316', amount: 12700000 },
  { name: 'شارژر و کابل', value: 7, color: '#8b5cf6', amount: 8890000 },
  { name: 'سایر', value: 5, color: '#94a3b8', amount: 6350000 },
];

export const recentOrders = [
  {
    id: '#NO-1024', customer: 'علی محمدی', phone: '09123456789', product: 'گوشی iPhone 15 Pro', amount: 61090000, status: 'delivered', date: '۱۴۰۴/۰۶/۱۵', avatar: 'ع',
    paymentMethod: 'پرداخت آنلاین', shippingMethod: 'پست پیشتاز', address: 'تهران، خیابان ولیعصر، کوچه بهار، پلاک ۱۲',
    items: [{ name: 'گوشی iPhone 15 Pro', qty: 1, price: 61090000, image: 'https://images.pexels.com/photos/14979020/pexels-photo-14979020.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }],
    notes: [{ date: '۱۴۰۴/۰۶/۱۵ ۱۰:۳۰', text: 'سفارش تحویل داده شد', type: 'system' }]
  },
  {
    id: '#NO-1023', customer: 'سارا کریمی', phone: '09351234567', product: 'هندزفری AirPods Pro 2', amount: 12550000, status: 'processing', date: '۱۴۰۴/۰۶/۱۵', avatar: 'س',
    paymentMethod: 'کارت به کارت', shippingMethod: 'تیپاکس', address: 'اصفهان، چهارباغ عباسی، مجتمع تجاری افتخار',
    items: [{ name: 'هندزفری AirPods Pro 2', qty: 1, price: 12550000, image: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }],
    notes: [{ date: '۱۴۰۴/۰۶/۱۵ ۰۹:۱۵', text: 'در حال بسته‌بندی', type: 'system' }]
  },
  {
    id: '#NO-1022', customer: 'رضا احمدی', phone: '09119876543', product: 'پاوربانک ۲۰۰۰۰mAh و کابل شارژ', amount: 2330000, status: 'pending', date: '۱۴۰۴/۰۶/۱۴', avatar: 'ر',
    paymentMethod: 'پرداخت در محل', shippingMethod: 'پیک موتوری', address: 'رشت، گلسار، بلوار سمیه، کوچه سوم',
    items: [
      { name: 'پاوربانک ۲۰۰۰۰mAh', qty: 1, price: 2041000, image: 'https://images.pexels.com/photos/6296911/pexels-photo-6296911.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' },
      { name: 'کابل شارژ تایپ سی', qty: 1, price: 289000, image: 'https://images.pexels.com/photos/12671356/pexels-photo-12671356.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }
    ],
    notes: [{ date: '۱۴۰۴/۰۶/۱۴ ۱۸:۲۰', text: 'مشتری درخواست ارسال بعد از ساعت ۱۹ را دارد.', type: 'customer' }]
  },
  {
    id: '#NO-1021', customer: 'نیلوفر نصیری', phone: '09194567890', product: 'قاب سیلیکونی iPhone', amount: 691000, status: 'delivered', date: '۱۴۰۴/۰۶/۱۴', avatar: 'ن',
    paymentMethod: 'پرداخت آنلاین', shippingMethod: 'پست پیشتاز', address: 'شیراز، خیابان عفیف‌آباد، پلاک ۴۵',
    items: [{ name: 'قاب سیلیکونی iPhone', qty: 1, price: 691000, image: 'https://images.pexels.com/photos/1670768/pexels-photo-1670768.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }],
    notes: []
  },
  {
    id: '#NO-1020', customer: 'مهدی رضایی', phone: '09021239876', product: 'ساعت هوشمند سری ۹', amount: 18500000, status: 'cancelled', date: '۱۴۰۴/۰۶/۱۳', avatar: 'م',
    paymentMethod: 'پرداخت آنلاین', shippingMethod: 'پست پیشتاز', address: 'مشهد، بلوار سجاد، کوچه بهارستان',
    items: [{ name: 'ساعت هوشمند سری ۹', qty: 1, price: 18500000, image: 'https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }],
    notes: [{ date: '۱۴۰۴/۰۶/۱۳ ۱۴:۰۰', text: 'سفارش به دلیل عدم پرداخت لغو شد', type: 'system' }]
  },
  {
    id: '#NO-1019', customer: 'فاطمه موسوی', phone: '09387654321', product: 'اسپیکر JBL', amount: 3250000, status: 'delivered', date: '۱۴۰۴/۰۶/۱۳', avatar: 'ف',
    paymentMethod: 'پرداخت آنلاین', shippingMethod: 'تیپاکس', address: 'کرج، عظیمیه، میدان اسبی',
    items: [{ name: 'اسپیکر JBL', qty: 1, price: 3250000, image: 'https://images.pexels.com/photos/4917455/pexels-photo-4917455.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }],
    notes: []
  },
  {
    id: '#NO-1018', customer: 'حسین قاسمی', phone: '09138887766', product: 'کابل شارژ تایپ سی', amount: 289000, status: 'processing', date: '۱۴۰۴/۰۶/۱۲', avatar: 'ح',
    paymentMethod: 'کارت به کارت', shippingMethod: 'پست سفارشی', address: 'یزد، خیابان کاشانی، کوچه ۲۲',
    items: [{ name: 'کابل شارژ تایپ سی', qty: 1, price: 289000, image: 'https://images.pexels.com/photos/12671356/pexels-photo-12671356.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=100' }],
    notes: []
  },
];

export const topProducts = [
  { name: 'گوشی iPhone 15 Pro', sales: 48, revenue: 29323200000, trend: 12, img: 'https://images.pexels.com/photos/14979020/pexels-photo-14979020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { name: 'هندزفری AirPods Pro 2', sales: 87, revenue: 10918500000, trend: 24, img: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { name: 'قاب سیلیکونی iPhone', sales: 212, revenue: 1464920000, trend: 8, img: 'https://images.pexels.com/photos/1670768/pexels-photo-1670768.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { name: 'پاوربانک ۲۰۰۰۰mAh', sales: 95, revenue: 1938950000, trend: -3, img: 'https://images.pexels.com/photos/6296911/pexels-photo-6296911.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { name: 'ساعت هوشمند سری ۹', sales: 34, revenue: 6290000000, trend: 18, img: 'https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
];

export const stats = [
  { label: 'فروش امروز', value: '۴٬۲۸۰٬۰۰۰', unit: 'تومان', change: 14.2, icon: '💰', color: 'teal' },
  { label: 'سفارشات جدید', value: '۳۸', unit: 'سفارش', change: 7.8, icon: '📦', color: 'blue' },
  { label: 'بازدیدکنندگان', value: '۱٬۲۴۴', unit: 'نفر', change: -2.1, icon: '👁️', color: 'purple' },
  { label: 'مشتریان جدید', value: '۲۱', unit: 'نفر', change: 11.5, icon: '👤', color: 'orange' },
];

export const banners = [
  { id: 1, title: 'بنر هیرو اصلی - اسلاید ۱', placement: 'هیرو اسلایدر', status: 'active', img: '/images/hero-mobile.jpg', clicks: 1240, impressions: 8900 },
  { id: 2, title: 'بنر هیرو اصلی - اسلاید ۲', placement: 'هیرو اسلایدر', status: 'active', img: '/images/hero-accessories.jpg', clicks: 980, impressions: 8900 },
  { id: 3, title: 'بنر هیرو اصلی - اسلاید ۳', placement: 'هیرو اسلایدر', status: 'active', img: '/images/hero-earbuds.jpg', clicks: 760, impressions: 8900 },
  { id: 4, title: 'بنر کناری چپ - بالا', placement: 'بنر کناری', status: 'active', img: '/images/banner-left.jpg', clicks: 420, impressions: 5100 },
  { id: 5, title: 'بنر کناری راست', placement: 'بنر کناری', status: 'inactive', img: '/images/banner-right.jpg', clicks: 310, impressions: 4800 },
];

export const dashboardProducts = [
  { id: 1, name: 'گوشی iPhone 15 Pro', category: 'موبایل', price: 61090000, stock: 12, status: 'active', img: 'https://images.pexels.com/photos/14979020/pexels-photo-14979020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { id: 2, name: 'هندزفری AirPods Pro 2', category: 'هندزفری', price: 12550000, stock: 25, status: 'active', img: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { id: 3, name: 'پاوربانک ۲۰۰۰۰mAh', category: 'پاوربانک', price: 2041000, stock: 0, status: 'out_of_stock', img: 'https://images.pexels.com/photos/6296911/pexels-photo-6296911.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { id: 4, name: 'قاب سیلیکونی iPhone', category: 'قاب و گلس', price: 691000, stock: 84, status: 'active', img: 'https://images.pexels.com/photos/1670768/pexels-photo-1670768.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { id: 5, name: 'ساعت هوشمند سری ۹', category: 'ساعت هوشمند', price: 18500000, stock: 7, status: 'low_stock', img: 'https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
  { id: 6, name: 'اسپیکر JBL Charge 5', category: 'اسپیکر', price: 3250000, stock: 18, status: 'active', img: 'https://images.pexels.com/photos/4917455/pexels-photo-4917455.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100' },
];

export const blogPosts = [
  { id: 1, title: 'راهنمای خرید بهترین گوشی موبایل در سال ۱۴۰۴', category: 'راهنمای خرید', status: 'published', views: 2340, date: '۱۴۰۴/۰۶/۱۵' },
  { id: 2, title: 'مقایسه ایرپاد پرو ۲ با سامسونگ گلکسی بادز ۳', category: 'مقایسه', status: 'published', views: 1850, date: '۱۴۰۴/۰۶/۱۰' },
  { id: 3, title: 'چرا پاوربانک برای سفر ضروری است؟', category: 'معرفی', status: 'draft', views: 0, date: '۱۴۰۴/۰۶/۰۸' },
  { id: 4, title: 'بهترین قاب‌های محافظ برای آیفون ۱۵', category: 'لوازم جانبی', status: 'published', views: 1120, date: '۱۴۰۴/۰۶/۰۱' },
];

export const formatPrice = (n: number) => new Intl.NumberFormat('fa-IR').format(n);
