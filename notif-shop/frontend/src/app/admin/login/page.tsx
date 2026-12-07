"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Lock, User, ArrowLeft, Loader2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // ورود از طریق API بک‌اند (POST /api/v1/auth/login)
    try {
      const data = await api.login(email, password);
      localStorage.setItem('admin_token', data.access_token);
      localStorage.setItem('admin_user', JSON.stringify(data.user));
      router.push('/admin');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ارتباط با سرور برقرار نشد');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f7f6] flex items-center justify-center p-4 font-[Vazirmatn]" dir="rtl">
      {/* Background Decorative */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-yellow-400/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl shadow-teal-900/5 border border-white p-8 sm:p-10 overflow-hidden">
        
        {/* Top Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-teal-500/30">
            <Bell className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-black text-gray-800 mb-2">ورود به پنل مدیریت</h1>
          <p className="text-gray-400 text-sm">خوش آمدید ادمین عزیز، وارد حساب خود شوید</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold p-4 rounded-2xl mb-6 flex items-center gap-2 animate-shake">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 mr-1">ایمیل مدیریت</label>
            <div className="relative group">
              <User className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-500 transition-colors" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@notif-shop.ir"
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pr-12 pl-4 text-sm focus:bg-white focus:border-teal-500 focus:outline-none transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 mr-1">رمز عبور</label>
            <div className="relative group">
              <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-500 transition-colors" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pr-12 pl-4 text-sm focus:bg-white focus:border-teal-500 focus:outline-none transition-all"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-600/20 transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              'ورود به داشبورد'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-50 text-center">
          <button 
            onClick={() => router.push('/')}
            className="text-gray-400 hover:text-teal-600 text-xs font-bold flex items-center justify-center gap-1 mx-auto transition-colors"
          >
            <ArrowLeft size={14} />
            بازگشت به سایت اصلی
          </button>
        </div>
      </div>
    </div>
  );
}
