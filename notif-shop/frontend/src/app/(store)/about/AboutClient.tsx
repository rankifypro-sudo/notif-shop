"use client";



import { useEffect, useState } from 'react';
import { ShieldCheck, Truck, Award, Users, Target, Heart, Bell } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { api, type SiteSettingsPublic } from '@/lib/api';

const stats = [
  { number: '۱۲,۰۰۰+', label: 'مشتری راضی', icon: Users },
  { number: '۸۵۰+', label: 'محصول فعال', icon: Award },
  { number: '۳+', label: 'سال تجربه', icon: Target },
  { number: '۹۸٪', label: 'رضایت مشتری', icon: Heart },
];

const values = [
  { title: 'اصالت کالا', desc: 'تمام محصولات ما دارای ضمانت اصالت هستند و از نمایندگی‌های رسمی تهیه می‌شوند.', icon: ShieldCheck, color: 'from-teal-500 to-teal-600' },
  { title: 'ارسال سریع', desc: 'سفارشات شما در سریع‌ترین زمان ممکن آماده و ارسال می‌شوند.', icon: Truck, color: 'from-blue-500 to-blue-600' },
  { title: 'قیمت منصفانه', desc: 'ما بهترین قیمت‌ها رو با حفظ کیفیت بالا برای شما ارائه می‌دیم.', icon: Award, color: 'from-amber-500 to-orange-500' },
  { title: 'پشتیبانی دائم', desc: 'تیم پشتیبانی ما ۷ روز هفته آماده پاسخگویی به سؤالات شماست.', icon: Users, color: 'from-purple-500 to-indigo-600' },
];

const teamMembers = [
  { name: 'تیم فروش', role: 'مشاوره و فروش', emoji: '🎯' },
  { name: 'تیم فنی', role: 'پشتیبانی فنی', emoji: '🔧' },
  { name: 'تیم ارسال', role: 'بسته‌بندی و ارسال', emoji: '📦' },
  { name: 'تیم گارانتی', role: 'خدمات پس از فروش', emoji: '🛡️' },
];

export default function AboutPage() {
  const [settings, setSettings] = useState<SiteSettingsPublic | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.getPublicSettings()
      .then((s) => { if (!cancelled) setSettings(s); })
      .catch(() => { /* ظاهر پیش‌فرض باقی می‌ماند */ });
    return () => { cancelled = true; };
  }, []);

  const bannerImage = settings?.about_banner_image?.trim() || '';
  const bannerTitle = settings?.about_banner_title?.trim() || 'درباره نوتیف';
  const bannerSubtitle = settings?.about_banner_subtitle?.trim()
    || 'نوتیف، فروشگاه تخصصی موبایل و لوازم جانبی در رشت، با هدف ارائه بهترین محصولات با ضمانت اصالت و قیمت منصفانه تأسیس شده است. ما باور داریم هر کسی حق داره بهترین تکنولوژی رو در دسترس داشته باشه.';

  return (
    <>
      <Breadcrumb items={[{ label: 'درباره ما' }]} />
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-teal-700 via-teal-600 to-teal-800 rounded-3xl p-8 sm:p-14 mb-10 overflow-hidden">
        {bannerImage ? (
          <>
            <img src={bannerImage} alt={bannerTitle} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-l from-teal-900/80 via-teal-800/55 to-teal-900/25" />
          </>
        ) : (
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-300 rounded-full blur-3xl" />
          </div>
        )}
        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-5 border border-white/20">
            <Bell size={32} className="text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-4 drop-shadow">{bannerTitle}</h1>
          <p className="text-teal-50/95 text-sm sm:text-base leading-8 drop-shadow">
            {bannerSubtitle}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-5 sm:p-6 text-center shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Icon size={22} className="text-teal-600" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-teal-700">{stat.number}</h3>
              <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Story */}
      <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-100 mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-800 mb-4">داستان ما</h2>
            <div className="space-y-4 text-gray-600 text-sm leading-8">
              <p>
                فروشگاه نوتیف از سال ۱۴۰۱ با یک هدف ساده شروع به کار کرد: ارائه محصولات باکیفیت و اصل موبایل و لوازم جانبی با قیمت منصفانه در شهر رشت.
              </p>
              <p>
                ما از روز اول تلاش کردیم تا با ایجاد اعتماد و ارائه خدمات عالی، تجربه‌ای متفاوت از خرید رو برای مشتریانمون رقم بزنیم. امروز با بیش از ۱۲ هزار مشتری راضی و صدها محصول متنوع، به یکی از معتبرترین فروشگاه‌های لوازم جانبی در رشت تبدیل شدیم.
              </p>
              <p>
                تیم نوتیف با دانش فنی بالا و عشق به تکنولوژی، همیشه آخرین و بهترین محصولات رو برای شما گلچین می‌کنه.
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl h-64 sm:h-80 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-3">🏪</div>
              <h3 className="font-bold text-teal-800 text-lg">فروشگاه نوتیف رشت</h3>
              <p className="text-teal-600 text-sm mt-1">از سال ۱۴۰۱</p>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <h2 className="text-2xl font-black text-gray-800 mb-6 text-center">ارزش‌های ما</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {values.map((value, idx) => {
          const Icon = value.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all group">
              <div className={`w-12 h-12 bg-gradient-to-br ${value.color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <Icon size={22} className="text-white" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">{value.title}</h3>
              <p className="text-gray-500 text-sm leading-6">{value.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Team */}
      <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-black text-gray-800 mb-6 text-center">تیم نوتیف</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {teamMembers.map((member, idx) => (
            <div key={idx} className="text-center group">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-3 text-4xl group-hover:scale-110 transition-transform shadow-sm">
                {member.emoji}
              </div>
              <h3 className="font-bold text-gray-800 text-sm">{member.name}</h3>
              <p className="text-gray-400 text-xs mt-0.5">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}
