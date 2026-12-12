"use client";

import { categories } from '@/data';
import CategoryIcon from '@/components/CategoryIcon';
import { Sparkles } from 'lucide-react';

export default function Categories() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className="relative bg-white rounded-2xl p-6 shadow-sm overflow-hidden">
        {/* Yellow corner glow */}
        <div className="absolute -top-8 -right-8 w-36 h-36 bg-yellow-400/8 rounded-full blur-2xl pointer-events-none" />

        {/* Title */}
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <Sparkles size={16} className="text-yellow-400" />
          <h2 className="text-xl font-black text-gray-800">دسته‌بندی‌های محبوب</h2>
          <Sparkles size={16} className="text-yellow-400" />
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4 relative">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="category-item flex flex-col items-center gap-2.5 cursor-pointer group"
            >
              <div className="relative category-icon w-16 h-16 sm:w-[72px] sm:h-[72px] md:w-20 md:h-20 bg-gradient-to-br from-teal-50 to-white rounded-2xl flex items-center justify-center transition-all duration-300 border-2 border-gray-100 group-hover:border-teal-300 shadow-md group-hover:shadow-lg group-hover:shadow-teal-200/40 p-2.5 sm:p-3">
                <CategoryIcon type={cat.icon} className="w-full h-full drop-shadow-sm" />
                {/* Yellow dot on select categories */}
                {idx % 3 === 0 && (
                  <span className="absolute -top-1 -left-1 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white shadow-sm opacity-80 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
              <div className="text-center">
                <span className="text-xs sm:text-sm font-bold text-gray-700 group-hover:text-teal-700 transition-colors block">
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-400 group-hover:text-yellow-500 transition-colors font-medium">
                  {cat.count} محصول
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
