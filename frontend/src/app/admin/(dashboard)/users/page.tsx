"use client";

import { useState, useEffect } from 'react';
import {
  Plus, Edit2, Trash2, Save, X, Search, User, Mail,
  Shield, Lock, Eye, EyeOff, Activity
} from 'lucide-react';

import { api, mapApiUser, type UIUser } from '@/lib/api';

// ─── Roles — مثل وردپرس ───
const ROLES = [
  { id: 'super_admin', label: 'مدیر ارشد', color: 'bg-red-100 text-red-700 border-red-200', desc: 'دسترسی کامل به تمام بخش‌ها' },
  { id: 'admin', label: 'مدیر', color: 'bg-orange-100 text-orange-700 border-orange-200', desc: 'مدیریت محصولات، سفارشات و محتوا' },
  { id: 'editor', label: 'ویراستار', color: 'bg-blue-100 text-blue-700 border-blue-200', desc: 'ایجاد و ویرایش محتوا و وبلاگ' },
  { id: 'marketer', label: 'بازاریاب', color: 'bg-purple-100 text-purple-700 border-purple-200', desc: 'مدیریت پروموشن‌ها و بنرها' },
  { id: 'support', label: 'پشتیبانی', color: 'bg-cyan-100 text-cyan-700 border-cyan-200', desc: 'مشاهده سفارشات و پاسخ به مشتریان' },
  { id: 'customer', label: 'مشتری', color: 'bg-gray-100 text-gray-600 border-gray-200', desc: 'خرید از فروشگاه' },
];

// ─── Permissions map per role ───
const PERMISSIONS: Record<string, string[]> = {
  super_admin: ['همه بخش‌ها', 'مدیریت کاربران', 'تنظیمات سیستم', 'گزارشات مالی'],
  admin: ['محصولات', 'سفارشات', 'بنرها', 'وبلاگ', 'گزارشات'],
  editor: ['وبلاگ', 'محصولات (فقط مشاهده)'],
  marketer: ['پروموشن‌ها', 'بنرها', 'گزارشات بازاریابی'],
  support: ['سفارشات (فقط مشاهده)', 'پیام‌های مشتریان'],
  customer: ['پروفایل شخصی', 'تاریخچه سفارشات'],
};

const initialUsers: UIUser[] = [
  { id: 1, name: 'شاهین بهزاد', email: 'admin@notif.ir', phone: '0902748429', role: 'super_admin', isActive: true, joinDate: '۱۴۰۴/۰۱/۰۱', lastLogin: '۱۴۰۴/۰۶/۲۰ ۱۰:۳۰', avatar: 'ش' },
  { id: 2, name: 'سارا کریمی', email: 'sara@notif.ir', phone: '09123456789', role: 'editor', isActive: true, joinDate: '۱۴۰۴/۰۳/۱۵', lastLogin: '۱۴۰۴/۰۶/۱۹ ۱۴:۲۰', avatar: 'س' },
  { id: 3, name: 'رضا احمدی', email: 'reza@notif.ir', phone: '09351234567', role: 'marketer', isActive: true, joinDate: '۱۴۰۴/۰۴/۱۰', lastLogin: '۱۴۰۴/۰۶/۱۸ ۰۹:۱۵', avatar: 'ر' },
  { id: 4, name: 'نیلوفر نصیری', email: 'nilufar@notif.ir', phone: '09119876543', role: 'support', isActive: false, joinDate: '۱۴۰۴/۰۵/۲۰', lastLogin: '۱۴۰۴/۰۶/۱۰ ۱۶:۴۵', avatar: 'ن' },
  { id: 5, name: 'مهدی رضایی', email: 'mehdi@gmail.com', phone: '09021239876', role: 'customer', isActive: true, joinDate: '۱۴۰۴/۰۶/۰۵', lastLogin: '۱۴۰۴/۰۶/۲۰ ۰۸:۰۰', avatar: 'م' },
];

