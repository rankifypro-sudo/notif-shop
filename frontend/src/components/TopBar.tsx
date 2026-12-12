"use client";

import { Truck, ShieldCheck, Headset } from 'lucide-react';

export default function TopBar() {
  return (
    <div className="hidden md:block bg-teal-800 text-white text-sm py-2">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <Truck size={15} />
            ارسال سریع در رشت
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={15} />
            تضمین اصالت کالا
          </span>
          <span className="flex items-center gap-1.5">
            <Headset size={15} />
            مشاوره رایگان خرید
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span>📞</span>
          <span className="font-semibold tracking-wider" dir="ltr">0902748429</span>
        </div>
      </div>
    </div>
  );
}
