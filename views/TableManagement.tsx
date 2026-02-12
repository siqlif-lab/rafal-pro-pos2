
import React, { useState } from 'react';
import { useApp } from '../store';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  Settings2, 
  LayoutGrid, 
  MapPin, 
  GripVertical, 
  Calendar, 
  User, 
  Phone, 
  Clock, 
  ChevronLeft,
  LayoutTemplate,
  PlusCircle,
  ArrowRight
} from 'lucide-react';
import { TableStatus, Table, TableSection, TableReservation } from '../types';

const TableManagement: React.FC = () => {
  const { 
    tables, 
    tableSections, 
    updateTableStatus, 
    setActiveView, 
    setActiveTableId, 
    addTable, 
    updateTable, 
    deleteTable, 
    addTableSection, 
    deleteTableSection,
    setTableSections,
    reserveTable,
    cancelReservation,
    user 
  } = useApp();
  
  const [isManageMode, setIsManageMode] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  
  const [formData, setFormData] = useState({ number: '', capacity: '4', sectionId: '' });
  const [sectionName, setSectionName] = useState('');
  
  const [resForm, setResForm] = useState<TableReservation>({
    customerName: '',
    customerPhone: '',
    time: '',
    guests: 4,
    notes: ''
  });

  const getStatusConfig = (status: TableStatus) => {
    switch (status) {
      case 'available': return { label: 'متاحة', color: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: <LayoutGrid size={24} /> };
      case 'occupied': return { label: 'مشغولة', color: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: <Users size={24} /> };
      case 'reserved': return { label: 'محجوزة', color: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: <Calendar size={24} /> };
      case 'cleaning': return { label: 'للتنظيف', color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: <Clock size={24} /> };
      default: return { label: 'غير معروف', color: 'bg-slate-400', bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', icon: <LayoutGrid size={24} /> };
    }
  };

  const handleTableClick = (table: Table) => {
    if (isManageMode) return;
    setSelectedTable(table);
    if (table.status === 'available') setShowReservationModal(true);
    else if (table.status === 'reserved') setShowDetailsModal(true);
    else { setActiveTableId(table.id); setActiveView('pos'); }
  };

  const handleStartOrder = (table: Table) => {
    setActiveTableId(table.id);
    updateTableStatus(table.id, 'occupied');
    setActiveView('pos');
    setShowDetailsModal(false);
    setShowReservationModal(false);
  };

  const handleSaveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (sectionName.trim()) {
      addTableSection(sectionName.trim());
      setSectionName('');
      setShowSectionModal(false);
      setIsManageMode(true);
    }
  };

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(formData.number);
    const cap = parseInt(formData.capacity);
    if (isNaN(num)) return;
    if (editingTable) updateTable(editingTable.id, { number: num, capacity: cap, sectionId: formData.sectionId });
    else addTable(num, cap, formData.sectionId);
    setShowTableModal(false);
    setEditingTable(null);
    setFormData({ number: '', capacity: '4', sectionId: '' });
  };

  const handleActionClick = (e: React.MouseEvent, action: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    action();
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-center justify-between sticky top-0 z-30 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md py-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">إدارة الصالة والطاولات</h2>
          <p className="text-slate-500 text-sm mt-1">إعداد المخطط وتوزيع الطاولات</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-3">
            {tableSections.length > 0 && (
              <button 
                onClick={() => setIsManageMode(!isManageMode)}
                className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-sm transition-all shadow-lg border-2
                  ${isManageMode ? 'bg-amber-500 text-white border-amber-400' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-100 dark:border-slate-800 hover:bg-slate-50'}`}
              >
                <Settings2 size={18} />
                {isManageMode ? 'حفظ المخطط والخروج' : 'إدارة وتعديل الطاولات'}
              </button>
            )}
            
            {user?.role === 'admin' && (
              <button 
                onClick={() => setShowSectionModal(true)}
                className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl hover:bg-slate-800 active:scale-95 transition-all"
              >
                <Plus size={18} /> إضافة قسم جديد
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-12">
        {tableSections.length === 0 ? (
          <div className="py-32 bg-white dark:bg-slate-900 rounded-[4rem] border-4 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center px-10 shadow-sm">
            <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-[3rem] flex items-center justify-center mb-10 shadow-2xl">
              <LayoutTemplate size={64} strokeWidth={1.5} />
            </div>
            <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-4 tracking-tight">ابدأ بتنظيم صالة مطعمك</h3>
            <p className="text-slate-400 max-w-md font-bold text-lg mb-10 leading-relaxed">لم تقم بإضافة أي أقسام للطاولات بعد. ابدأ بإضافة أول قسم الآن.</p>
            {user?.role === 'admin' && (
              <button 
                onClick={() => setShowSectionModal(true)}
                className="flex items-center gap-4 px-12 py-6 bg-blue-600 text-white rounded-[2.2rem] font-black text-xl shadow-2xl hover:bg-blue-500 transition-all active:scale-95"
              >
                <PlusCircle size={28} /> إضافة أول قسم الآن
              </button>
            )}
          </div>
        ) : (
          tableSections.map((section) => {
            const sectionTables = tables.filter(t => t.sectionId === section.id);
            return (
              <div key={section.id} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
                      <MapPin size={24} className="text-slate-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">{section.name}</h3>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{sectionTables.length} طاولة مسجلة</p>
                    </div>
                  </div>

                  {isManageMode && (
                    <div className="flex gap-2">
                      <button 
                        onClick={(e) => handleActionClick(e, () => { setEditingTable(null); setFormData({ number: '', capacity: '4', sectionId: section.id }); setShowTableModal(true); })}
                        className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl font-black text-xs hover:bg-emerald-100 transition-colors"
                      >
                        <Plus size={16} /> إضافة طاولة للقسم
                      </button>
                      <button 
                        onClick={(e) => handleActionClick(e, () => deleteTableSection(section.id))}
                        className="flex items-center gap-2 px-5 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-black text-xs hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={16} /> حذف القسم بالكامل
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-6">
                  {sectionTables.map(table => {
                    const config = getStatusConfig(table.status);
                    return (
                      <div
                        key={table.id}
                        onClick={() => handleTableClick(table)}
                        className={`group w-full aspect-square rounded-[2.5rem] p-6 border-2 transition-all duration-300 flex flex-col items-center justify-between text-center relative overflow-hidden cursor-pointer
                          ${config.bg} ${config.border} hover:shadow-2xl active:scale-95`}
                      >
                        {/* Table Number & Capacity Labels */}
                        <div className="absolute top-4 right-6 text-[11px] font-black text-slate-500 uppercase">#{table.number}</div>
                        
                        {/* Capacity Label (عدد الأشخاص) - Clearly Visible */}
                        <div className="absolute top-4 left-6 flex items-center gap-1 bg-white/60 dark:bg-slate-800/60 px-2 py-0.5 rounded-lg border border-white/40">
                           <Users size={12} className="text-slate-500" />
                           <span className="text-[10px] font-black text-slate-700 dark:text-slate-200">{table.capacity}</span>
                        </div>

                        <div className={`w-14 h-14 rounded-[1.4rem] flex items-center justify-center shadow-xl ${config.color} text-white transition-transform group-hover:rotate-12`}>
                          {config.icon}
                        </div>
                        
                        <div className="mt-4">
                          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${config.text}`}>{config.label}</p>
                        </div>

                        {/* Management Controls - ALWAYS VISIBLE in Manage Mode */}
                        {isManageMode && (
                          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 z-20 animate-in fade-in duration-200">
                            <button 
                              onClick={(e) => handleActionClick(e, () => { setEditingTable(table); setFormData({ number: table.number.toString(), capacity: table.capacity.toString(), sectionId: table.sectionId }); setShowTableModal(true); })}
                              className="w-12 h-12 bg-white text-blue-600 rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 active:scale-90 transition-transform"
                              title="تعديل الطاولة"
                            >
                              <Edit2 size={24} />
                            </button>
                            <button 
                              onClick={(e) => handleActionClick(e, () => { if(window.confirm('هل أنت متأكد من حذف هذه الطاولة؟')) deleteTable(table.id) })}
                              className="w-12 h-12 bg-white text-red-600 rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 active:scale-90 transition-transform"
                              title="حذف الطاولة"
                            >
                              <Trash2 size={24} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Section Add Modal */}
      {showSectionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.8rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/5">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-xl font-black text-slate-800 dark:text-white">إضافة قسم صالة جديد</h3>
              <button onClick={() => setShowSectionModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
            </div>
            <form onSubmit={handleSaveSection} className="p-10 space-y-8">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 pr-2 text-right tracking-widest">اسم القسم</label>
                <input 
                  autoFocus 
                  required 
                  type="text" 
                  value={sectionName} 
                  onChange={(e) => setSectionName(e.target.value)} 
                  className="w-full px-7 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 border-none text-xl font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white text-right shadow-inner" 
                  placeholder="مثال: الصالة العائلية" 
                />
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowSectionModal(false)} className="flex-1 py-5 text-slate-500 font-black">إلغاء</button>
                <button type="submit" className="flex-[2] py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl hover:bg-blue-500 active:scale-95 transition-all">إضافة القسم</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table Add/Edit Modal */}
      {showTableModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.8rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/5">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-xl font-black text-slate-800 dark:text-white">{editingTable ? 'تعديل بيانات الطاولة' : 'إضافة طاولة جديدة'}</h3>
              <button onClick={() => setShowTableModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
            </div>
            <form onSubmit={handleSaveTable} className="p-10 space-y-8">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 pr-2 text-right tracking-widest">رقم الطاولة</label>
                <input required type="number" value={formData.number} onChange={(e) => setFormData({ ...formData, number: e.target.value })} className="w-full px-7 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 border-none text-xl font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white text-right shadow-inner" placeholder="15" />
              </div>
              
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 pr-2 text-right tracking-widest">سعة الطاولة (عدد الأشخاص)</label>
                <div className="grid grid-cols-4 gap-3">
                  {['2', '4', '6', '8'].map(cap => (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => setFormData({ ...formData, capacity: cap })}
                      className={`py-4 rounded-2xl font-black text-sm transition-all border-2
                        ${formData.capacity === cap ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-transparent hover:bg-slate-100'}`}
                    >
                      {cap}
                    </button>
                  ))}
                  <div className="col-span-4 mt-2">
                    <input 
                      type="number" 
                      placeholder="أو أدخل سعة مخصصة..." 
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none outline-none font-black text-sm dark:text-white text-center shadow-inner"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 pr-2 text-right tracking-widest">القسم المخصص</label>
                <select value={formData.sectionId} onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })} className="w-full px-7 py-5 rounded-3xl bg-slate-50 dark:bg-slate-800 border-none font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white text-right appearance-none shadow-inner">
                  <option value="">اختر القسم المناسب...</option>
                  {tableSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowTableModal(false)} className="flex-1 py-5 text-slate-500 font-black">إلغاء</button>
                <button type="submit" className="flex-[2] py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl hover:bg-blue-500 active:scale-95 transition-all">حفظ البيانات</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reservation & Details Modals */}
      {showReservationModal && selectedTable && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3.5rem] p-10 shadow-2xl text-center">
              <h3 className="text-2xl font-black mb-2 tracking-tight">طاولة رقم {selectedTable.number}</h3>
              <p className="text-slate-400 font-bold mb-10 uppercase tracking-widest text-xs">سعة الطاولة: {selectedTable.capacity} أشخاص</p>
              
              <div className="grid grid-cols-1 gap-4">
                 <button onClick={() => handleStartOrder(selectedTable)} className="w-full flex items-center justify-between p-6 bg-slate-900 dark:bg-blue-600 text-white rounded-[2rem] font-black hover:scale-[1.02] transition-all shadow-xl">
                    <span>فتح طلب صالة مباشر</span>
                    <ArrowRight size={24} className="rotate-180" />
                 </button>
                 <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-[2.5rem] text-right border border-slate-100 dark:border-slate-800">
                    <h4 className="text-sm font-black mb-4 flex items-center gap-2"><Calendar className="text-amber-500" size={18} /> حجز الطاولة لعميل</h4>
                    <form onSubmit={(e) => { e.preventDefault(); reserveTable(selectedTable.id, resForm); setShowReservationModal(false); }} className="space-y-4">
                       <input required type="text" placeholder="اسم العميل..." value={resForm.customerName} onChange={e => setResForm({...resForm, customerName: e.target.value})} className="w-full bg-white dark:bg-slate-900 rounded-2xl py-3.5 px-6 outline-none focus:ring-2 focus:ring-amber-400 font-black text-right shadow-sm" />
                       <input required type="text" placeholder="رقم الهاتف" value={resForm.customerPhone} onChange={e => setResForm({...resForm, customerPhone: e.target.value})} className="w-full bg-white dark:bg-slate-900 rounded-2xl py-3.5 px-6 outline-none focus:ring-2 focus:ring-amber-400 font-black text-left shadow-sm" dir="ltr" />
                       <button type="submit" className="w-full py-4 bg-amber-500 text-white rounded-2xl font-black shadow-lg">تأكيد الحجز</button>
                    </form>
                 </div>
              </div>
              <button onClick={() => setShowReservationModal(false)} className="mt-8 text-slate-400 font-bold hover:text-red-500 transition-colors">إغلاق النافذة</button>
           </div>
        </div>
      )}

      {showDetailsModal && selectedTable?.reservation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3.5rem] overflow-hidden shadow-2xl border border-white/5 animate-in zoom-in duration-300">
              <div className="p-10 bg-amber-500 text-white flex flex-col items-center text-center">
                 <h3 className="text-2xl font-black tracking-tight">طاولة محجوزة</h3>
                 <p className="opacity-80 font-black mt-2">طاولة رقم {selectedTable.number} - {selectedTable.reservation.time}</p>
              </div>
              <div className="p-10 space-y-8 text-right">
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">اسم العميل</span>
                       <p className="font-black text-slate-800 dark:text-white">{selectedTable.reservation.customerName}</p>
                    </div>
                    <div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">الهاتف</span>
                       <p className="font-black text-slate-800 dark:text-white" dir="ltr">{selectedTable.reservation.customerPhone}</p>
                    </div>
                 </div>
                 <div className="pt-4 flex gap-4">
                    <button onClick={() => handleStartOrder(selectedTable)} className="flex-[2] py-5 bg-slate-900 dark:bg-blue-600 text-white rounded-3xl font-black shadow-xl active:scale-95 transition-all">تأكيد الحضور</button>
                    <button onClick={() => { if (window.confirm('هل أنت متأكد من إلغاء هذا الحجز؟')) { cancelReservation(selectedTable.id); setShowDetailsModal(false); } }} className="flex-1 py-5 text-red-500 font-black hover:bg-red-50 transition-all rounded-3xl">إلغاء الحجز</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default TableManagement;