function RoleBadge({ role }: { role: string }) {
  const r = ROLES.find(x => x.id === role);
  if (!r) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${r.color}`}>
      <Shield size={10} /> {r.label}
    </span>
  );
}

function AvatarCircle({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const colors = ['from-teal-500 to-teal-600', 'from-blue-500 to-blue-600', 'from-purple-500 to-purple-600', 'from-orange-400 to-orange-500', 'from-pink-500 to-pink-600'];
  const idx = name.charCodeAt(0) % colors.length;
  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-16 h-16 text-2xl' : 'w-10 h-10 text-sm';
  return (
    <div className={`${sz} bg-gradient-to-br ${colors[idx]} rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-sm`}>
      {name[0]}
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<UIUser[]>(initialUsers);

  // بارگذاری کاربران واقعی از API — در نبود API، دمو باقی می‌ماند
  useEffect(() => {
    api.getUsers()
      .then(list => setUsers(list.map(mapApiUser)))
      .catch(() => {});
  }, []);

  const isLocalId = (id: number) => id > 1_000_000_000;
  const [editing, setEditing] = useState<UIUser | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');

  const filtered = users.filter(u =>
    (roleFilter === 'all' || u.role === roleFilter) &&
    (u.name.includes(search) || u.email.includes(search) || u.phone.includes(search))
  );

  const openNew = () => {
    setIsNew(true);
    setPassword('');
    setEditing({
      id: Date.now(), name: '', email: '', phone: '', role: 'customer',
      isActive: true, joinDate: '۱۴۰۴/۰۶/۲۰', lastLogin: '—', avatar: '+',
    });
  };

  const openEdit = (u: UIUser) => {
    setIsNew(false);
    setPassword('');
    setEditing({ ...u });
  };

  const save = async () => {
    if (!editing) return;
    if (isNew && password.length < 8) {
      alert('رمز عبور باید حداقل ۸ کاراکتر باشد');
      return;
    }
    const isLocal = isLocalId(editing.id);
    try {
      if (isNew) {
        const created = await api.createUser({
          full_name: editing.name, email: editing.email, phone: editing.phone || null,
          role: editing.role, is_active: editing.isActive, password,
        });
        setUsers(prev => [...prev.filter(u => u.id !== editing.id), mapApiUser(created)]);
      } else if (!isLocal) {
        const payload: Record<string, unknown> = {
          full_name: editing.name, phone: editing.phone || null,
          role: editing.role, is_active: editing.isActive,
        };
        if (password) payload.password = password; // فقط در صورت تغییر
        const updated = await api.updateUser(editing.id, payload);
        setUsers(prev => prev.map(u => u.id === updated.id ? mapApiUser(updated) : u));
      } else {
        setUsers(users.map(u => u.id === editing.id ? editing : u)); // فقط محلی
      }
    } catch {
      // API در دسترس نیست — ذخیره محلی
      if (isNew) setUsers([...users, { ...editing, id: Date.now(), avatar: editing.name[0] || '?' }]);
      else setUsers(users.map(u => u.id === editing.id ? editing : u));
    }
    setEditing(null);
    setPassword('');
  };

  const toggleActive = (id: number) => {
    setUsers(users.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u));
    if (!isLocalId(id)) api.toggleUser(id).catch(() => {});
  };

  const deleteUser = (id: number) => {
    if (confirm('کاربر حذف شود؟')) {
      setUsers(users.filter(u => u.id !== id));
      if (!isLocalId(id)) api.deleteUser(id).catch(() => {});
    }
  };

  // ─── Edit Form ───
  if (editing) {
    const e = editing;
    const upd = (k: keyof UIUser, v: any) => setEditing({ ...e, [k]: v });
    const permissions = PERMISSIONS[e.role] || [];

    return (
      <div className="p-5 sm:p-6 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setEditing(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><X size={18} className="text-gray-500" /></button>
            <h1 className="text-xl font-black text-gray-800">{isNew ? 'کاربر جدید' : `ویرایش: ${e.name}`}</h1>
          </div>
          <button onClick={save} className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2"><Save size={16} /> ذخیره</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main form */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3 flex items-center gap-2"><User size={16} className="text-teal-500" /> اطلاعات شخصی</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">نام و نام خانوادگی</label>
                <input value={e.name} onChange={ev => upd('name', ev.target.value)} placeholder="علی محمدی" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">شماره موبایل</label>
                <input value={e.phone} onChange={ev => upd('phone', ev.target.value)} placeholder="09120000000" dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5"><Mail size={14} className="text-gray-400" /> آدرس ایمیل</label>
              <input value={e.email} onChange={ev => upd('email', ev.target.value)} placeholder="user@example.com" type="email" dir="ltr" className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-1.5"><Lock size={14} className="text-gray-400" /> {isNew ? 'رمز عبور' : 'رمز عبور جدید (خالی = بدون تغییر)'}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="حداقل ۸ کاراکتر"
                  dir="ltr"
                  className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 pl-12 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {password && password.length < 8 && <p className="text-xs text-red-400 mt-1">رمز عبور باید حداقل ۸ کاراکتر باشد</p>}
            </div>

            {/* Status */}
            <div className="pt-4 border-t border-gray-100 flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div className={`w-10 h-5 rounded-full relative transition-colors ${e.isActive ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => upd('isActive', !e.isActive)}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${e.isActive ? 'right-0.5' : 'left-0.5'}`} />
                </div>
                <span className="text-sm font-bold text-gray-700">{e.isActive ? '✅ فعال' : '⛔ غیرفعال'}</span>
              </label>
            </div>
          </div>

          {/* Role + Permissions */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3 flex items-center gap-2"><Shield size={16} className="text-purple-500" /> نقش کاربر</h3>
              <div className="space-y-2">
                {ROLES.map(r => (
                  <button key={r.id} onClick={() => upd('role', r.id)}
                    className={`w-full text-right p-3 rounded-xl border-2 transition-all ${e.role === r.id ? 'border-teal-400 bg-teal-50/50 shadow-sm' : 'border-gray-100 hover:border-gray-200 bg-white'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${r.color}`}>{r.label}</span>
                      {e.role === r.id && <span className="text-teal-600 text-xs font-black">✓</span>}
                    </div>
                    <p className="text-[10px] text-gray-400 leading-5">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Permissions preview */}
            {permissions.length > 0 && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="font-black text-gray-700 text-sm border-b border-gray-100 pb-3 mb-3">🔑 دسترسی‌های فعال</h3>
                <div className="space-y-1.5">
                  {permissions.map(p => (
                    <div key={p} className="flex items-center gap-2 text-xs text-gray-600">
                      <span className="w-1.5 h-1.5 bg-teal-500 rounded-full" /> {p}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── List ───
  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">مدیریت کاربران</h2><p className="text-sm text-gray-400 mt-0.5">{users.length} کاربر ثبت‌شده</p></div>
        <button onClick={openNew} className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 w-fit"><Plus size={16} /> کاربر جدید</button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {ROLES.map(role => (
          <div key={role.id} onClick={() => setRoleFilter(roleFilter === role.id ? 'all' : role.id)}
            className={`bg-white rounded-2xl p-3 text-center shadow-sm border-2 cursor-pointer transition-all ${roleFilter === role.id ? 'border-teal-400 shadow-md' : 'border-gray-100 hover:border-gray-200'}`}>
            <p className="text-2xl font-black text-gray-800">{users.filter(u => u.role === role.id).length}</p>
            <p className={`text-[10px] font-bold mt-1 px-1.5 py-0.5 rounded-full border ${role.color}`}>{role.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو بر اساس نام، ایمیل یا موبایل..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-right text-xs text-gray-400 font-bold px-5 py-4">کاربر</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden sm:table-cell">تماس</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4">نقش</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden lg:table-cell">آخرین ورود</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden md:table-cell">وضعیت</th>
              <th className="text-center text-xs text-gray-400 font-bold px-5 py-4">عملیات</th>
            </tr></thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id} className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <AvatarCircle name={user.name} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-gray-800">{user.name}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5" dir="ltr">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 hidden sm:table-cell"><p className="text-sm text-gray-600" dir="ltr">{user.phone}</p></td>
                  <td className="px-3 py-4"><RoleBadge role={user.role} /></td>
                  <td className="px-3 py-4 hidden lg:table-cell"><p className="text-xs text-gray-500 flex items-center gap-1"><Activity size={11} className="text-gray-400" />{user.lastLogin}</p></td>
                  <td className="px-3 py-4 hidden md:table-cell">
                    <button onClick={() => toggleActive(user.id)} className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all ${user.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'}`}>
                      {user.isActive ? '✅ فعال' : '⛔ غیرفعال'}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => openEdit(user)} className="w-8 h-8 bg-teal-50 hover:bg-teal-100 rounded-lg flex items-center justify-center transition-colors"><Edit2 size={14} className="text-teal-600" /></button>
                      {user.role !== 'super_admin' && (
                        <button onClick={() => deleteUser(user.id)} className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors"><Trash2 size={14} className="text-red-500" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="flex flex-col items-center py-16 text-gray-400"><User size={48} className="mb-3 opacity-20" /><p className="font-bold">کاربری یافت نشد</p></div>}
      </div>
    </div>
  );
}
