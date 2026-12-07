"use client";

export default function SpecialBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Banner 1 — teal with yellow accent */}
        <div className="relative bg-gradient-to-br from-teal-700 via-teal-600 to-teal-800 rounded-2xl overflow-hidden h-40 sm:h-48 cursor-pointer group">
          <div className="absolute inset-0 bg-[url('/images/hero-mobile.jpg')] bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-teal-800/85" />

          {/* Yellow glows */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-400/15 rounded-full blur-2xl" />
          <div className="absolute -left-8 -bottom-8 w-36 h-36 bg-yellow-300/8 rounded-full blur-2xl" />

          <div className="relative z-10 p-6 flex flex-col justify-center h-full">
            <span className="inline-flex items-center gap-1.5 bg-yellow-400/20 text-yellow-300 text-xs font-bold px-3 py-1 rounded-full border border-yellow-400/30 w-fit mb-2">
              ✦ تا ۳۰٪ تخفیف
            </span>
            <h3 className="text-white text-xl sm:text-2xl font-black mb-1.5">فروش ویژه موبایل</h3>
            <p className="text-teal-100/80 text-sm mb-3">بهترین قیمت‌ها فقط در نوتیف</p>
            <button className="bg-yellow-400 hover:bg-yellow-300 text-teal-900 font-black text-sm py-2 px-5 rounded-xl w-fit transition-all shadow-lg shadow-yellow-500/20 hover:shadow-yellow-400/30 hover:scale-105">
              مشاهده محصولات
            </button>
          </div>
        </div>

        {/* Banner 2 — dark with yellow accent */}
        <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-teal-900 rounded-2xl overflow-hidden h-40 sm:h-48 cursor-pointer group">
          <div className="absolute inset-0 bg-[url('/images/hero-accessories.jpg')] bg-cover bg-center opacity-15 group-hover:opacity-25 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-gray-900/85" />

          {/* Yellow glows */}
          <div className="absolute bottom-0 left-0 w-28 h-28 bg-yellow-400/10 rounded-full blur-2xl" />
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-teal-400/10 rounded-full blur-2xl" />

          <div className="relative z-10 p-6 flex flex-col justify-center h-full">
            <span className="inline-flex items-center gap-1.5 bg-yellow-400/15 text-yellow-300 text-xs font-bold px-3 py-1 rounded-full border border-yellow-400/25 w-fit mb-2">
              ✦ ارسال رایگان
            </span>
            <h3 className="text-white text-xl sm:text-2xl font-black mb-1.5">لوازم جانبی اورجینال</h3>
            <p className="text-gray-300/80 text-sm mb-3">گارانتی اصالت و کیفیت</p>
            <button className="bg-teal-500 hover:bg-yellow-400 hover:text-teal-900 text-white font-black text-sm py-2 px-5 rounded-xl w-fit transition-all shadow-lg hover:shadow-yellow-400/20 hover:scale-105">
              خرید کنید
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
