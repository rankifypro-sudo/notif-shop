"use client";

import { Truck, ShieldCheck, Headset, CreditCard } from 'lucide-react';

const features = [
  {
    icon: <CreditCard size={22} />,
    title: 'پرداخت امن',
    desc: 'درگاه معتبر بانکی',
    accent: 'bg-yellow-400',
  },
  {
    icon: <Headset size={22} />,
    title: 'پشتیبانی خرید',
    desc: 'پاسخگویی سریع',
    accent: 'bg-yellow-300',
  },
  {
    icon: <Truck size={22} />,
    title: 'ارسال سریع و مطمئن',
    desc: 'ارسال به سراسر کشور',
    accent: 'bg-yellow-400',
  },
  {
    icon: <ShieldCheck size={22} />,
    title: 'ضمانت اصالت کالا',
    desc: 'گارانتی معتبر',
    accent: 'bg-yellow-300',
  },
];

export default function Features() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className="relative bg-gradient-to-r from-teal-700 via-teal-600 to-teal-700 rounded-2xl p-4 sm:p-6 shadow-lg overflow-hidden">
        {/* Yellow glow */}
        <div className="absolute top-0 right-[20%] w-40 h-40 bg-yellow-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-[30%] w-32 h-32 bg-yellow-300/8 rounded-full blur-2xl pointer-events-none" />

        <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 text-white justify-center md:justify-start group"
            >
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 bg-white/12 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                {feature.icon}
                {/* Yellow dot accent */}
                <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 ${feature.accent} rounded-full border-2 border-teal-600 shadow-sm`} />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-[14px] leading-snug">{feature.title}</h3>
                <p className="text-xs opacity-70 mt-0.5 hidden sm:block">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
