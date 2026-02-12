
import React from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Utensils, 
  ArrowUpRight, 
  ArrowDownRight,
  ShoppingCart,
  Zap,
  LayoutGrid,
  Bike,
  ShoppingBag,
  Star,
  ChevronLeft,
  PieChart as PieChartIcon,
  Flame,
  ArrowRight,
  PlusCircle,
  Headset,
  PhoneCall,
  MessageSquareCode
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useApp } from '../store';

const Dashboard: React.FC = () => {
  const { orders, products, setActiveView, settings, theme } = useApp();

  const stats = [
    { title: 'الطلبات اليوم', value: '85', change: '+12%', isUp: true, icon: <Utensils className="text-orange-500" />, bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { title: 'المبيعات اليوم', value: '23,500 د.ع', change: '+8%', isUp: true, icon: <DollarSign className="text-emerald-500" />, bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { title: 'إجمالي العملاء', value: '342', change: '+2.4%', isUp: true, icon: <Users className="text-blue-500" />, bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { title: 'متوسط الطلب', value: '15,250 د.ع', change: '-3%', isUp: false, icon: <TrendingUp className="text-purple-500" />, bg: 'bg-purple-50 dark:bg-purple-900/20' },
  ];

  const salesData = [
    { name: '10ص', sales: 40000 },
    { name: '12م', sales: 80000 },
    { name: '2م', sales: 120000 },
    { name: '4م', sales: 90000 },
    { name: '6م', sales: 150000 },
    { name: '8م', sales: 210000 },
    { name: '10م', sales: 180000 },
  ];

  const bestSellers = [
    { name: 'شاورما دجاج جامبو', sales: 45, trend: '+5%', color: 'bg-blue-500' },
    { name: 'بيتزا مارجريتا كبير', sales: 32, trend: '+12%', color: 'bg-emerald-500' },
    { name: 'برجر لحم كلاسيك', sales: 28, trend: '-2%', color: 'bg-orange-500' },
    { name: 'كباب لحم عراقي', sales: 24, trend: '+8%', color: 'bg-purple-500' },
    { name: 'عصير برتقال فريش', sales: 19, trend: '+15%', color: 'bg-cyan-500' },
  ];

  const orderTypeData = [
    { name: 'صالة', value: 45, color: '#3b82f6' },
    { name: 'سفري', value: 35, color: '#10b981' },
    { name: 'توصيل', value: 20, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-8 pb-32 animate-in fade-in duration-500">
      
      {/* 1. Header Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-5 transition-all hover:shadow-xl hover:-translate-y-1">
            <div className={`w-16 h-16 rounded-2xl ${stat.bg} flex items-center justify-center shrink-0`}>
              {React.cloneElement(stat.icon as React.ReactElement, { size: 32 })}
            </div>
            <div className="flex-1">
              <p className="text-slate-400 dark:text-slate-500 text-xs font-black uppercase tracking-widest">{stat.title}</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1 tabular-nums">{stat.value}</h3>
              <div className="flex items-center gap-1 mt-1">
                {stat.isUp ? <ArrowUpRight size={14} className="text-emerald-500" /> : <ArrowDownRight size={14} className="text-red-500" />}
                <span className={`text-[10px] font-black ${stat.isUp ? 'text-emerald-500' : 'text-red-500'}`}>{stat.change} منذ أمس</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Massive POS Action Button */}
      <div className="relative group">
        <div className="absolute inset-0 bg-blue-600 rounded-[3rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
        <button 
          onClick={() => setActiveView('pos')}
          className="relative w-full overflow-hidden bg-slate-900 dark:bg-blue-600 p-1 rounded-[3rem] transition-all hover:scale-[1.01] active:scale-95 shadow-2xl"
        >
          <div className="bg-white/5 backdrop-blur-sm p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-8">
              <div className="w-24 h-24 bg-white text-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl group-hover:rotate-6 transition-transform">
                <PlusCircle size={48} />
              </div>
              <div className="text-right md:text-right text-center">
                <h2 className="text-3xl md:text-5xl font-black text-white leading-tight">بدء عملية بيع جديدة</h2>
                <p className="text-blue-200 font-bold mt-3 text-lg opacity-80">افتح واجهة الكاشير ونقطة البيع المتكاملة الآن</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-white">
              <span className="text-xl font-black hidden md:block">اضغط للدخول</span>
              <div className="w-20 h-20 rounded-full border-4 border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-blue-600 transition-all">
                <ArrowRight size={32} />
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* 3. Main Data Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Sales Chart */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                <TrendingUp className="text-blue-600" />
                تحليل المبيعات للساعات الماضية
              </h3>
              <p className="text-slate-400 text-sm mt-1">تتبع التدفق النقدي والطلبات لحظياً</p>
            </div>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} barGap={12}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 900 }} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dx={-15} />
                <Tooltip 
                  cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f8fafc' }}
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', 
                    border: 'none', 
                    borderRadius: '24px', 
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
                    padding: '15px'
                  }} 
                />
                <Bar dataKey="sales" name="المبيعات" fill="#3b82f6" radius={[12, 12, 0, 0]} barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Best Sellers & Distribution */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Best Sellers Card */}
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-8 flex items-center gap-3">
              <Flame className="text-orange-500" />
              الأكثر مبيعاً اليوم
            </h3>
            <div className="space-y-6">
              {bestSellers.map((item, i) => (
                <div key={i} className="group">
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <h4 className="font-black text-slate-700 dark:text-slate-200 text-sm">{item.name}</h4>
                      <p className="text-[10px] text-emerald-500 font-bold">{item.trend} نمو اليوم</p>
                    </div>
                    <span className="text-sm font-black text-slate-900 dark:text-slate-100">{item.sales} طلب</span>
                  </div>
                  <div className="h-3 w-full bg-slate-50 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className={`h-full ${item.color} rounded-full transition-all duration-1000 group-hover:brightness-110 shadow-lg`} 
                      style={{ width: `${(item.sales / 50) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue Distribution Pie */}
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-3">
              <PieChartIcon className="text-purple-600" />
              توزيع نوع الطلبات
            </h3>
            <div className="h-[200px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderTypeData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {orderTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '15px', border: 'none', fontStyle: 'Cairo' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-black text-slate-400 uppercase">الإجمالي</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">100%</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4">
               {orderTypeData.map((item, i) => (
                 <div key={i} className="text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                      <span className="text-[10px] font-black text-slate-500">{item.name}</span>
                    </div>
                    <p className="text-sm font-black text-slate-800 dark:text-slate-100">{item.value}%</p>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Professional Technical Support Section */}
      <div className="mt-12 bg-[#0f172a] dark:bg-blue-600/10 rounded-[3rem] p-10 md:p-14 relative overflow-hidden border border-white/5 shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-blue-500 rounded-full blur-[100px]" />
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-cyan-500 rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-right">
            <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-[2.5rem] flex items-center justify-center shadow-2xl border border-white/10">
              <Headset size={48} className="text-blue-400" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">الدعم الفني والتقني المباشر</h3>
              <p className="text-slate-400 dark:text-blue-200/60 font-bold mt-2 text-lg">هل تواجه مشكلة؟ فريق رفل برو متاح لخدمتكم على مدار الساعة</p>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-start gap-4">
            <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] mb-1">للتواصل المباشر مع المطورين</p>
            <a 
              href="tel:07744161444" 
              className="group flex items-center gap-5 px-10 py-6 bg-white rounded-[2.2rem] transition-all hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
            >
              <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg">
                <PhoneCall size={24} />
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-black text-slate-900 tracking-tighter tabular-nums">07744161444</span>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest text-left">اتصال / واتساب</span>
              </div>
            </a>
          </div>
        </div>
        
        <div className="mt-10 flex items-center justify-center md:justify-start gap-6 pt-10 border-t border-white/5">
           <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <MessageSquareCode size={16} />
              <span>تحديثات النظام تلقائية</span>
           </div>
           <div className="w-1 h-1 bg-slate-700 rounded-full" />
           <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <Zap size={16} className="text-amber-500" />
              <span>استجابة سريعة للاستفسارات</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
