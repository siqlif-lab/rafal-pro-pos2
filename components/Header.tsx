
import React from 'react';
import { Bell, Search, User, LogOut, Clock, Wifi, Sun, Moon } from 'lucide-react';
import { useApp } from '../store';

const Header: React.FC = () => {
  const { activeView, user, logout, theme, toggleTheme } = useApp();
  const [now, setNow] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const titles: Record<string, string> = {
    dashboard: 'لوحة التحكم والمؤشرات',
    pos: 'نقطة البيع الكاشير',
    tables: 'إدارة الصالة والطاولات',
    inventory: 'المخزون والمواد الأولية',
    accounting: 'التقارير المالية والمحاسبة',
    customers: 'قاعدة بيانات العملاء',
    hr: 'إدارة الموظفين والرواتب',
    settings: 'إعدادات النظام والمنشأة',
  };

  const roleNames: Record<string, string> = {
    admin: 'مدير النظام',
    cashier: 'الكاشير المسؤول',
    waiter: 'موظف الصالة',
  };

  return (
    <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shrink-0 no-print shadow-sm z-10 transition-colors duration-300">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{titles[activeView] || 'نظام رفل'}</h1>
        <div className="hidden lg:flex items-center gap-3 px-5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-400 focus-within:text-blue-600 focus-within:border-blue-200 transition-all">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="البحث السريع..." 
            className="bg-transparent border-none focus:outline-none text-xs font-bold w-64 placeholder:text-slate-300 dark:text-slate-200"
          />
        </div>
      </div>

      <div className="flex items-center gap-5">
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-amber-400 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all border border-transparent hover:border-blue-100 dark:hover:border-slate-600 shadow-sm"
          title={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
        >
          {theme === 'light' ? <Moon size={20} fill="currentColor" /> : <Sun size={20} fill="currentColor" />}
        </button>

        {/* Connection Status */}
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl text-[10px] font-black border border-emerald-100 dark:border-emerald-800 uppercase tracking-widest">
          <Wifi size={14} />
          <span>متصل</span>
        </div>

        {/* Time Display */}
        <div className="hidden md:flex flex-col items-end text-slate-500 px-2">
          <div className="flex items-center gap-1.5 font-black text-slate-800 dark:text-slate-100 leading-tight text-sm">
            <Clock size={14} className="text-blue-500" />
            <span>{now.toLocaleTimeString('ar-SA', { hour12: true, hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{now.toLocaleDateString('ar-SA')}</span>
        </div>

        <div className="h-10 w-px bg-slate-100 dark:bg-slate-800 mx-1" />

        <button className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all relative group border border-transparent hover:border-blue-100 dark:hover:border-slate-600">
          <Bell size={20} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
        </button>

        <div className="flex items-center gap-3 pr-2 group cursor-pointer" onClick={logout}>
          <div className="text-left hidden md:block">
            <p className="text-sm font-black text-slate-800 dark:text-slate-100 leading-none">{user?.name}</p>
            <p className="text-[9px] text-cyan-600 dark:text-cyan-400 font-black uppercase mt-1 tracking-widest">{roleNames[user?.role || 'admin']}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 dark:group-hover:bg-white dark:group-hover:text-slate-900 transition-all duration-300 shadow-inner">
            <User size={22} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
