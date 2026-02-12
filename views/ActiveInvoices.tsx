
import React, { useState } from 'react';
import { useApp } from '../store';
import { OrderType, CartItem } from '../types';
import { 
  ReceiptText, 
  Edit3, 
  CreditCard, 
  Clock, 
  Trash2, 
  ChefHat, 
  ChevronLeft,
  Utensils,
  ShoppingBag,
  Bike,
  CheckCircle2,
  Coffee,
  PauseCircle,
  History,
  Tag
} from 'lucide-react';

const ActiveInvoices: React.FC = () => {
  const { 
    tables, 
    tableCarts,
    walkInCart,
    parkedOrders,
    restoreParkedOrder,
    deleteParkedOrder,
    setActiveView, 
    setActiveTableId, 
    completeDirectOrder,
    settings
  } = useApp();

  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  // 1. تجميع فواتير الطاولات النشطة
  const tableBills = Object.entries(tableCarts)
    .filter(([_, items]) => (items as CartItem[]).length > 0)
    .map(([tableId, items]) => {
      const typedItems = items as CartItem[];
      const table = tables.find(t => t.id === tableId);
      const total = typedItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      return { id: tableId, name: `طاولة ${table?.number || '??'}`, type: 'dine-in' as OrderType, items: typedItems, total, table, isParked: false };
    });

  // 2. تجميع فواتير السفري النشطة
  const activeBills = [...tableBills];
  if (walkInCart.length > 0) {
    const total = walkInCart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    activeBills.push({ id: 'walkin', name: 'طلب سفري نشط', type: 'takeaway' as OrderType, items: walkInCart, total, table: undefined, isParked: false });
  }

  // 3. تجميع الطلبات المعلقة (Parked Orders)
  const parkedBills = parkedOrders.map(p => ({
    id: p.id,
    name: p.label || 'طلب معلق',
    type: p.orderType,
    items: p.items,
    total: p.items.reduce((acc, item) => acc + (item.price * item.quantity), 0),
    table: undefined,
    isParked: true,
    createdAt: p.createdAt
  }));

  const allActiveItems = [...activeBills, ...parkedBills];

  const handleEditBill = (bill: any) => {
    if (bill.isParked) {
      restoreParkedOrder(bill.id);
      setActiveView('pos');
    } else {
      if (bill.id === 'walkin') {
        setActiveTableId(null);
      } else {
        setActiveTableId(bill.id);
      }
      setActiveView('pos');
    }
  };

  const handlePay = (bill: any) => {
    if (bill.isParked) {
       restoreParkedOrder(bill.id);
       setActiveView('pos');
       return;
    }
    const order = completeDirectOrder(bill);
    if (order) {
      setPaymentSuccess(bill.name);
      setTimeout(() => setPaymentSuccess(null), 3000);
    }
  };

  const getTypeBadge = (type: OrderType) => {
    switch (type) {
      case 'dine-in': return { label: 'صالة', icon: <Utensils size={12} />, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' };
      case 'takeaway': return { label: 'سفري', icon: <ShoppingBag size={12} />, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' };
      case 'delivery': return { label: 'توصيل', icon: <Bike size={12} />, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' };
      default: return { label: 'غير محدد', icon: <Tag size={12} />, color: 'bg-slate-100 text-slate-700' };
    }
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">إدارة الفواتير النشطة</h2>
          <p className="text-slate-500 mt-1">تعديل الطلبات المفتوحة، متابعة المعلق، أو استكمال الدفع</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl font-black text-sm border border-blue-100 dark:border-blue-800">
            {activeBills.length} نشط
          </div>
          <div className="px-6 py-2.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-2xl font-black text-sm border border-amber-100 dark:border-amber-800">
            {parkedBills.length} معلق
          </div>
        </div>
      </div>

      {paymentSuccess && (
        <div className="bg-emerald-500 text-white p-6 rounded-[2.5rem] flex items-center justify-center gap-4 animate-in zoom-in-95">
          <CheckCircle2 size={32} />
          <span className="text-xl font-black">تم دفع فاتورة {paymentSuccess} بنجاح!</span>
        </div>
      )}

      {allActiveItems.length === 0 ? (
        <div className="py-24 bg-white dark:bg-slate-900 rounded-[3.5rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-slate-300">
          <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <ReceiptText size={48} strokeWidth={1} />
          </div>
          <p className="text-xl font-black">لا توجد فواتير نشطة أو معلقة حالياً</p>
          <button 
            onClick={() => setActiveView('pos')}
            className="mt-8 px-8 py-4 bg-blue-600 text-white rounded-[1.5rem] font-black shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
          >
            بدء طلب جديد
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allActiveItems.map((bill) => {
            const typeBadge = getTypeBadge(bill.type);
            return (
              <div key={bill.id} className={`p-8 rounded-[3rem] border shadow-sm hover:shadow-2xl transition-all group overflow-hidden relative ${bill.isParked ? 'bg-amber-50/30 dark:bg-amber-900/10 border-amber-100 dark:border-amber-800' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
                
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 ${bill.isParked ? 'bg-amber-600/10' : 'bg-blue-600/5'}`} />
                
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-6
                      ${bill.isParked ? 'bg-amber-500 text-white' : (bill.type === 'dine-in' ? 'bg-emerald-500 text-white' : (bill.type === 'takeaway' ? 'bg-blue-600 text-white' : 'bg-orange-600 text-white'))}`}>
                      {bill.type === 'dine-in' ? <Utensils size={28} /> : (bill.type === 'takeaway' ? <ShoppingBag size={28} /> : <Bike size={28} />)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                         <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black flex items-center gap-1 ${typeBadge.color}`}>
                           {typeBadge.icon} {typeBadge.label}
                         </span>
                      </div>
                      <h4 className={`text-xl font-black ${bill.isParked ? 'text-amber-900 dark:text-amber-100' : 'text-slate-800 dark:text-slate-100'}`}>{bill.name}</h4>
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                        {bill.isParked ? <><History size={12} /> معلق من {new Date(bill.createdAt!).toLocaleTimeString('ar-SA', {hour:'2-digit', minute:'2-digit'})}</> : <><Clock size={12} /> قيد التحضير</>}
                      </div>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">المبلغ</p>
                    <p className={`text-xl font-black ${bill.isParked ? 'text-amber-600' : 'text-blue-600 dark:text-blue-400'}`}>{bill.total.toLocaleString()} <span className="text-xs">{settings.currency}</span></p>
                  </div>
                </div>

                <div className={`p-5 rounded-[2rem] mb-6 max-h-[160px] overflow-y-auto no-scrollbar border ${bill.isParked ? 'bg-white/50 dark:bg-slate-800/50 border-amber-100 dark:border-amber-800' : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800'}`}>
                  <ul className="space-y-3">
                    {bill.items.map((item: CartItem, idx: number) => (
                      <li key={idx} className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] shadow-sm ${bill.isParked ? 'bg-amber-100 text-amber-700' : 'bg-white dark:bg-slate-700 text-blue-600'}`}>{item.quantity}</span>
                          <span>{item.name}</span>
                        </div>
                        <span className="tabular-nums">{(item.price * item.quantity).toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-3 relative z-10">
                  <button 
                    onClick={() => handleEditBill(bill)}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-xs transition-all active:scale-95 border-2 ${bill.isParked ? 'bg-amber-600 text-white border-amber-500 shadow-xl shadow-amber-600/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-transparent hover:bg-blue-600 hover:text-white'}`}
                  >
                    <Edit3 size={18} /> {bill.isParked ? 'استرجاع الطلب' : 'تعديل'}
                  </button>
                  
                  {!bill.isParked ? (
                    <button 
                      onClick={() => handlePay(bill)}
                      className="flex-1 flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
                    >
                      <CreditCard size={18} /> دفع وإنهاء
                    </button>
                  ) : (
                    <button 
                      onClick={() => deleteParkedOrder(bill.id)}
                      className="p-4 bg-white dark:bg-slate-900 text-red-500 border-2 border-red-50 dark:border-red-900/20 rounded-2xl hover:bg-red-50 transition-all active:scale-90"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActiveInvoices;
