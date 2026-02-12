
import React, { useState, useMemo } from 'react';
import { useApp } from '../store';
import { 
  Calculator, 
  DollarSign, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Printer, 
  Filter, 
  Receipt,
  Search,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  X,
  FileText,
  ChevronDown,
  Info,
  Calendar,
  Clock,
  ExternalLink
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Expense, Order } from '../types';

const Accounting: React.FC = () => {
  const { orders, expenses, addExpense, deleteExpense, settings, theme } = useApp();
  const [activeTab, setActiveTab] = useState<'summary' | 'expenses' | 'reports'>('summary');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [newExp, setNewExp] = useState({ category: 'supplies', description: '', amount: '' });

  const expenseCategories = [
    { id: 'all', name: 'الكل' },
    { id: 'supplies', name: 'مشتريات مواد' },
    { id: 'salary', name: 'رواتب' },
    { id: 'rent', name: 'إيجار' },
    { id: 'utilities', name: 'خدمات (ماء/كهرباء)' },
    { id: 'other', name: 'أخرى' },
  ];

  const filteredOrders = useMemo(() => orders.filter(o => {
    const d = o.createdAt.split('T')[0];
    return d >= dateRange.start && d <= dateRange.end;
  }), [orders, dateRange]);

  const filteredExpenses = useMemo(() => expenses.filter(e => {
    const d = e.date.split('T')[0];
    const matchesSearch = e.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || e.category === selectedCategory;
    return d >= dateRange.start && d <= dateRange.end && matchesSearch && matchesCategory;
  }), [expenses, dateRange, searchTerm, selectedCategory]);

  const totalRevenue = useMemo(() => filteredOrders.reduce((acc, o) => acc + o.total, 0), [filteredOrders]);
  const totalTax = useMemo(() => filteredOrders.reduce((acc, o) => acc + o.tax, 0), [filteredOrders]);
  const totalService = useMemo(() => filteredOrders.reduce((acc, o) => acc + o.serviceCharge, 0), [filteredOrders]);
  const totalExpenses = useMemo(() => filteredExpenses.reduce((acc, e) => acc + e.amount, 0), [filteredExpenses]);
  const netProfit = totalRevenue - totalTax - totalExpenses;

  const expenseDistribution = useMemo(() => {
    return expenseCategories.filter(c => c.id !== 'all').map(cat => {
      const amount = filteredExpenses.filter(e => e.category === cat.id).reduce((acc, e) => acc + e.amount, 0);
      return { name: cat.name, value: amount };
    }).filter(item => item.value > 0);
  }, [filteredExpenses]);

  const chartData = [
    { name: 'المبيعات', value: totalRevenue, color: '#3b82f6' },
    { name: 'المصاريف', value: totalExpenses, color: '#ef4444' },
    { name: 'الضرائب', value: totalTax, color: '#f59e0b' },
    { name: 'الصافي', value: netProfit > 0 ? netProfit : 0, color: '#10b981' }
  ];

  const handleAddExp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.amount || !newExp.description) return;
    addExpense({
      category: newExp.category as any,
      description: newExp.description,
      amount: parseFloat(newExp.amount),
      date: new Date().toISOString()
    });
    setNewExp({ category: 'supplies', description: '', amount: '' });
    setShowExpenseModal(false);
  };

  const handlePrintSingleExpense = (exp: Expense) => {
    const catName = expenseCategories.find(c => c.id === exp.category)?.name || 'أخرى';
    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; width: 80mm; padding: 10px; text-align: center;" dir="rtl">
        <h2 style="margin:0">${settings.name}</h2>
        <h3 style="margin: 10px 0; background:#f0f0f0; padding:8px; border-radius:5px;">وصل صرف مصروفات</h3>
        <p style="font-size: 12px; margin-bottom:15px;">رقم العملية: #${exp.id.slice(-6)}</p>
        
        <hr style="border: 0.5px dashed #000;"/>
        
        <div style="text-align: right; font-size: 14px; margin: 15px 0; line-height: 1.8;">
          <div style="display:flex; justify-content: space-between;"><span>التاريخ:</span><span>${new Date(exp.date).toLocaleDateString('ar-SA')}</span></div>
          <div style="display:flex; justify-content: space-between;"><span>الوقت:</span><span>${new Date(exp.date).toLocaleTimeString('ar-SA')}</span></div>
          <div style="display:flex; justify-content: space-between;"><span>الفئة:</span><span style="font-weight:bold;">${catName}</span></div>
          <div style="margin-top:10px;"><span>البيان:</span></div>
          <div style="background:#f9f9f9; padding:8px; font-weight:bold; border:1px solid #eee; margin-top:5px;">${exp.description}</div>
        </div>

        <div style="font-size: 22px; font-weight: 900; background: #000; color:#fff; padding: 12px; margin-top: 20px; border-radius:8px;">
          المبلغ: ${exp.amount.toLocaleString()} ${settings.currency}
        </div>

        <div style="margin-top: 40px; display:flex; justify-content: space-between; font-size:12px;">
          <div style="text-align:center; border-top: 1px solid #000; width:40%; padding-top:5px;">توقيع المحاسب</div>
          <div style="text-align:center; border-top: 1px solid #000; width:40%; padding-top:5px;">توقيع المستلم</div>
        </div>

        <p style="text-align: center; font-size: 9px; margin-top: 30px; color:#777;">نظام رفل برو | ${new Date().toLocaleString('ar-SA')}</p>
      </div>
    `;
    const win = window.open('', '_blank');
    win?.document.write(`<html><head><title>وصل صرف</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"></head><body onload="window.print();window.close()">${printContent}</body></html>`);
    win?.document.close();
  };

  const handlePrintFilteredExpenses = () => {
    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; width: 80mm; padding: 5px;" dir="rtl">
        <div style="text-align: center;">
          <h2 style="margin:0">${settings.name}</h2>
          <h3 style="margin: 5px 0; background:#eee; padding:5px;">كشف المصروفات التفصيلي</h3>
          <p style="font-size: 11px; margin-bottom:10px;">الفترة: ${dateRange.start} إلى ${dateRange.end}</p>
        </div>
        <hr style="border: 0.5px dashed #000;"/>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: right; margin-top:10px;">
          <thead>
            <tr style="background:#f0f0f0;">
              <th style="padding:5px; border-bottom:1px solid #000;">التاريخ</th>
              <th style="padding:5px; border-bottom:1px solid #000;">البيان</th>
              <th style="padding:5px; border-bottom:1px solid #000; text-align:left;">المبلغ</th>
            </tr>
          </thead>
          <tbody>
            ${filteredExpenses.map(exp => `
              <tr>
                <td style="padding:5px; border-bottom:0.2px solid #eee;">${new Date(exp.date).toLocaleDateString('ar-SA')}</td>
                <td style="padding:5px; border-bottom:0.2px solid #eee;">${exp.description}</td>
                <td style="padding:5px; border-bottom:0.2px solid #eee; text-align:left; font-weight:bold;">${exp.amount.toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="font-size: 16px; font-weight: 900; background: #eee; padding: 10px; margin-top: 15px; display:flex; justify-content: space-between;">
          <span>إجمالي المصروفات:</span>
          <span>${totalExpenses.toLocaleString()} ${settings.currency}</span>
        </div>

        <p style="text-align: center; font-size: 9px; margin-top: 25px; border-top: 0.5px solid #eee; padding-top:10px; color:#777;">تم الاستخراج بواسطة نظام رفل برو | ${new Date().toLocaleString('ar-SA')}</p>
      </div>
    `;
    const win = window.open('', '_blank');
    win?.document.write(`<html><head><title>كشف مصروفات</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"></head><body onload="window.print();window.close()">${printContent}</body></html>`);
    win?.document.close();
  };

  const handlePrintReport = (type: 'custom' | 'daily' | 'weekly' | 'monthly' | 'yearly') => {
    let start = dateRange.start;
    let end = dateRange.end;
    const now = new Date();
    
    if (type === 'daily') {
      start = end = now.toISOString().split('T')[0];
    } else if (type === 'weekly') {
      const lastWeek = new Date();
      lastWeek.setDate(now.getDate() - 7);
      start = lastWeek.toISOString().split('T')[0];
      end = now.toISOString().split('T')[0];
    } else if (type === 'monthly') {
      start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      end = now.toISOString().split('T')[0];
    } else if (type === 'yearly') {
      start = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
      end = now.toISOString().split('T')[0];
    }

    const reportOrders = orders.filter(o => {
      const d = o.createdAt.split('T')[0];
      return d >= start && d <= end;
    });
    const reportExpenses = expenses.filter(e => {
      const d = e.date.split('T')[0];
      return d >= start && d <= end;
    });

    const rRevenue = reportOrders.reduce((acc, o) => acc + o.total, 0);
    const rTax = reportOrders.reduce((acc, o) => acc + o.tax, 0);
    const rService = reportOrders.reduce((acc, o) => acc + o.serviceCharge, 0);
    const rExpTotal = reportExpenses.reduce((acc, e) => acc + e.amount, 0);
    const rNet = rRevenue - rTax - rExpTotal;

    const expBreakdown = expenseCategories.filter(c => c.id !== 'all').map(cat => {
      const amount = reportExpenses.filter(e => e.category === cat.id).reduce((acc, e) => acc + e.amount, 0);
      return amount > 0 ? `<div style="display:flex; justify-content: space-between; font-size:12px; margin-bottom:3px;"><span>${cat.name}:</span><span>${amount.toLocaleString()}</span></div>` : '';
    }).join('');

    const titleMap = { daily: 'يومي', weekly: 'أسبوعي', monthly: 'شهري', yearly: 'سنوي', custom: 'مخصص' };

    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; width: 80mm; padding: 5px;" dir="rtl">
        <div style="text-align: center;">
          <h2 style="margin:0">${settings.name}</h2>
          <h3 style="margin: 5px 0; background:#f0f0f0; padding:5px;">تقرير مالي ${titleMap[type]}</h3>
          <p style="font-size: 11px; margin-bottom:10px;">الفترة: ${start} إلى ${end}</p>
        </div>
        <hr style="border: 0.5px dashed #000;"/>
        
        <div style="font-size: 13px;">
          <p style="font-weight:bold; text-decoration: underline; margin-bottom:8px;">1. ملخص المبيعات والضرائب:</p>
          <div style="display:flex; justify-content: space-between; margin-bottom:5px;"><span>إجمالي الفواتير:</span><span>${rRevenue.toLocaleString()}</span></div>
          <div style="display:flex; justify-content: space-between; margin-bottom:5px;"><span>الضرائب (VAT):</span><span>${rTax.toLocaleString()}</span></div>
          <div style="display:flex; justify-content: space-between; margin-bottom:5px;"><span>رسوم الخدمة:</span><span>${rService.toLocaleString()}</span></div>
          <div style="display:flex; justify-content: space-between; font-weight:bold; background:#eee; padding:3px; margin-top:5px;"><span>صافي المبيعات الكلي:</span><span>${(rRevenue - rTax - rService).toLocaleString()}</span></div>
        </div>

        <div style="font-size: 13px; margin-top:15px;">
          <p style="font-weight:bold; text-decoration: underline; margin-bottom:8px;">2. تفاصيل المصروفات:</p>
          ${expBreakdown || '<p style="font-size:11px; color:#666; text-align:center;">لا توجد مصاريف مسجلة لهذه الفترة</p>'}
          <hr style="border: 0.2px solid #ddd;"/>
          <div style="display:flex; justify-content: space-between; font-weight:bold; background:#eee; padding:3px;"><span>إجمالي المصروفات:</span><span>${rExpTotal.toLocaleString()}</span></div>
        </div>

        <hr style="border: 1px solid #000; margin: 15px 0;"/>
        
        <div style="text-align:center;">
           <div style="font-size:16px; font-weight:900;">الربح الصافي النهائي</div>
           <div style="font-size:24px; font-weight:900; color:${rNet >= 0 ? '#10b981' : '#ef4444'}">${rNet.toLocaleString()} ${settings.currency}</div>
        </div>

        <p style="text-align: center; font-size: 9px; margin-top: 25px; border-top: 0.5px solid #eee; padding-top:10px; color:#777;">تم الاستخراج بواسطة نظام رفل برو | ${new Date().toLocaleString('ar-SA')}</p>
      </div>
    `;
    const win = window.open('', '_blank');
    win?.document.write(`<html><head><title>تقرير ${titleMap[type]}</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"></head><body onload="window.print();window.close()">${printContent}</body></html>`);
    win?.document.close();
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">الإدارة المالية والتقارير</h2>
          <p className="text-slate-500 mt-1">إدارة الأرباح، سجل الصرفيات، والتحليل المالي</p>
        </div>
        <div className="flex bg-white dark:bg-slate-900 p-2 rounded-[2.2rem] border border-slate-200 dark:border-slate-800 shadow-sm">
          <button onClick={() => setActiveTab('summary')} className={`px-8 py-3 rounded-[1.6rem] font-black text-sm transition-all ${activeTab === 'summary' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>الملخص</button>
          <button onClick={() => setActiveTab('expenses')} className={`px-8 py-3 rounded-[1.6rem] font-black text-sm transition-all ${activeTab === 'expenses' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>الصرفيات</button>
          <button onClick={() => setActiveTab('reports')} className={`px-8 py-3 rounded-[1.6rem] font-black text-sm transition-all ${activeTab === 'reports' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>التقارير</button>
        </div>
      </div>

      {activeTab === 'reports' ? (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
           {/* Reporting Quick Actions Panel */}
           <div className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-10">
                 <div>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                       <Printer className="text-blue-600" />
                       استخراج تقارير الطباعة
                    </h3>
                    <p className="text-slate-400 mt-2">اختر الفترة الزمنية المطلوبة لطباعة التقرير المالي المفصل</p>
                 </div>
                 <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-3 rounded-2xl flex items-center gap-3">
                    <CalendarDays className="text-blue-600" size={20} />
                    <span className="text-sm font-black text-blue-800 dark:text-blue-300">نظام التقارير الذكي</span>
                 </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 <button 
                  onClick={() => handlePrintReport('daily')}
                  className="group relative overflow-hidden p-8 bg-slate-900 text-white rounded-[2.5rem] shadow-xl hover:-translate-y-2 transition-all active:scale-95"
                 >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
                    <div className="flex flex-col items-center gap-4 relative z-10">
                       <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-slate-900 transition-colors">
                          <Clock size={32} />
                       </div>
                       <div className="text-center">
                          <h4 className="text-lg font-black">تقرير اليوم</h4>
                          <p className="text-[10px] opacity-60 font-bold uppercase mt-1">كشف حساب الـ 24 ساعة</p>
                       </div>
                    </div>
                 </button>

                 <button 
                  onClick={() => handlePrintReport('weekly')}
                  className="group relative overflow-hidden p-8 bg-blue-600 text-white rounded-[2.5rem] shadow-xl hover:-translate-y-2 transition-all active:scale-95"
                 >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
                    <div className="flex flex-col items-center gap-4 relative z-10">
                       <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-blue-600 transition-colors">
                          <Calendar size={32} />
                       </div>
                       <div className="text-center">
                          <h4 className="text-lg font-black">تقرير أسبوعي</h4>
                          <p className="text-[10px] opacity-60 font-bold uppercase mt-1">آخر 7 أيام عمل</p>
                       </div>
                    </div>
                 </button>

                 <button 
                  onClick={() => handlePrintReport('monthly')}
                  className="group relative overflow-hidden p-8 bg-emerald-600 text-white rounded-[2.5rem] shadow-xl hover:-translate-y-2 transition-all active:scale-95"
                 >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
                    <div className="flex flex-col items-center gap-4 relative z-10">
                       <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-emerald-600 transition-colors">
                          <FileText size={32} />
                       </div>
                       <div className="text-center">
                          <h4 className="text-lg font-black">تقرير شهري</h4>
                          <p className="text-[10px] opacity-60 font-bold uppercase mt-1">الشهر الحالي بالكامل</p>
                       </div>
                    </div>
                 </button>

                 <button 
                  onClick={() => handlePrintReport('custom')}
                  className="group relative overflow-hidden p-8 bg-amber-500 text-white rounded-[2.5rem] shadow-xl hover:-translate-y-2 transition-all active:scale-95"
                 >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
                    <div className="flex flex-col items-center gap-4 relative z-10">
                       <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-amber-500 transition-colors">
                          <Filter size={32} />
                       </div>
                       <div className="text-center">
                          <h4 className="text-lg font-black">تاريخ مخصص</h4>
                          <p className="text-[10px] opacity-60 font-bold uppercase mt-1">بناءً على اختيارك للفلتر</p>
                       </div>
                    </div>
                 </button>
              </div>

              <div className="mt-12 p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm"><Info size={24}/></div>
                       <div>
                          <h5 className="font-black text-slate-800 dark:text-slate-100">فلترة مخصصة للفترات</h5>
                          <p className="text-[11px] text-slate-500 font-bold">يمكنك تحديد تاريخ البداية والنهاية يدوياً لطباعة أي فترة زمنية</p>
                       </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase pr-2">من تاريخ</label>
                          <input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} className="px-5 py-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 outline-none font-black text-sm dark:text-white shadow-sm" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase pr-2">إلى تاريخ</label>
                          <input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} className="px-5 py-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 outline-none font-black text-sm dark:text-white shadow-sm" />
                        </div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-8 flex items-center gap-3"><PieChartIcon className="text-red-600"/> تحليل توزيع المصاريف</h3>
                <div className="h-[300px] relative">
                  {expenseDistribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseDistribution}
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {expenseDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#6366f1'][index % 5]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{borderRadius: '15px', border: 'none'}} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-300 font-bold">لا توجد بيانات كافية</div>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-3"><Calculator className="text-blue-600"/> المقارنة المالية للفترة</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-5 bg-blue-50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-800">
                    <div className="flex items-center gap-3">
                      <ArrowUpRight className="text-emerald-500" />
                      <span className="text-sm font-black text-slate-600 dark:text-slate-300">متوسط مبيعات الطلب</span>
                    </div>
                    <span className="text-lg font-black text-blue-600">{(totalRevenue / (filteredOrders.length || 1)).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-5 bg-red-50 dark:bg-red-900/10 rounded-3xl border border-red-100 dark:border-red-800">
                    <div className="flex items-center gap-3">
                      <ArrowDownRight className="text-red-500" />
                      <span className="text-sm font-black text-slate-600 dark:text-slate-300">نسبة المصاريف للإيرادات</span>
                    </div>
                    <span className="text-lg font-black text-red-600">%{((totalExpenses / (totalRevenue || 1)) * 100).toFixed(1)}</span>
                  </div>
                </div>
                <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] shadow-xl">
                   <p className="text-[10px] font-black uppercase opacity-60 mb-2">إجمالي التدفق النقدي للفترة</p>
                   <div className="text-4xl font-black">{(totalRevenue - totalExpenses).toLocaleString()} <span className="text-sm">د.ع</span></div>
                </div>
              </div>
           </div>
        </div>
      ) : activeTab === 'summary' ? (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.8rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl flex items-center justify-center mb-6"><TrendingUp size={28}/></div>
              <p className="text-slate-400 text-[10px] font-black uppercase mb-1">المبيعات</p>
              <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">{totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.8rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-2xl flex items-center justify-center mb-6"><TrendingDown size={28}/></div>
              <p className="text-slate-400 text-[10px] font-black uppercase mb-1">المصاريف</p>
              <h3 className="text-3xl font-black text-red-500">{totalExpenses.toLocaleString()}</h3>
            </div>
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.8rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-2xl flex items-center justify-center mb-6"><Receipt size={28}/></div>
              <p className="text-slate-400 text-[10px] font-black uppercase mb-1">الضرائب</p>
              <h3 className="text-3xl font-black text-amber-600">{totalTax.toLocaleString()}</h3>
            </div>
            <div className={`p-8 rounded-[2.8rem] text-white shadow-2xl transition-all ${netProfit >= 0 ? 'bg-emerald-600' : 'bg-rose-600'}`}>
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-6"><DollarSign size={28}/></div>
              <p className="text-white/60 text-[10px] font-black uppercase mb-1">الربح الصافي</p>
              <h3 className="text-3xl font-black">{netProfit.toLocaleString()} <span className="text-xs">{settings.currency}</span></h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
               <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-8 flex items-center gap-3"><FileText className="text-blue-600"/> العمليات الأخيرة</h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-right">
                   <thead>
                     <tr className="text-slate-400 text-[10px] font-black uppercase border-b border-slate-50 dark:border-slate-800">
                       <th className="px-6 py-4">البيان</th>
                       <th className="px-6 py-4">النوع</th>
                       <th className="px-6 py-4 text-left">المبلغ</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                     {[...filteredOrders.slice(0, 6), ...filteredExpenses.slice(0, 6)].sort((a,b) => new Date((b as any).createdAt || (b as any).date).getTime() - new Date((a as any).createdAt || (a as any).date).getTime()).map((move: any, i) => (
                       <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                         <td className="px-6 py-4">
                           <p className="text-sm font-black text-slate-800 dark:text-slate-100">{move.orderNumber ? `فاتورة #${move.orderNumber}` : move.description}</p>
                           <p className="text-[10px] text-slate-400 font-bold">{new Date(move.createdAt || move.date).toLocaleTimeString('ar-SA')}</p>
                         </td>
                         <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-xl text-[9px] font-black ${move.orderNumber ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                              {move.orderNumber ? 'مبيعات' : 'مصروفات'}
                            </span>
                         </td>
                         <td className={`px-6 py-4 text-lg font-black text-left tabular-nums ${move.orderNumber ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {move.total ? move.total.toLocaleString() : move.amount.toLocaleString()}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>

            <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-8 flex items-center gap-3"><BarChart3 className="text-blue-600"/> نسب التوزيع</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '15px', border: 'none'}} />
                    <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 space-y-4">
                 {chartData.map(c => (
                   <div key={c.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: c.color}} />
                        <span className="text-xs font-black text-slate-500">{c.name}</span>
                      </div>
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100">{c.value.toLocaleString()}</span>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
             <div className="flex flex-wrap items-center gap-4 flex-1">
                <div className="relative w-full max-w-xs">
                    <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="بحث بالبيان..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-3.5 pr-14 text-sm font-black outline-none dark:text-white" />
                </div>
                <div className="relative w-full max-w-xs">
                    <Filter className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-3.5 pr-14 pl-6 text-sm font-black outline-none dark:text-white appearance-none">
                       {expenseCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                </div>
             </div>
             <div className="flex gap-4 w-full md:w-auto">
                <button onClick={handlePrintFilteredExpenses} className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-2xl font-black shadow-sm active:scale-95 transition-all">
                    <Printer size={22} /> طباعة الكشف الشامل
                </button>
                <button onClick={() => setShowExpenseModal(true)} className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-red-600 text-white rounded-2xl font-black shadow-xl active:scale-95 transition-all">
                    <Plus size={22} /> تسجيل مصروف جديد
                </button>
             </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 text-[11px] font-black uppercase">
                <tr>
                  <th className="px-10 py-6">التاريخ</th>
                  <th className="px-10 py-6">الفئة</th>
                  <th className="px-10 py-6">البيان</th>
                  <th className="px-10 py-6 text-left">المبلغ</th>
                  <th className="px-10 py-6 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredExpenses.length === 0 ? (
                  <tr><td colSpan={5} className="py-20 text-center text-slate-300 font-black">لا توجد مصاريف مطابقة للبحث</td></tr>
                ) : (
                  filteredExpenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="px-10 py-6 text-sm font-bold text-slate-500">{new Date(exp.date).toLocaleDateString('ar-SA')}</td>
                      <td className="px-10 py-6">
                        <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase">
                          {expenseCategories.find(c => c.id === exp.category)?.name}
                        </span>
                      </td>
                      <td className="px-10 py-6 text-sm font-black text-slate-800 dark:text-slate-100">{exp.description}</td>
                      <td className="px-10 py-6 text-xl font-black text-red-600 text-left tabular-nums">{exp.amount.toLocaleString()}</td>
                      <td className="px-10 py-6">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => handlePrintSingleExpense(exp)} className="p-3 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all" title="طباعة الوصل الفردي">
                            <Printer size={20}/>
                          </button>
                          <button onClick={() => deleteExpense(exp.id)} className="p-3 text-slate-300 hover:text-red-500 transition-all" title="حذف">
                            <Trash2 size={20}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-8">تسجيل مصروف جديد</h3>
            <form onSubmit={handleAddExp} className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase mb-3 pr-2">الفئة</label>
                <select value={newExp.category} onChange={e => setNewExp({...newExp, category: e.target.value})} className="w-full p-5 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-[1.6rem] font-black outline-none appearance-none">
                  {expenseCategories.filter(c => c.id !== 'all').map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase mb-3 pr-2">البيان</label>
                <input required type="text" value={newExp.description} onChange={e => setNewExp({...newExp, description: e.target.value})} className="w-full p-5 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-[1.6rem] font-black outline-none" placeholder="وصف المصروف..." />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase mb-3 pr-2">المبلغ (د.ع)</label>
                <input required type="number" value={newExp.amount} onChange={e => setNewExp({...newExp, amount: e.target.value})} className="w-full p-5 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-[1.6rem] font-black text-2xl outline-none" placeholder="0.00" />
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowExpenseModal(false)} className="flex-1 py-5 text-slate-400 font-black">إلغاء</button>
                <button type="submit" className="flex-[2] py-5 bg-red-600 text-white rounded-[1.8rem] font-black shadow-xl shadow-red-600/20 active:scale-95 transition-all">تأكيد الصرف</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounting;
