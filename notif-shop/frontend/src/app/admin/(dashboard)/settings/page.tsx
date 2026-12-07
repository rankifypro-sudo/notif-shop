"use client";

import { useState } from 'react';
import { Save, Store, Globe, Truck, CreditCard, Bell, Shield, Palette } from 'lucide-react';

type Tab = 'general' | 'seo' | 'social' | 'shipping' | 'payment' | 'notifications' | 'appearance';

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('general');
  const [saved, setSaved] = useState(false);

  // General
  const [shopName, setShopName] = useState('فروشگاه نوتیف');
  const [shopDesc, setShopDesc] = useState('فروشگاه تخصصی موبایل و لوازم جانبی');
  const [phone, setPhone] = useState('0902748429');
  const [email, setEmail] = useState('info@notif-shop.ir');
  const [address, setAddress] = useState('رشت، حمیدیان، خیابان جمهوری، نبش کوچه ایثار، پلاک ۲۳');
  const [logo, setLogo] = useState('');
  const [favicon, setFavicon] = useState('');

  // SEO
  const [seoTitle, setSeoTitle] = useState('نوتیف | فروشگاه تخصصی موبایل و لوازم جانبی در رشت');
  const [seoDesc, setSeoDesc] = useState('خرید گوشی موبایل، هندزفری، قاب و لوازم جانبی اورجینال با ضمانت اصالت');
  const [seoKeywords, setSeoKeywords] = useState('نوتیف, فروشگاه موبایل, لوازم جانبی, رشت');
  const [googleAnalytics, setGoogleAnalytics] = useState('');
  const [googleTagManager, setGoogleTagManager] = useState('');

  // Social
  const [instagram, setInstagram] = useState('');
  const [telegram, setTelegram] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  // Shipping
  const [freeShipMin, setFreeShipMin] = useState('2000000');
  const [defaultShipCost, setDefaultShipCost] = useState('50000');
  const [localDelivery, setLocalDelivery] = useState(true);
  const [nationalShip, setNationalShip] = useState(true);

  // Payment
  const [onlinePayment, setOnlinePayment] = useState(true);
  const [codPayment, setCodPayment] = useState(true);
  const [cardPayment, setCardPayment] = useState(true);
  const [merchantId, setMerchantId] = useState('');

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'general', label: 'عمومی', icon: Store },
    { id: 'seo', label: 'سئو', icon: Globe },
    { id: 'social', label: 'شبکه‌ها', icon: Globe },
    { id: 'shipping', label: 'ارسال', icon: Truck },
    { id: 'payment', label: 'پرداخت', icon: CreditCard },
    { id: 'appearance', label: 'ظاهر', icon: Palette },
    { id: 'notifications', label: 'اعلان‌ها', icon: Bell },
  ];

  const I = ({ value, onChange, placeholder, dir, type = 'text' }: any) => (
    <input type={type} value={value} onChange={(e: any) => onChange(e.target.value)} placeholder={placeholder} dir={dir}
      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
  );

  const Toggle = ({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) => (
    <label className="flex items-center gap-3 cursor-pointer select-none py-2">
      <div className={`w-11 h-6 rounded-full relative transition-colors ${value ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => onChange(!value)}>
        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${value ? 'right-0.5' : 'left-0.5'}`} />
      </div>
      <span className="text-sm font-bold text-gray-700">{label}</span>
    </label>
  );

  return (
    <div className="p-5 sm:p-6 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-black text-gray-800">تنظیمات سایت</h2><p className="text-sm text-gray-400 mt-0.5">تنظیمات عمومی فروشگاه نوتیف</p></div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl animate-fade-in-up">✅ ذخیره شد!</span>}
          <button onClick={handleSave} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2"><Save size={16} /> ذخیره تنظیمات</button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {tabs.map(t => { const Icon = t.icon; return (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black whitespace-nowrap shrink-0 border-2 transition-all ${tab === t.id ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100'}`}>
            <Icon size={15} /> {t.label}
          </button>
        ); })}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
        {tab === 'general' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🏪 اطلاعات فروشگاه</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام فروشگاه</label><I value={shopName} onChange={setShopName} /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شماره تماس</label><I value={phone} onChange={setPhone} dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">ایمیل فروشگاه</label><I value={email} onChange={setEmail} dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیح کوتاه</label><I value={shopDesc} onChange={setShopDesc} /></div>
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آدرس فروشگاه</label><textarea value={address} onChange={e => setAddress(e.target.value)} rows={2} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
        </>)}

        {tab === 'seo' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🔍 تنظیمات سئو</h3>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان سایت (Title Tag)</label><I value={seoTitle} onChange={setSeoTitle} /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات متا</label><textarea value={seoDesc} onChange={e => setSeoDesc(e.target.value)} rows={3} maxLength={160} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">کلمات کلیدی</label><I value={seoKeywords} onChange={setSeoKeywords} /></div>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3 pt-4">📊 ابزارهای تحلیل</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Google Analytics ID</label><I value={googleAnalytics} onChange={setGoogleAnalytics} placeholder="G-XXXXXXXXXX" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Google Tag Manager</label><I value={googleTagManager} onChange={setGoogleTagManager} placeholder="GTM-XXXXXXX" dir="ltr" /></div>
          </div>
        </>)}

        {tab === 'social' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🌐 شبکه‌های اجتماعی</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">اینستاگرام</label><I value={instagram} onChange={setInstagram} placeholder="@notif_shop" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">تلگرام</label><I value={telegram} onChange={setTelegram} placeholder="@notif_shop" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">واتساپ</label><I value={whatsapp} onChange={setWhatsapp} placeholder="09027..." dir="ltr" /></div>
          </div>
        </>)}

        {tab === 'shipping' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🚚 تنظیمات ارسال</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">حداقل خرید ارسال رایگان (تومان)</label><I value={freeShipMin} onChange={setFreeShipMin} type="number" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">هزینه ارسال پیش‌فرض (تومان)</label><I value={defaultShipCost} onChange={setDefaultShipCost} type="number" /></div>
          </div>
          <Toggle value={localDelivery} onChange={setLocalDelivery} label="ارسال با پیک در رشت" />
          <Toggle value={nationalShip} onChange={setNationalShip} label="ارسال پستی به سراسر کشور" />
        </>)}

        {tab === 'payment' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">💳 درگاه پرداخت</h3>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Merchant ID درگاه</label><I value={merchantId} onChange={setMerchantId} placeholder="xxxxxxxx-xxxx-xxxx" dir="ltr" /></div>
          <Toggle value={onlinePayment} onChange={setOnlinePayment} label="پرداخت آنلاین (درگاه بانکی)" />
          <Toggle value={codPayment} onChange={setCodPayment} label="پرداخت در محل (فقط رشت)" />
          <Toggle value={cardPayment} onChange={setCardPayment} label="کارت به کارت" />
        </>)}

        {tab === 'appearance' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🎨 ظاهر سایت</h3>
          <p className="text-sm text-gray-500">تنظیمات رنگ‌بندی و فونت در نسخه بعدی فعال خواهد شد.</p>
        </>)}

        {tab === 'notifications' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🔔 اعلان‌ها</h3>
          <Toggle value={true} onChange={() => {}} label="اعلان ایمیلی سفارش جدید" />
          <Toggle value={true} onChange={() => {}} label="اعلان پیامکی سفارش جدید" />
          <Toggle value={false} onChange={() => {}} label="اعلان هشدار موجودی کم" />
        </>)}
      </div>
    </div>
  );
}
