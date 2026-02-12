
import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../store';
import { ShieldCheck, CreditCard, Utensils, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useApp();
  const [selectedRole, setSelectedRole] = useState<'admin' | 'cashier' | 'waiter'>('admin');
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const roles = [
    { id: 'admin', label: 'المدير العام', icon: <ShieldCheck size={28} />, color: 'blue' },
    { id: 'cashier', label: 'الكاشير', icon: <CreditCard size={28} />, color: 'emerald' },
    { id: 'waiter', label: 'الويتر', icon: <Utensils size={28} />, color: 'orange' },
  ];

  // دالة تسجيل الدخول - تم تغليفها بـ useCallback لضمان ثبات المرجع
  const handleLogin = useCallback((providedPin?: string) => {
    const currentPin = providedPin || pin;
    if (currentPin.length < 4) return;

    const success = login(selectedRole, currentPin);
    if (!success) {
      setError(true);
      setPin('');
      // اهتزاز خفيف للموبايل عند الخطأ
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setTimeout(() => setError(false), 1000);
    }
  }, [pin, selectedRole, login]);

  // محاولة تسجيل الدخول تلقائياً بمجرد الوصول للرقم الرابع
  useEffect(() => {
    if (pin.length === 4) {
      const timer = setTimeout(() => {
        handleLogin();
      }, 150); // تأخير بسيط جداً ليتمكن المستخدم من رؤية النقطة الرابعة
      return () => clearTimeout(timer);
    }
  }, [pin, handleLogin]);

  // مستمع لوحة المفاتيح الفيزيائية
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // منع السلوك الافتراضي لبعض المفاتيح إذا لزم الأمر
      if (e.key >= '0' && e.key <= '9') {
        if (pin.length < 4) setPin(prev => prev + e.key);
      } else if (e.key === 'Enter') {
        handleLogin();
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        setPin(prev => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        setPin('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pin, handleLogin]);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-['Cairo']" dir="rtl">
      <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10 flex flex-col items-center gap-5">
            <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-blue-600/40 transform rotate-6 border-4 border-white/10">
              <span className="text-white text-5xl font-black italic">R</span>
            </div>
            <div>
              <h1 className="text-4xl font-black text-white tracking-tight">رفل <span className="text-cyan-400">برو</span></h1>
              <p className="text-slate-400 text-xs font-bold mt-2 tracking-[0.2em] uppercase">لإدارة المطاعم والكافيهات</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-10 space-y-10">
          
          {/* Role Selection */}
          <div className="space-y-4">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">اختر الدور الوظيفي للدخول</label>
            <div className="grid grid-cols-3 gap-4">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => { setSelectedRole(role.id as any); setPin(''); }}
                  className={`flex flex-col items-center gap-3 p-5 rounded-[2.5rem] transition-all border-2 active:scale-95
                    ${selectedRole === role.id 
                      ? 'bg-blue-50 border-cyan-500 scale-105 shadow-xl shadow-blue-600/10' 
                      : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                >
                  <div className={`${selectedRole === role.id ? 'text-blue-600' : 'text-slate-300'} transition-colors`}>
                    {role.icon}
                  </div>
                  <span className={`text-[11px] font-black ${selectedRole === role.id ? 'text-blue-900' : 'text-slate-400'}`}>
                    {role.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* PIN Input Dots */}
          <div className="space-y-6">
            <div className={`relative ${error ? 'animate-shake' : ''}`}>
              <div className="flex justify-center gap-4 mb-8">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i} 
                    className={`w-5 h-5 rounded-full border-2 transition-all duration-300
                      ${pin.length > i ? 'bg-cyan-500 border-cyan-500 scale-125 shadow-lg shadow-cyan-500/40' : 'bg-slate-100 border-slate-200'}`}
                  />
                ))}
              </div>
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-4 max-w-[320px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map(key => (
                <button
                  key={key}
                  tabIndex={-1}
                  onClick={() => {
                    if (key === 'C') setPin('');
                    else if (key === 'OK') handleLogin();
                    else handleKeyPress(key);
                  }}
                  className={`h-16 md:h-20 rounded-[1.8rem] font-black text-2xl transition-all active:scale-90
                    ${key === 'OK' ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/30' : 
                      key === 'C' ? 'bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-500' : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-100'}`}
                >
                  {key === 'OK' ? <ArrowRight className="mx-auto" /> : key}
                </button>
              ))}
            </div>
          </div>

          <div className="text-center pt-4">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest animate-pulse">النظام جاهز للاستلام .. أدخل الكود</p>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .animate-shake { animation: shake 0.1s ease-in-out 0s 3; }
      `}</style>
    </div>
  );
};

export default Login;
