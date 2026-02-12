
import React, { useState, useMemo } from 'react';
import { useApp } from '../store';
import { 
  Search, 
  Printer, 
  Calendar, 
  Receipt, 
  Utensils, 
  ShoppingBag, 
  Bike, 
  ChevronLeft,
  Filter,
  ArrowUpRight,
  Clock,
  ExternalLink,
  X,
  Hash,
  Edit3,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Save,
  FileText
} from 'lucide-react';
import { Order, CartItem } from '../types';

const Archive: React.FC = () => {
  const { orders, settings, updateOrder, products } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Date Range State
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  // Edit State
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editItems, setEditItems] = useState<CartItem[]>([]);
  const [editCustomer, setEditCustomer] = useState({ name: '', phone: '', address: '' });

  const filteredOrders = useMemo(() => orders.filter(o => {
    const d = o.createdAt.split('T')[0];
    const matchesDate = d >= dateRange.start && d <= dateRange.end;
    const matchesSearch = 
      o.orderNumber.includes(searchTerm) || 
      (o.customerName && o.customerName.includes(searchTerm)) ||
      (o.customerPhone && o.customerPhone.includes(searchTerm)) ||
      (o.tableNumber && o.tableNumber.toString() === searchTerm) ||
      (o.dailyNumber && o.dailyNumber.toString() === searchTerm);
    
    return matchesDate && matchesSearch;
  }), [orders, searchTerm, dateRange]);

  const handlePrint = (order: Order) => {
    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; text-align: center; width: 80mm; padding: 10px;" dir="rtl">
        ${settings.logo ? `<img src="${settings.logo}" style="max-width: 50mm; margin-bottom: 10px;"/>` : ''}
        <h2 style="margin: 0; font-size: 18px;">${settings.name}</h2>
        <div style="font-size: 14px; font-weight: bold; margin-top: 5px;">هاتف: ${settings.phone}</div>
        <div style="font-size: 12px; margin-bottom: 10px; color: #444;">${settings.address}</div>
        
        <hr style="border: 0.5px dashed #000;"/>
        <div style="font-size: 10px; font-weight: bold; margin-bottom: 5px; color: #777;">فاتورة معاد طباعتها</div>
        
        <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; margin: 10px 0;">
          <span>رقم الفاتورة: #${order.orderNumber}</span>
          <span>${new Date(order.createdAt).toLocaleDateString('ar-SA')}</span>
        </div>
        
        ${order.type === 'dine-in' ? `
          <div style="background: #000; color: #fff; padding: 5px; font-size: 14px; font-weight: 900; margin-bottom: 10px;">
            طاولة رقم: ${order.tableNumber}
          </div>
        ` : `
          <div style="background: #1e3a8a; color: #fff; padding: 10px; font-size: 20px; font-weight: 900; margin-bottom: 10px;">
            رقم الطلب: ${order.dailyNumber}
          </div>
        `}

        <table style="width: 100%; border-collapse: collapse; font-size: 12px; text-align: right;">
          ${order.items.map(item => `
            <tr>
              <td>${item.name} x ${item.quantity}</td>
              <td style="text-align: left;">${(item.price * item.quantity).toLocaleString()}</td>
            </tr>
          `).join('')}
        </table>
        
        <hr style="border: 0.5px dashed #000;"/>
        <div style="font-size: 11px; text-align: right; line-height: 1.6;">
           <div style="display:flex; justify-content: space-between;"><span>المجموع الفرعي:</span><span>${order.subtotal.toLocaleString()}</span></div>
           ${order.discount > 0 ? `<div style="display:flex; justify-content: space-between; color: red;"><span>الخصم:</span><span>-${order.discount.toLocaleString()}</span></div>` : ''}
           <div style="display:flex; justify-content: space-between;"><span>الضريبة:</span><span>${order.tax.toLocaleString()}</span></div>
           <div style="display:flex; justify-content: space-between;"><span>رسوم الخدمة:</span><span>${order.serviceCharge.toLocaleString()}</span></div>
        </div>

        <div style="font-size: 16px; font-weight: 900; padding: 8px; margin-top: 10px; background: #eee; display:flex; justify-content: space-between;">
          <span>الإجمالي:</span>
          <span>${order.total.toLocaleString()} ${settings.currency}</span>
        </div>
        <p style="font-size: 10px; margin-top: 20px;">شكراً لزيارتكم</p>
      </div>
    `;
    const win = window.open('', '_blank');
    win?.document.write(`<html><head><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"></head><body onload="window.print();window.close()">${printContent}</body></html>`);
    win?.document.close();
  };

  const handlePrintReport = (type: 'daily' | 'monthly' | 'custom') => {
    let start = dateRange.start;
    let end = dateRange.end;
    const now = new Date();

    if (type === 'daily') {
      start = end = now.toISOString().split('T')[0];
    } else if (type === 'monthly') {
      start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      end = now.toISOString().split('T')[0];
    }

    const reportOrders = orders.filter(o => {
      const d = o.createdAt.split('T')[0];
      return d >= start && d <= end;
    });

    const totalRevenue = reportOrders.reduce((acc, o) => acc + o.total, 0);
    const totalCount = reportOrders.length;
    const typeDineIn = reportOrders.filter(o => o.type === 'dine-in').length;
    const typeTakeaway = reportOrders.filter(o => o.type === 'takeaway').length;
    const typeDelivery = reportOrders.filter(o => o.type === 'delivery').length;

    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; text-align: center; width: 80mm; padding: 10px;" dir="rtl">
        <h2 style="margin: 0;">${settings.name}</h2>
        <h3 style="background: #f3f4f6; padding: 10px; margin: 10px 0; border-radius: 8px;">تقرير الأرشيف - ${type === 'daily' ? 'يومي' : type === 'monthly' ? 'شهري' : 'مخصص'}</h3>
        <p style="font-size: 11px;">الفترة: ${start} إلى ${end}</p>
        
        <hr style="border: 0.5px dashed #ccc;"/>
        
        <div style="text-align: right; margin: 15px 0;">
          <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 14px; margin-bottom: 5px;">
            <span>إجمالي المبيعات:</span>
            <span>${totalRevenue.toLocaleString()} ${settings.currency}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px;">
            <span>عدد الفواتير:</span>
            <span>${totalCount}</span>
          </div>
        </div>

        <div style="text-align: right; border-top: 1px solid #eee; padding-top: 10px;">
           <p style="font-size: 11px; font-weight: 900; margin-bottom: 5px;">توزيع الطلبات:</p>
           <div style="display: flex; justify-content: space-between; font-size: 11px;"><span>صالة:</span><span>${typeDineIn}</span></div>
           <div style="display: flex; justify-content: space-between; font-size: 11px;"><span>سفري:</span><span>${typeTakeaway}</span></div>
           <div style="display: flex; justify-content: space-between; font-size: 11px;"><span>توصيل:</span><span>${typeDelivery}</span></div>
        </div>

        <hr style="border: 0.5px dashed #ccc; margin-top: 20px;"/>
        <p style="font-size: 9px; color: #888;">مستخرج من نظام رفل برو | ${new Date().toLocaleString('ar-SA')}</p>
      </div>
    `;

    const win = window.open('', '_blank');
    win?.document.write(`<html><head><title>تقرير مالي</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"></head><body onload="window.print();window.close()">${printContent}</body></html>`);
    win?.document.close();
  };

  const startEdit = (order: Order) => {
    setEditingOrder(order);
    setEditItems([...order.items]);
    setEditCustomer({
      name: order.customerName || '',
      phone: order.customerPhone || '',
      address: order.customerAddress || ''
    });
  };

  const updateEditQuantity = (productId: string, delta: number) => {
    setEditItems(prev => prev.map(item => 
      item.productId === productId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };

  const removeItemFromEdit = (productId: string) => {
    setEditItems(prev => prev.filter(i => i.productId !== productId));
  };

  const handleSaveEdit = () => {
    if (!editingOrder) return;
    
    const subtotal = editItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const discountedSubtotal = Math.max(0, subtotal - (editingOrder.discount || 0));
    const tax = discountedSubtotal * settings.taxRate;
    const serviceCharge = discountedSubtotal * settings.serviceCharge;
    const total = discountedSubtotal + tax + serviceCharge;

    updateOrder(editingOrder.id, {
      items: editItems,
      customerName: editCustomer.name,
      customerPhone: editCustomer.phone,
      customerAddress: editCustomer.address,
      subtotal,
      tax,
      serviceCharge,
      total
    });

    setEditingOrder(null);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row md:items-center justify-between gap-6">
        <div className="text-right">
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">أرشيف الفواتير المطور</h2>
          <p className="text-slate-500 mt-1">سجل العمليات السابقة مع أدوات التقارير والتعديل</p>
        </div>
        <div className="flex flex-wrap gap-4">
           <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-[1.8rem] border border-slate-200 dark:border-slate-800 shadow-sm">
              <button onClick={() => handlePrintReport('daily')} className="px-5 py-2.5 rounded-2xl text-[10px] font-black hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2">
                 <Clock size={14} className="text-blue-500"/> تقرير يومي
              </button>
              <button onClick={() => handlePrintReport('monthly')} className="px-5 py-2.5 rounded-2xl text-[10px] font-black hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2">
                 <Calendar size={14} className="text-emerald-500"/> تقرير شهري
              </button>
           </div>
           <div className="relative group">
            <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="بحث بالرقم أو الهاتف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[1.8rem] py-4 pr-14 pl-6 text-sm font-black outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-slate-700 transition-all shadow-sm dark:text-slate-100 text-right"
            />
          </div>
        </div>
      </div>

      {/* Advanced Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
         <div className="flex items-center gap-6 flex-1">
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">من تاريخ:</span>
               <input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} className="px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none font-black text-xs dark:text-white" />
            </div>
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إلى تاريخ:</span>
               <input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} className="px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none font-black text-xs dark:text-white" />
            </div>
         </div>
         <button onClick={() => handlePrintReport('custom')} className="px-8 py-3 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-black text-xs shadow-xl active:scale-95 transition-all flex items-center gap-3">
            <FileText size={18} /> طباعة تقرير الفترة المحددة
         </button>
      </div>

      {/* Main Grid/Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-10 py-6">رقم الفاتورة</th>
                <th className="px-10 py-6">النوع</th>
                <th className="px-10 py-6">التاريخ</th>
                <th className="px-10 py-6">الزبون</th>
                <th className="px-10 py-6 text-left">المبلغ الإجمالي</th>
                <th className="px-10 py-6 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-10 py-24 text-center text-slate-300">
                    <Receipt size={64} strokeWidth={1} className="mx-auto mb-4 opacity-20" />
                    <p className="font-black text-xl">لا توجد فواتير في هذه الفترة</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-10 py-6">
                      <div className="flex flex-row-reverse items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl flex items-center justify-center font-black text-xs shadow-sm">
                          {order.dailyNumber}
                        </div>
                        <span className="font-black text-slate-800 dark:text-slate-200 text-sm">#{order.orderNumber}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex flex-row-reverse items-center gap-3">
                        {order.type === 'dine-in' ? (
                          <span className="text-emerald-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-2"><Utensils size={14}/> صالة ({order.tableNumber})</span>
                        ) : (
                          <span className={`font-black text-[10px] uppercase tracking-widest flex items-center gap-2 ${order.type === 'takeaway' ? 'text-blue-600' : 'text-orange-600'}`}>
                            {order.type === 'takeaway' ? <ShoppingBag size={14}/> : <Bike size={14}/>}
                            {order.type === 'takeaway' ? 'سفري' : 'توصيل'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-10 py-6 text-xs font-bold text-slate-500">
                       {new Date(order.createdAt).toLocaleDateString('ar-SA')} - {new Date(order.createdAt).toLocaleTimeString('ar-SA', {hour:'2-digit', minute:'2-digit'})}
                    </td>
                    <td className="px-10 py-6">
                      <div className="text-xs font-black text-slate-700 dark:text-slate-300 text-right">
                        {order.customerName || 'زبون عام'}
                      </div>
                    </td>
                    <td className="px-10 py-6 text-left">
                      <span className="text-lg font-black text-slate-900 dark:text-slate-100 tabular-nums">{order.total.toLocaleString()} <span className="text-[10px] opacity-40">{settings.currency}</span></span>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => setSelectedOrder(order)} className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all" title="عرض التفاصيل"><ExternalLink size={18}/></button>
                        <button onClick={() => startEdit(order)} className="p-2.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-xl transition-all" title="تعديل الفاتورة"><Edit3 size={18}/></button>
                        <button onClick={() => handlePrint(order)} className="p-2.5 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all" title="طباعة"><Printer size={18}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
           <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[3.5rem] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200 border border-white/5">
              <div className="p-8 bg-amber-500 text-white flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <Edit3 size={32} />
                    <div>
                       <h3 className="text-2xl font-black">تعديل الفاتورة #{editingOrder.orderNumber}</h3>
                       <p className="text-xs font-bold opacity-80">بتاريخ {new Date(editingOrder.createdAt).toLocaleDateString('ar-SA')}</p>
                    </div>
                 </div>
                 <button onClick={() => setEditingOrder(null)} className="p-2 hover:bg-white/20 rounded-full transition-all"><X size={28}/></button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
                 {/* Left Side: Items Management */}
                 <div className="space-y-6">
                    <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b pb-4">أصناف الفاتورة</h4>
                    <div className="space-y-4">
                       {editItems.map(item => (
                         <div key={item.productId} className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-700">
                            <div className="flex-1 text-right">
                               <p className="font-black text-sm text-slate-800 dark:text-slate-100">{item.name}</p>
                               <p className="text-[10px] font-bold text-slate-400">{item.price.toLocaleString()} {settings.currency}</p>
                            </div>
                            <div className="flex items-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-1">
                               <button onClick={() => updateEditQuantity(item.productId, -1)} className="w-8 h-8 flex items-center justify-center text-red-500"><Minus size={14}/></button>
                               <span className="w-8 text-center font-black text-sm dark:text-white">{item.quantity}</span>
                               <button onClick={() => updateEditQuantity(item.productId, 1)} className="w-8 h-8 flex items-center justify-center text-emerald-500"><Plus size={14}/></button>
                            </div>
                            <button onClick={() => removeItemFromEdit(item.productId)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={18}/></button>
                         </div>
                       ))}
                    </div>

                    <div className="pt-6 border-t border-dashed">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">إضافة صنف جديد للفاتورة:</p>
                       <div className="grid grid-cols-2 gap-3 max-h-[200px] overflow-y-auto no-scrollbar">
                          {products.map(p => (
                            <button 
                              key={p.id} 
                              onClick={() => {
                                const exist = editItems.find(i => i.productId === p.id);
                                if (exist) updateEditQuantity(p.id, 1);
                                else setEditItems([...editItems, { productId: p.id, name: p.name, price: p.price, quantity: 1 }]);
                              }}
                              className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-[11px] font-black text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-all text-right flex items-center justify-between"
                            >
                              <span>{p.name}</span>
                              <Plus size={14} className="text-blue-500" />
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>

                 {/* Right Side: Customer Info & Calculations */}
                 <div className="space-y-8">
                    <div className="space-y-4">
                       <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b pb-4">بيانات الزبون</h4>
                       <div className="space-y-3">
                          <input type="text" placeholder="اسم الزبون" value={editCustomer.name} onChange={e => setEditCustomer({...editCustomer, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl outline-none font-black text-xs dark:text-white" />
                          <input type="text" placeholder="رقم الهاتف" value={editCustomer.phone} onChange={e => setEditCustomer({...editCustomer, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl outline-none font-black text-xs dark:text-white text-left" dir="ltr" />
                          <input type="text" placeholder="العنوان" value={editCustomer.address} onChange={e => setEditCustomer({...editCustomer, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl outline-none font-black text-xs dark:text-white" />
                       </div>
                    </div>

                    <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl space-y-4">
                       <div className="flex justify-between text-xs opacity-60"><span>المجموع الفرعي:</span><span className="tabular-nums">{editItems.reduce((acc, i) => acc + (i.price * i.quantity), 0).toLocaleString()} {settings.currency}</span></div>
                       <div className="flex justify-between text-xs opacity-60"><span>الضريبة (${settings.taxRate * 100}%):</span><span className="tabular-nums">{(editItems.reduce((acc, i) => acc + (i.price * i.quantity), 0) * settings.taxRate).toLocaleString()}</span></div>
                       <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                          <span className="text-lg font-black uppercase">الإجمالي الجديد</span>
                          <span className="text-3xl font-black text-blue-400 tabular-nums">
                            {(editItems.reduce((acc, i) => acc + (i.price * i.quantity), 0) * (1 + settings.taxRate + settings.serviceCharge)).toLocaleString()}
                          </span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-8 bg-slate-50 dark:bg-slate-950 flex gap-4">
                 <button onClick={() => setEditingOrder(null)} className="flex-1 py-5 text-slate-400 font-black">إلغاء التعديل</button>
                 <button onClick={handleSaveEdit} className="flex-[2] py-5 bg-emerald-600 text-white rounded-2xl font-black shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all">
                    <Save size={24} /> حفظ التغييرات على الفاتورة
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Details View Modal (Existing) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/5">
            <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex flex-row-reverse justify-between items-center bg-slate-50 dark:bg-slate-800/30">
              <div className="flex flex-row-reverse items-center gap-5">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-[1.5rem] flex items-center justify-center shadow-lg"><Receipt size={32}/></div>
                <div className="text-right">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {selectedOrder.type === 'dine-in' ? `طاولة رقم ${selectedOrder.tableNumber}` : `طلب رقم ${selectedOrder.dailyNumber}`}
                  </h3>
                  <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">
                    #{selectedOrder.orderNumber} - {selectedOrder.type === 'dine-in' ? 'صالة' : selectedOrder.type === 'takeaway' ? 'سفري' : 'توصيل'}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-3 text-slate-400 hover:text-red-500 transition-colors"><X size={32}/></button>
            </div>
            
            <div className="p-10 overflow-y-auto max-h-[500px] custom-scrollbar">
              <div className="space-y-4">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex flex-row-reverse justify-between items-center p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <div className="flex flex-row-reverse items-center gap-4 text-right">
                      <span className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center font-black text-blue-600 shadow-sm">{item.quantity}</span>
                      <span className="font-black text-slate-800 dark:text-slate-200">{item.name}</span>
                    </div>
                    <span className="font-black text-slate-900 dark:text-slate-100">{(item.price * item.quantity).toLocaleString()} <span className="text-[10px] opacity-40">د.ع</span></span>
                  </div>
                ))}
              </div>

              <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 space-y-3">
                 <div className="flex flex-row-reverse justify-between text-slate-500 font-bold">
                    <span>المجموع الفرعي</span>
                    <span>{selectedOrder.subtotal.toLocaleString()} د.ع</span>
                 </div>
                 {selectedOrder.discount > 0 && (
                   <div className="flex flex-row-reverse justify-between text-red-500 font-bold">
                      <span>الخصم</span>
                      <span>-{selectedOrder.discount.toLocaleString()} د.ع</span>
                   </div>
                 )}
                 <div className="flex flex-row-reverse justify-between text-slate-500 font-bold">
                    <span>الضريبة</span>
                    <span>{selectedOrder.tax.toLocaleString()} د.ع</span>
                 </div>
                 <div className="flex flex-row-reverse justify-between text-slate-500 font-bold">
                    <span>رسوم الخدمة</span>
                    <span>{selectedOrder.serviceCharge.toLocaleString()} د.ع</span>
                 </div>
                 <div className="flex flex-row-reverse justify-between items-center pt-4 mt-4 border-t-2 border-slate-900 dark:border-white/10">
                    <span className="text-xl font-black text-slate-900 dark:text-white">الإجمالي النهائي</span>
                    <span className="text-3xl font-black text-blue-600 dark:text-blue-400 tabular-nums">{selectedOrder.total.toLocaleString()} <span className="text-sm">د.ع</span></span>
                 </div>
              </div>
            </div>

            <div className="p-10 bg-slate-900 dark:bg-slate-950 flex gap-4">
               <button onClick={() => handlePrint(selectedOrder)} className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-blue-600/30 hover:bg-blue-500 active:scale-95 transition-all">
                  <Printer size={20} /> إعادة طباعة الفاتورة
               </button>
               <button onClick={() => setSelectedOrder(null)} className="flex-1 py-5 bg-slate-800 text-white rounded-2xl font-black hover:bg-slate-700 transition-all">
                  إغلاق
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Archive;
