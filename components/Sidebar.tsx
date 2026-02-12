
import React from 'react';
import { useApp } from '../store';
import { MENU_ITEMS } from '../constants';

const Sidebar: React.FC = () => {
  const { activeView, setActiveView, user, logout } = useApp();

  const filteredMenuItems = MENU_ITEMS.filter(item => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'cashier') {
      return ['pos', 'tables', 'customers'].includes(item.id);
    }
    if (user.role === 'waiter') {
      return ['tables', 'pos'].includes(item.id);
    }
    return false;
  });

  return (
    <aside className="w-24 md:w-80 bg-[#0f172a] text-white flex flex-col shrink-0 no-print transition-all duration-300 border-l border-white/5 shadow-2xl z-20">
      {/* Brand Section */}
      <div className="h-28 flex items-center px-8 border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-2xl shadow-blue-500/20 transform rotate-3 border border-white/20">
            <span className="text-3xl font-black italic text-white">R</span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-2xl font-black tracking-tight leading-none text-white">رفل <span className="text-cyan-400">برو</span></h1>
            <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-[0.2em] opacity-80">لإدارة المطاعم والكافيهات</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto no-scrollbar">
        {filteredMenuItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-5 px-6 py-4.5 rounded-[1.8rem] transition-all duration-500 group relative
                ${isActive 
                  ? 'bg-gradient-to-l from-blue-600 to-blue-500 text-white shadow-2xl shadow-blue-600/40 translate-x-1' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <div className={`transition-all duration-500 ${isActive ? 'scale-110' : 'group-hover:scale-110 text-slate-500 group-hover:text-cyan-400'}`}>
                {item.icon}
              </div>
              <span className={`hidden md:block font-black text-[15px] tracking-tight ${isActive ? 'text-white' : 'text-slate-400'}`}>
                {item.label}
              </span>
              
              {isActive && (
                <div className="absolute left-2 w-1.5 h-8 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-6 border-t border-white/5 bg-black/20">
        <button 
          onClick={logout}
          className="w-full flex items-center justify-center md:justify-start gap-4 px-6 py-5 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-[1.8rem] transition-all font-black text-sm group"
        >
          <div className="rotate-180 transition-transform group-hover:translate-x-1">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </div>
          <span className="hidden md:block">تسجيل الخروج</span>
        </button>
      </div>

      <style>{`
        .py-4\\.5 { padding-top: 1.125rem; padding-bottom: 1.125rem; }
      `}</style>
    </aside>
  );
};

export default Sidebar;
