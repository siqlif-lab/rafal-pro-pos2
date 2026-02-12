
import React, { useState } from 'react';
import { 
  Users, 
  Star, 
  Phone, 
  MapPin, 
  Search, 
  UserPlus, 
  ShoppingBag, 
  ChevronLeft, 
  ShieldCheck, 
  Zap, 
  Trophy, 
  Crown,
  X,
  Receipt,
  Clock,
  Calendar,
  ExternalLink,
  Trash2,
  Edit2,
  Save
} from 'lucide-react';
import { useApp } from '../store';
import { Customer, Order } from '../types';

interface TierInfo {
  name: string;
  color: string;
  bgColor: string;
  progressColor: string;
  nextThreshold: number;
  icon: React.ReactNode;
}

const Customers: React.FC = () => {
  const { orders, customers, addCustomer, updateCustomer, deleteCustomer, settings } = useApp();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for Add/Edit Modal
  const [showManageModal, setShowManageModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', address: '', isVip: false });

  const getCustomerOrders = (phone: string) => {
    return orders.filter(o => o.customerPhone === phone);
  };

  const getTierInfo = (points: number): TierInfo => {
    if (points >= 6000) {
      return { 
        name: 'المستوى البلاتيني', 
        color: 'text-indigo-600', 
        bgColor: 'bg-indigo-50 dark:bg-indigo-900/20', 
        progressColor: 'bg-indigo-600',
        nextThreshold: 10000,
        icon: <ShieldCheck size={20} className="text-indigo-600" />
      };
    } else if (points >= 3000) {
      return { 
        name: 'المستوى الذهبي', 
        color: 'text-amber-600', 
        bgColor: 'bg-amber-50 dark:bg-amber-900/20', 
        progressColor: 'bg-amber-500',
        nextThreshold: 6000,
        icon: <Crown size={20} className="text-amber-600" />
      };
    } else if (points >= 1000) {
      return { 
        name: 'المستوى الفضي', 
        color: 'text-slate-600', 
        bgColor: 'bg-slate-50 dark:bg-slate-800/50', 
        progressColor: 'bg-slate-500',
        nextThreshold: 3000,
        icon: <Trophy size={20} className="text-slate-600" />
      };
    } else {
      return { 
        name: 'المستوى البرونزي', 
        color: 'text-orange-700', 
        bgColor: 'bg-orange-50 dark:bg-orange-900/20', 
        progressColor: 'bg-orange-600',
        nextThreshold: 1000,
        icon: <Zap size={20} className="text-orange-700" />
      };
    }
  };

  const handleOpenManageModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setCustomerForm({ name: customer.name, phone: customer.phone, address: customer.address, isVip: customer.isVip });
    } else {
      setEditingCustomer(null);
      setCustomerForm({ name: '', phone: '', address: '', isVip: false });
    }
    setShowManageModal(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, customerForm);
    } else {
      addCustomer(customerForm);
    }
    setShowManageModal(false);
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">قاعدة بيانات العملاء</h2>
          <p className="text-slate-500 text-sm mt-1">إدارة نظام الولاء، النقاط، وسجل الطلبات</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="relative group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="بحث عن اسم أو هاتف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3.5 pr-12 pl-6 text-sm w-72 outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-slate-700 transition-all shadow-sm font-bold dark:text-slate-100"
            />
          </div>
          <button 
            onClick={() => handleOpenManageModal()}
            className="flex items-center gap-3 px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all active:scale-95"
          >
            <UserPlus size={22} /> إضافة عميل جديد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredCustomers.length === 0 ? (
          <div className="col-span-full py-20 bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-slate-300 dark:text-slate-700">
             <Users size={64} strokeWidth={1} />
             <p className="font-black text-xl mt-4">لا يوجد عملاء حالياً</p>
          </div>
        ) : (
          filteredCustomers.map(customer => {
            const tier = getTierInfo(customer.loyaltyPoints);
            const pointsProgress = Math.min((customer.loyaltyPoints / tier.nextThreshold) * 100, 100);
            const pointsNeeded = Math.max(tier.nextThreshold - customer.loyaltyPoints, 0);
            const customerOrderList = getCustomerOrders(customer.phone);
            
            return (
              <div key={customer.id} className="bg-white dark:bg-slate-900 p-7 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden">
                {customer.isVip && (
                  <div className="absolute top-6 left-6 text-amber-500 z-20">
                    <Star size={28} fill="currentColor" className="animate-pulse" />
                  </div>
                )}

                <button 
                  onClick={() => deleteCustomer(customer.id)}
                  className="absolute top-6 left-16 text-slate-300 hover:text-red-500 z-20 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={20} />
                </button>
                
                <div className="flex items-start gap-5 mb-8 relative z-10">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 group-hover:bg-slate-900 dark:group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-inner shrink-0">
                    <Users size={32} />
                  </div>
                  <div className="pt-1">
                    <h4 className="text-xl font-black text-slate-800 dark:text-slate-100 leading-tight group-hover:text-blue-600 transition-colors">{customer.name}</h4>
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold mt-2">
                      <Phone size={14} className="text-blue-400" /> {customer.phone}
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold mt-1">
                      <MapPin size={14} className="text-red-400" /> {customer.address}
                    </div>
                  </div>
                </div>

                <div className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between p-4 rounded-3xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl text-blue-600 shadow-sm flex items-center justify-center">
                        <ShoppingBag size={20} />
                      </div>
                      <p className="text-[11px] text-slate-500 font-black uppercase tracking-widest">إجمالي الطلبات</p>
                    </div>
                    <span className="text-xl font-black text-slate-800 dark:text-slate-100">{customerOrderList.length}</span>
                  </div>

                  <div className={`${tier.bgColor} p-6 rounded-[2.5rem] border border-current border-opacity-10 transition-all group-hover:shadow-lg`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
                          {tier.icon}
                        </div>
                        <span className={`text-[12px] ${tier.color} font-black uppercase`}>{tier.name}</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-2xl font-black ${tier.color}`}>{customer.loyaltyPoints.toLocaleString()}</span>
                        <span className={`text-[10px] ${tier.color} opacity-60 font-black mr-1 uppercase`}>نقطة</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="h-3 w-full bg-white/60 dark:bg-slate-950 rounded-full overflow-hidden shadow-inner p-0.5">
                        <div 
                          className={`h-full ${tier.progressColor} rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.1)]`} 
                          style={{ width: `${pointsProgress}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-black uppercase">
                        <span className="text-slate-400">التقدم: {Math.round(pointsProgress)}%</span>
                        <span className={tier.color}>باقي {pointsNeeded.toLocaleString()} للمستوى القادم</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-3 relative z-10">
                  <button 
                    onClick={() => setSelectedCustomer(customer)}
                    className="flex-1 py-4 bg-slate-900 dark:bg-slate-800 text-white rounded-2xl text-[11px] font-black uppercase hover:bg-blue-600 transition-all flex items-center justify-center gap-2 group/btn shadow-lg"
                  >
                    سجل الزبون <ChevronLeft size={16} className="group-hover/btn:-translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={() => handleOpenManageModal(customer)}
                    className="px-5 py-4 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl text-[11px] font-black uppercase text-slate-600 dark:text-slate-400 hover:border-blue-200 dark:hover:border-slate-600 hover:text-blue-600 transition-all"
                  >
                    تعديل
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      {showManageModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><UserPlus size={24} /></div>
                   <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">{editingCustomer ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}</h3>
                </div>
                <button onClick={() => setShowManageModal(false)} className="p-2 text-slate-400 hover:text-red-500 transition-all"><X size={24} /></button>
              </div>
              <form onSubmit={handleSaveCustomer} className="p-10 space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase pr-2">الاسم الكامل</label>
                  <input required type="text" value={customerForm.name} onChange={e => setCustomerForm({...customerForm, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" placeholder="أدخل اسم العميل..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase pr-2">رقم الهاتف</label>
                  <input required type="text" value={customerForm.phone} onChange={e => setCustomerForm({...customerForm, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" placeholder="مثال: 07700000000" />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase pr-2">العنوان</label>
                  <input required type="text" value={customerForm.address} onChange={e => setCustomerForm({...customerForm, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 font-black outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" placeholder="مثال: بغداد، الكرادة" />
                </div>
                <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                  <div className="flex items-center gap-3">
                    <Star className="text-amber-500" size={20} />
                    <span className="font-black text-sm text-slate-700 dark:text-amber-100">تمييز كعميل VIP</span>
                  </div>
                  <input type="checkbox" checked={customerForm.isVip} onChange={e => setCustomerForm({...customerForm, isVip: e.target.checked})} className="w-6 h-6 rounded-md accent-amber-500" />
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setShowManageModal(false)} className="flex-1 py-4 text-slate-400 font-black">إلغاء</button>
                  <button type="submit" className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"><Save size={20} /> حفظ البيانات</button>
                </div>
              </form>
           </div>
        </div>
      )}

      {/* Customer History Modal (سجل الطلبات) - No changes needed here, logic remains same */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-10 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-5xl h-full max-h-[850px] rounded-[3.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-white/5">
              
              {/* Modal Header */}
              <div className="p-8 md:p-12 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50 dark:bg-slate-800/30">
                 <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-blue-600 text-white rounded-[1.8rem] flex items-center justify-center shadow-2xl shadow-blue-600/30">
                       <Users size={40} />
                    </div>
                    <div>
                       <div className="flex items-center gap-3">
                         <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">{selectedCustomer.name}</h3>
                         {selectedCustomer.isVip && <span className="px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-lg shadow-lg">عضو VIP</span>}
                       </div>
                       <div className="flex flex-wrap items-center gap-4 mt-2">
                          <span className="flex items-center gap-2 text-slate-400 font-bold text-sm"><Phone size={14} className="text-blue-500" /> {selectedCustomer.phone}</span>
                          <span className="flex items-center gap-2 text-slate-400 font-bold text-sm"><MapPin size={14} className="text-red-500" /> {selectedCustomer.address}</span>
                          <span className="flex items-center gap-2 text-slate-400 font-bold text-sm"><Star size={14} className="text-amber-500" /> {selectedCustomer.loyaltyPoints} نقطة</span>
                       </div>
                    </div>
                 </div>
                 <button 
                  onClick={() => setSelectedCustomer(null)}
                  className="p-4 bg-white dark:bg-slate-800 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all border border-slate-100 dark:border-slate-700 shadow-sm"
                 >
                   <X size={28} />
                 </button>
              </div>

              {/* Modal Content - Order History */}
              <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar space-y-8">
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                      <Receipt size={24} className="text-blue-600" />
                      سجل الطلبات السابقة
                    </h4>
                    <span className="px-5 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                       {getCustomerOrders(selectedCustomer.phone).length} طلب مسجل
                    </span>
                 </div>

                 {getCustomerOrders(selectedCustomer.phone).length === 0 ? (
                   <div className="h-full py-20 flex flex-col items-center justify-center text-slate-200 dark:text-slate-700 opacity-40">
                      <Receipt size={80} strokeWidth={1} />
                      <p className="font-black text-2xl mt-6">لا توجد طلبات مسجلة لهذا الزبون حالياً</p>
                      <p className="text-sm font-bold mt-2">الطلبات التي تتم عبر الدلفري برقم الهاتف ستظهر هنا آلياً</p>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
                      {getCustomerOrders(selectedCustomer.phone).map((order) => (
                         <div key={order.id} className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 transition-all hover:bg-white dark:hover:bg-slate-800 group border-2 border-transparent hover:border-blue-100 dark:hover:border-blue-900/30">
                            <div className="flex justify-between items-start mb-6">
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                                    <Receipt size={22} />
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">رقم الفاتورة</span>
                                    <h5 className="font-black text-slate-800 dark:text-slate-100">#{order.orderNumber}</h5>
                                  </div>
                               </div>
                               <div className="text-left">
                                  <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded-lg uppercase">مكتمل</span>
                                  <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-slate-400">
                                    <Calendar size={12} /> {new Date(order.createdAt).toLocaleDateString('ar-SA')}
                                    <Clock size={12} className="mr-1" /> {new Date(order.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                               </div>
                            </div>

                            <div className="space-y-2 mb-6 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar">
                               {order.items.map((item, idx) => (
                                 <div key={idx} className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
                                    <span>{item.quantity}x {item.name}</span>
                                    <span>{(item.price * item.quantity).toLocaleString()} {settings.currency}</span>
                                 </div>
                               ))}
                            </div>

                            <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                               <div className="flex flex-col">
                                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">إجمالي الفاتورة</span>
                                  <span className="text-xl font-black text-blue-600 dark:text-blue-400 tabular-nums">{order.total.toLocaleString()} {settings.currency}</span>
                               </div>
                               <button className="p-3 bg-white dark:bg-slate-900 text-slate-400 rounded-xl hover:text-blue-600 transition-all border border-slate-100 dark:border-slate-700 shadow-sm">
                                  <ExternalLink size={18} />
                               </button>
                            </div>
                         </div>
                      ))}
                   </div>
                 )}
              </div>

              {/* Modal Footer Summary */}
              <div className="p-8 md:p-10 bg-slate-900 dark:bg-slate-950 text-white flex flex-col md:flex-row items-center justify-between gap-8 rounded-t-[3.5rem]">
                 <div className="flex gap-10">
                    <div className="text-center md:text-right">
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">إجمالي المشتريات</p>
                       <h4 className="text-3xl font-black tabular-nums">
                         {getCustomerOrders(selectedCustomer.phone).reduce((acc, o) => acc + o.total, 0).toLocaleString()} <span className="text-sm opacity-50">{settings.currency}</span>
                       </h4>
                    </div>
                    <div className="text-center md:text-right">
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">نقاط الولاء المتاحة</p>
                       <h4 className="text-3xl font-black text-amber-500 tabular-nums">{selectedCustomer.loyaltyPoints}</h4>
                    </div>
                 </div>
                 <button 
                  onClick={() => setSelectedCustomer(null)}
                  className="w-full md:w-auto px-12 py-5 bg-blue-600 text-white rounded-[1.8rem] font-black shadow-2xl shadow-blue-600/30 active:scale-95 transition-all"
                 >
                   إغلاق السجل
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
