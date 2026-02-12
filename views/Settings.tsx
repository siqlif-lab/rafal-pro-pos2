
import React, { useRef, useState } from 'react';
import { 
  Save, 
  Building2, 
  Printer, 
  Camera, 
  Upload, 
  Lock, 
  History, 
  User as UserIcon, 
  MapPin, 
  Bluetooth, 
  Cable, 
  Database, 
  Download, 
  RefreshCcw,
  AlertTriangle,
  CheckCircle2,
  Percent,
  Coins
} from 'lucide-react';
import { useApp } from '../store';
import { printerService } from '../utils/printer';

const Settings: React.FC = () => {
  const { settings, updateSettings, usersList, updateUserPin, auditLogs, addAuditLog } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'logs'>('general');
  const [printerStatus, setPrinterStatus] = useState<string>("غير متصل");
  const [isImporting, setIsImporting] = useState(false);
  
  const [formData, setFormData] = useState({ ...settings });
  const [pinData, setPinData] = useState({
    admin: usersList.find(u => u.role === 'admin')?.pin || '',
    cashier: usersList.find(u => u.role === 'cashier')?.pin || '',
    waiter: usersList.find(u => u.role === 'waiter')?.pin || ''
  });

  const handleConnectBT = async () => {
    try {
      const name = await printerService.connectBluetooth();
      setPrinterStatus(`متصل بـ: ${name}`);
    } catch (e) {
      alert("فشل الربط بالبلوتوث");
    }
  };

  const handleConnectUSB = async () => {
    try {
      const msg = await printerService.connectUSB();
      setPrinterStatus(msg);
    } catch (e) {
      alert("فشل الربط بالـ USB");
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePinChange = (role: 'admin' | 'cashier' | 'waiter', value: string) => {
    if (/^\d*$/.test(value) && value.length <= 4) {
      setPinData(prev => ({ ...prev, [role]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => handleInputChange('logo', reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleExportBackup = () => {
    const backupData: Record<string, any> = {};
    const keys = [
      'rafal_settings', 'rafal_categories', 'rafal_products', 
      'rafal_tables', 'rafal_table_sections', 'rafal_ingredients', 
      'rafal_orders', 'rafal_customers', 'rafal_employees', 
      'rafal_expenses', 'rafal_users', 'rafal_audit'
    ];
    
    keys.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) backupData[key] = JSON.parse(data);
    });

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rafal-pro-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addAuditLog('تصدير بيانات', 'تم إنشاء نسخة احتياطية من كافة بيانات النظام');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('تحذير: استيراد نسخة احتياطية سيؤدي لمسح كافة البيانات الحالية وتعويضها بالبيانات الجديدة. هل تريد الاستمرار؟')) {
      return;
    }

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const backupData = JSON.parse(event.target?.result as string);
        Object.entries(backupData).forEach(([key, value]) => {
          localStorage.setItem(key, JSON.stringify(value));
        });
        addAuditLog('استيراد بيانات', 'تم استرجاع نسخة احتياطية للنظام');
        alert('تم استيراد البيانات بنجاح! سيتم الآن إعادة تشغيل النظام لتطبيق التغييرات.');
        window.location.reload();
      } catch (err) {
        alert('فشل استيراد الملف. تأكد من صحة ملف النسخة الاحتياطية.');
        setIsImporting(false);
      }
    };
    reader.readAsText(file);
  };

  const handleSave = () => {
    updateSettings(formData);
    updateUserPin('admin', pinData.admin);
    updateUserPin('cashier', pinData.cashier);
    updateUserPin('waiter', pinData.waiter);
    alert('تم حفظ كافة الإعدادات والبيانات بنجاح');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div className="text-right">
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">إعدادات المنشأة</h2>
          <p className="text-slate-500 mt-1">إدارة الهوية المرئية، الأمان، والنسخ الاحتياطي</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setActiveTab('general')} className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all ${activeTab === 'general' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white dark:bg-slate-800 text-slate-500'}`}>الإعدادات العامة</button>
          <button onClick={() => setActiveTab('logs')} className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all ${activeTab === 'logs' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white dark:bg-slate-800 text-slate-500'}`}>سجل العمليات</button>
        </div>
      </div>

      {activeTab === 'general' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Identity Section */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-4 mb-2 flex-row-reverse">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center"><Building2 size={24} /></div>
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">بيانات المطعم الأساسية</h3>
            </div>
            
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-700">
                <div onClick={() => fileInputRef.current?.click()} className="w-24 h-24 rounded-[1.8rem] bg-white dark:bg-slate-800 border-4 border-white shadow-xl flex items-center justify-center cursor-pointer overflow-hidden group relative transition-transform hover:scale-105">
                  {formData.logo ? <img src={formData.logo} className="w-full h-full object-contain" /> : <UserIcon size={32} className="text-slate-300" />}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Upload className="text-white" size={20} /></div>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">شعار المنشأة (للبراند والفواتير)</p>
              </div>

              <div className="space-y-4">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pr-2 text-right">اسم المطعم / الكافيه</label>
                    <input type="text" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 outline-none font-black text-sm text-right" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pr-2 text-right">رقم الهاتف الرسمي</label>
                    <input type="text" value={formData.phone} onChange={(e) => handleInputChange('phone', e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 outline-none font-black text-sm text-left" dir="ltr" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pr-2 text-right">عنوان المنشأة (الموقع)</label>
                    <input type="text" value={formData.address} onChange={(e) => handleInputChange('address', e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 outline-none font-black text-sm text-right" />
                 </div>
              </div>
            </div>
          </div>

          {/* Finance & Tax Section */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-4 mb-2 flex-row-reverse">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"><Coins size={24} /></div>
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">الضرائب والرسوم المالية</h3>
            </div>
            
            <div className="space-y-6">
               <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3 px-2">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">قيمة الضريبة المضافة (VAT)</span>
                       <span className="text-sm font-black text-emerald-600">{Math.round(formData.taxRate * 100)}%</span>
                    </div>
                    <div className="relative">
                      <Percent className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="number" 
                        step="0.01"
                        value={formData.taxRate * 100} 
                        onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value) / 100)} 
                        className="w-full px-5 py-4 pl-12 rounded-2xl bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 outline-none font-black text-sm text-right" 
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3 px-2">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">رسوم الخدمة (Service)</span>
                       <span className="text-sm font-black text-blue-600">{Math.round(formData.serviceCharge * 100)}%</span>
                    </div>
                    <div className="relative">
                      <Percent className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="number" 
                        step="0.01"
                        value={formData.serviceCharge * 100} 
                        onChange={(e) => handleInputChange('serviceCharge', parseFloat(e.target.value) / 100)} 
                        className="w-full px-5 py-4 pl-12 rounded-2xl bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 outline-none font-black text-sm text-right" 
                      />
                    </div>
                  </div>
               </div>
               <p className="text-[10px] font-bold text-slate-400 text-center px-4 leading-relaxed italic">يتم تطبيق هذه النسب تلقائياً عند إنشاء الفواتير وتظهر في ملخص الحساب.</p>
            </div>
          </div>

          {/* Printer Section */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
             <div className="flex items-center gap-4 mb-2 flex-row-reverse">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center"><Printer size={24} /></div>
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">ربط طابعة الفواتير</h3>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 text-center">
              <p className="text-xs font-black text-slate-500 mb-4 tracking-widest uppercase">حالة الطابعة الحالية</p>
              <div className="text-xl font-black text-emerald-600 mb-6">{printerStatus}</div>
              <div className="grid grid-cols-2 gap-3">
                 <button onClick={handleConnectBT} className="flex flex-col items-center gap-2 p-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-600/20 active:scale-95 transition-all">
                    <Bluetooth size={24} />
                    <span className="text-[10px]">بلوتوث</span>
                 </button>
                 <button onClick={handleConnectUSB} className="flex flex-col items-center gap-2 p-4 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl font-black shadow-lg shadow-slate-900/20 active:scale-95 transition-all">
                    <Cable size={24} />
                    <span className="text-[10px]">USB / Serial</span>
                 </button>
              </div>
            </div>
            <div className="flex flex-row-reverse items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800">
               <span className="text-xs font-black text-blue-700 dark:text-blue-300">الطباعة عبر المتصفح (نافذة)</span>
               <button onClick={() => handleInputChange('autoPrint', !formData.autoPrint)} className={`w-12 h-6 rounded-full transition-all flex items-center px-1 ${formData.autoPrint ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-all ${formData.autoPrint ? 'translate-x-6' : 'translate-x-0'}`} />
               </button>
            </div>
          </div>

          {/* Backup Section */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-4 mb-2 flex-row-reverse">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center"><Database size={24} /></div>
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">النسخ الاحتياطي والبيانات</h3>
            </div>
            
            <div className="p-5 bg-amber-50 dark:bg-amber-900/10 rounded-3xl border border-amber-100 dark:border-amber-900/30 flex flex-row-reverse items-start gap-3">
               <AlertTriangle className="text-amber-600 shrink-0" size={20} />
               <p className="text-[11px] font-bold text-amber-800 dark:text-amber-200 text-right">يُنصح بتصدير نسخة احتياطية يومياً وحفظها في مكان آمن لضمان عدم فقدان الطلبات والبيانات المالية.</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
               <button 
                  onClick={handleExportBackup}
                  className="w-full flex flex-row-reverse items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 rounded-2xl border border-slate-100 dark:border-slate-700 transition-all group"
               >
                  <div className="flex flex-row-reverse items-center gap-3">
                     <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-blue-600 shadow-sm"><Download size={20} /></div>
                     <span className="text-sm font-black text-slate-700 dark:text-slate-200">تصدير كافة البيانات</span>
                  </div>
                  <CheckCircle2 className="text-slate-200 group-hover:text-emerald-500 transition-colors" size={20} />
               </button>

               <div className="relative">
                  <input type="file" ref={importFileRef} onChange={handleImportBackup} className="hidden" accept=".json" />
                  <button 
                    disabled={isImporting}
                    onClick={() => importFileRef.current?.click()}
                    className={`w-full flex flex-row-reverse items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 rounded-2xl border border-slate-100 dark:border-slate-700 transition-all group ${isImporting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex flex-row-reverse items-center gap-3">
                      <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-amber-600 shadow-sm">
                        {isImporting ? <RefreshCcw className="animate-spin" size={20} /> : <RefreshCcw size={20} />}
                      </div>
                      <span className="text-sm font-black text-slate-700 dark:text-slate-200">استيراد نسخة احتياطية</span>
                    </div>
                    <CheckCircle2 className="text-slate-200 group-hover:text-amber-500 transition-colors" size={20} />
                  </button>
               </div>
            </div>
          </div>

          {/* PIN Section */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 md:col-span-2">
            <div className="flex items-center gap-4 mb-2 flex-row-reverse">
              <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center justify-center"><Lock size={24} /></div>
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">أكواد الدخول (PIN)</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['admin', 'cashier', 'waiter'].map(role => (
                <div key={role}>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pr-2 text-right">{role === 'admin' ? 'كود المدير' : role === 'cashier' ? 'كود الكاشير' : 'كود الويتر'}</label>
                  <input type="password" maxLength={4} value={pinData[role as keyof typeof pinData]} onChange={(e) => handlePinChange(role as any, e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 text-center font-black tracking-[0.5em]" placeholder="****" />
                </div>
              ))}
            </div>
          </div>
          
          <div className="col-span-1 md:col-span-2">
            <button onClick={handleSave} className="w-full py-5 bg-slate-900 dark:bg-blue-600 text-white rounded-[1.8rem] font-black shadow-xl shadow-slate-900/30 flex flex-row-reverse items-center justify-center gap-2 transition-all active:scale-95"><Save size={20} /> حفظ كافة التعديلات</button>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-row-reverse items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><History size={24} /></div>
            <div className="text-right">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">سجل نشاطات النظام</h3>
              <p className="text-[10px] text-slate-400 font-black tracking-widest mt-1 uppercase">تتبع كافة العمليات الحساسة التي قام بها الموظفون</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-8 py-5">الوقت</th>
                  <th className="px-8 py-5">المستخدم</th>
                  <th className="px-8 py-5">العملية</th>
                  <th className="px-8 py-5">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.length === 0 ? (
                  <tr><td colSpan={4} className="px-8 py-20 text-center text-slate-300 font-black">لا يوجد سجلات حالياً</td></tr>
                ) : (
                  auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-8 py-5 text-xs font-black text-slate-800 dark:text-slate-200">{new Date(log.timestamp).toLocaleTimeString('ar-SA')}</td>
                      <td className="px-8 py-5 text-xs font-black text-slate-700 dark:text-slate-300">{log.userName}</td>
                      <td className="px-8 py-5">
                         <span className={`px-3 py-1 rounded-lg text-[9px] font-black ${log.action.includes('حذف') ? 'bg-red-50 text-red-600 dark:bg-red-900/20' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'}`}>
                           {log.action}
                         </span>
                      </td>
                      <td className="px-8 py-5 text-xs font-bold text-slate-500 dark:text-slate-400">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
