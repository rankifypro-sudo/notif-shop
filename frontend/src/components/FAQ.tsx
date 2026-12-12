"use client";

import { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { faqs } from '@/data';

export default function FAQ() {
  const [openId, setOpenId] = useState<number | null>(1);

  return (
    <section className="max-w-7xl mx-auto px-4 mt-10">
      <div className="relative bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">

        {/* Yellow accent glow top-right */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-yellow-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-56 h-56 bg-teal-400/6 rounded-full blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-2">

          {/* ===== RIGHT — FAQ accordion ===== */}
          <div className="p-6 sm:p-8 lg:p-10 order-1">
            {/* Section label */}
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 bg-yellow-400/15 text-yellow-700 text-xs font-bold px-3 py-1.5 rounded-full border border-yellow-300/40">
                <Sparkles size={12} className="text-yellow-500" />
                سؤالات متداول
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-gray-800 mb-1 leading-snug">
              پاسخ به{' '}
              <span className="relative inline-block">
                <span className="relative z-10">سؤالات شما</span>
                {/* yellow underline */}
                <svg className="absolute -bottom-1 right-0 w-full" height="6" viewBox="0 0 120 6" fill="none" preserveAspectRatio="none">
                  <path d="M2 4 Q30 1 60 3.5 Q90 6 118 2" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              </span>
            </h2>
            <p className="text-gray-400 text-sm mb-7 leading-7">
              اگه سؤالی داری که اینجا نیست، از طریق چت یا تلفن با ما در ارتباط باش.
            </p>

            {/* Accordion */}
            <div className="space-y-3">
              {faqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
                      isOpen
                        ? 'border-teal-200 bg-gradient-to-br from-teal-50/70 to-yellow-50/30 shadow-sm'
                        : 'border-gray-100 bg-gray-50/60 hover:border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-right gap-3"
                    >
                      <span className={`font-bold text-sm sm:text-[15px] leading-7 transition-colors text-right flex-1 ${isOpen ? 'text-teal-700' : 'text-gray-700'}`}>
                        {faq.question}
                      </span>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? 'bg-gradient-to-br from-yellow-400 to-amber-500 rotate-180 shadow-md shadow-yellow-200'
                          : 'bg-gray-200'
                      }`}>
                        <ChevronDown size={16} className={isOpen ? 'text-white' : 'text-gray-500'} />
                      </div>
                    </button>
                    <div
                      className="transition-all duration-300 ease-in-out overflow-hidden"
                      style={{ maxHeight: isOpen ? '200px' : '0px', opacity: isOpen ? 1 : 0 }}
                    >
                      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                        <div className="border-t border-teal-100 pt-3 flex gap-2.5">
                          {/* yellow dot accent */}
                          <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full shrink-0 mt-2" />
                          <p className="text-gray-600 text-sm leading-7">{faq.answer}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ===== LEFT — Image panel ===== */}
          <div className="relative order-2 lg:order-2 h-72 sm:h-80 lg:h-auto overflow-hidden">
            <img
              src="/images/faq-tech.jpg"
              alt="لوازم جانبی نوتیف"
              className="w-full h-full object-cover"
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-teal-900/80 via-teal-800/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-teal-900/20 lg:to-teal-900/70" />

            {/* Floating stats card */}
            <div className="absolute bottom-6 left-6 right-6 lg:right-6">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl">
                <div className="grid grid-cols-3 gap-3 text-center text-white">
                  <div>
                    <p className="text-xl font-black text-yellow-400">۱۲K+</p>
                    <p className="text-[10px] text-white/70 mt-0.5">مشتری راضی</p>
                  </div>
                  <div className="border-x border-white/20">
                    <p className="text-xl font-black text-yellow-400">۸۵۰+</p>
                    <p className="text-[10px] text-white/70 mt-0.5">محصول</p>
                  </div>
                  <div>
                    <p className="text-xl font-black text-yellow-400">۹۸٪</p>
                    <p className="text-[10px] text-white/70 mt-0.5">رضایت</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Yellow badge top */}
            <div className="absolute top-5 right-5 lg:top-auto lg:bottom-auto">
              <div className="bg-yellow-400 text-teal-900 font-black text-xs px-3 py-1.5 rounded-full shadow-lg shadow-yellow-400/30 flex items-center gap-1">
                <Sparkles size={11} />
                اصالت تضمینی
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
