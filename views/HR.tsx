
import React, { useState } from 'react';
import { UserSquare2, DollarSign, Calendar, Plus, Search, Trash2, Edit2, X, Check, Printer, Clock, Percent, Tag } from 'lucide-react';
import { useApp } from '../store';
import { Employee } from '../types';

const HR: React.FC = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee, settings } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for Add/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    baseSalary: '',
    hireDate: new Date().toISOString().split('T')[0],
    discountType: 'fixed' as 'fixed' | 'percent',
    discountValue: ''
  });

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    emp.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSalaries = employees.reduce((acc, emp) => acc + emp.baseSalary, 0);

  const handleOpenModal = (emp?: Employee) => {
    if (emp) {
      setEditingEmployee(emp);
      setFormData({
        name: emp.name,
        role: emp.role,
        baseSalary: emp.baseSalary.toString(),
        hireDate: emp.hireDate,
        discountType: emp.discountType || 'fixed',
        discountValue: emp.discountValue?.toString() || ''
      });
    } else {
      setEditingEmployee(null);
      setFormData({
        name: '',
        role: '',
        baseSalary: '',
        hireDate: new Date().toISOString().split('T')[0],
        discountType: 'fixed',
        discountValue: ''
      });
    }
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: formData.name,
      role: formData.role,
      baseSalary: parseFloat(formData.baseSalary),
      hireDate: formData.hireDate,
      discountType: formData.discountType,
      discountValue: formData.discountValue ? parseFloat(formData.discountValue) : 0
    };

    if (editingEmployee) {
      updateEmployee(editingEmployee.id, data);
    } else {
      addEmployee(data);
    }
    setShowModal(false);
  };

  const printEmployeeReport = () => {
    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; text-align: center; width: 80mm; padding: 10px;" dir="rtl">
        <h2 style="margin:0">${settings.name}</h2>
        <h3 style="margin: 10px 0; color: #333; border-bottom: 2px solid #000; padding-bottom: 5px;">تقرير طاقم العمل</h3>
        <p style="font-size: 11px; margin-bottom: 15px;">تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}</p>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; text-align: right;">
          <thead>
            <tr style="background: #f0f0f0;">
              <th style="padding: 5px; border: 1px solid #ddd;">الاسم</th>
              <th style="padding: 5px; border: 1px solid #ddd;">الوظيفة</th>
              <th style="padding: 5px; border: 1px solid #ddd;">الراتب</th>
              <th style="padding: 5px; border: 1px solid #ddd;">الخصم</th>
            </tr>
          </thead>
          <tbody>
            ${employees.map(emp => `
              <tr>
                <td style="padding: 5px; border: 1px solid #ddd; font-weight:bold;">${emp.name}</td>
                <td style="padding: 5px; border: 1px solid #ddd;">${emp.role}</td>
                <td style="padding: 5px; border: 1px solid #ddd;">${emp.baseSalary.toLocaleString()}</td>
                <td style="padding: 5px; border: 1px solid #ddd;">${emp.discountValue ? (emp.discountType === 'percent' ? '%' + emp.discountValue : emp.discountValue.toLocaleString()) : '0'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="margin-top: 20px; text-align: right; font-size: 12px; font-weight: bold;">
          إجمالي عدد الموظفين: ${employees.length}<br/>
          إجمالي كتلة الرواتب: ${totalSalaries.toLocaleString()} ${settings.currency}
        </div>

        <hr style="border: 0.5px dashed #ccc; margin-top: 20px;"/>
        <p style="font-size: 9px; color: #666;">مستخرج من نظام رفل برو - Rafal Pro POS</p>
      </div>
    `;

    const win = window.open('', '_blank');
    win?.document.write(`
      <html>
        <head>
          <title>تقرير الموظفين</title>
          <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
          <style>body { margin: 0; padding: 0; }</style>
        </head>
        <body onload="window.print();window.close()">${printContent}</body>
      </html>
    `);
    win?.document.close();
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">إدارة الكادر البشري</h2>
          <p className="text-slate-500 text-sm mt-1">تنظيم الموظفين، الأدوار، والرواتب الشهرية</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button 
            onClick={printEmployeeReport}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl font-black shadow-sm border border-slate-100 dark:border-slate-700 hover:bg-slate-50 transition-all"
          >
            <Printer size={20} /> طباعة التقرير
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all active:scale-95"
          >
            <Plus size={22} /> إضافة موظف جديد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-5">
          <div className="w-16 h-16 rounded-[1.5rem] bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <UserSquare2 size={32} />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">إجمالي الموظفين</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{employees.length} موظف</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-5">
          <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Clock size={32} />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">حالة العمل</p>
            <h3 className="text-2xl font-black text-emerald-600">نشط</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-5">
          <div className="w-16 h-16 rounded-[1.5rem] bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <DollarSign size={32} />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">كتلة الرواتب</p>
            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">{totalSalaries.toLocaleString()} {settings.currency}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 dark:border-slate-800">
          <div className="relative max-w-md group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="البحث عن اسم أو وظيفة الموظف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 pr-12 pl-4 text-sm font-black outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-slate-700 transition-all dark:text-slate-100"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 text-[11px] font-black uppercase border-b border-slate-100 dark:border-slate-800 tracking-[0.2em]">
                <th className="px-10 py-6">الموظف</th>
                <th className="px-10 py-6">الوظيفة</th>
                <th className="px-10 py-6">الراتب الأساسي</th>
                <th className="px-10 py-6">الخصم المخصص</th>
                <th className="px-10 py-6 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-20 text-center text-slate-300 font-black">
                    <UserSquare2 size={64} className="mx-auto mb-4 opacity-20" />
                    لا يوجد موظفين حالياً
                  </td>
                </tr>
              ) : (
                filteredEmployees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <UserSquare2 size={24} />
                        </div>
                        <span className="font-black text-slate-800 dark:text-slate-100">{emp.name}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className="px-4 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-800">
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-10 py-6 font-black text-slate-700 dark:text-slate-300">
                      {emp.baseSalary.toLocaleString()} {settings.currency}
                    </td>
                    <td className="px-10 py-6">
                      {emp.discountValue ? (
                        <div className="flex items-center gap-2">
                           <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-[10px] font-black">
                             {emp.discountType === 'percent' ? `%${emp.discountValue}` : `${emp.discountValue.toLocaleString()} ${settings.currency}`}
                           </span>
                        </div>
                      ) : (
                        <span className="text-slate-300 text-[10px] font-bold italic">لا يوجد خصم</span>
                      )}
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex justify-center gap-3">
                        <button 
                          onClick={() => handleOpenModal(emp)}
                          className="p-3 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all active:scale-90"
                        >
                          <Edit2 size={18}/>
                        </button>
                        <button 
                          onClick={() => deleteEmployee(emp.id)}
                          className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all active:scale-90"
                        >
                          <Trash2 size={18}/>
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

      {/* Add/Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/5">
            <div className="p-8 md:p-10 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><Plus size={28} /></div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{editingEmployee ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'}</h3>
               </div>
               <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-all"><X size={28} /></button>
            </div>
            
            <form onSubmit={handleSave} className="p-10 space-y-6">
               <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase pr-2">الاسم الكامل</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                    placeholder="مثال: أحمد علي حسن" 
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase pr-2">الوظيفة / المسمى الوظيفي</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.role} 
                    onChange={e => setFormData({...formData, role: e.target.value})} 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                    placeholder="مثال: شيف رئيسي، كاشير..." 
                  />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase pr-2">الراتب الأساسي</label>
                    <input 
                      required 
                      type="number" 
                      value={formData.baseSalary} 
                      onChange={e => setFormData({...formData, baseSalary: e.target.value})} 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                      placeholder="0.00" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase pr-2">تاريخ المباشرة</label>
                    <input 
                      required 
                      type="date" 
                      value={formData.hireDate} 
                      onChange={e => setFormData({...formData, hireDate: e.target.value})} 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                    />
                  </div>
               </div>

               {/* Discount Section */}
               <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase pr-2">خصم الموظف المخصص</label>
                    <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
                       <button 
                        type="button" 
                        onClick={() => setFormData({...formData, discountType: 'fixed'})}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all ${formData.discountType === 'fixed' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400'}`}
                       >
                         مبلغ ثابت
                       </button>
                       <button 
                        type="button" 
                        onClick={() => setFormData({...formData, discountType: 'percent'})}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all ${formData.discountType === 'percent' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400'}`}
                       >
                         نسبة مئوية
                       </button>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300">
                       {formData.discountType === 'percent' ? <Percent size={18} /> : <Tag size={18} />}
                    </div>
                    <input 
                      type="number" 
                      value={formData.discountValue} 
                      onChange={e => setFormData({...formData, discountValue: e.target.value})} 
                      className="w-full bg-white dark:bg-slate-900 border-none rounded-2xl py-4 pr-12 pl-4 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" 
                      placeholder={formData.discountType === 'percent' ? "أدخل النسبة..." : "أدخل المبلغ..."} 
                    />
                  </div>
               </div>

               <div className="pt-6 flex gap-4">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 text-slate-400 font-black hover:text-slate-600 transition-colors">إلغاء</button>
                  <button type="submit" className="flex-[2] py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 active:scale-95 transition-all">
                    <Check size={24} /> {editingEmployee ? 'تحديث البيانات' : 'حفظ الموظف'}
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HR;
