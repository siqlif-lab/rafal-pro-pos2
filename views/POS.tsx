
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Search,
  PackageCheck,
  LayoutGrid,
  Utensils,
  ShoppingBag,
  Bike,
  User,
  Phone,
  Settings,
  Printer,
  Tag,
  History,
  Clock,
  ArchiveRestore,
  X,
  MapPin,
  Percent,
  ChefHat,
  ChevronLeft,
  CreditCard,
  CheckCircle2,
  Ticket,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useApp } from '../store';
import { OrderType, Category, Product, Order } from '../types';
import { printerService } from '../utils/printer';

const POS: React.FC = () => {
  const { 
    products, 
    categories, 
    cart, 
    addToCart, 
    removeFromCart, 
    updateCartQuantity, 
    createOrder,
    clearCart,
    activeTableId,
    setActiveTableId,
    tables,
    tableSections,
    settings,
    user,
    parkCurrentCart,
    setActiveView
  } = useApp();
  
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || '');
  const [orderType, setOrderType] = useState<OrderType>(activeTableId ? 'dine-in' : 'takeaway');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showParkSuccess, setShowParkSuccess] = useState(false);
  const [showDiscountPanel, setShowDiscountPanel] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  const currentTable = tables.find(t => t.id === activeTableId);
  const [selectedSectionId, setSelectedSectionId] = useState(currentTable?.sectionId || tableSections[0]?.id || '');

  // Customer & Discount State
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '', address: '' });
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(0);

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const calculatedDiscount = discountType === 'percent' ? (subtotal * (discountValue / 100)) : discountValue;
  const discountedSubtotal = Math.max(0, subtotal - calculatedDiscount);
  
  const tax = discountedSubtotal * settings.taxRate;
  const serviceCharge = discountedSubtotal * settings.serviceCharge;
  const total = discountedSubtotal + tax + serviceCharge;

  const filteredProducts = products.filter(p => 
    (activeCategory === '' || p.categoryId === activeCategory) && 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePrint = async (order: Order) => {
    try {
      await printerService.printReceipt(order, settings);
    } catch (e) {
      console.log("Direct printing fallback");
      if (settings.autoPrint) printReceiptWindow(order);
    }
  };

  const printReceiptWindow = (order: Order) => {
    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; text-align: center; width: 80mm; padding: 10px;" dir="rtl">
        ${settings.logo ? `<img src="${settings.logo}" style="max-width: 50mm; margin-bottom: 10px;"/>` : ''}
        <h2 style="margin: 0; font-size: 18px;">${settings.name}</h2>
        <div style="font-size: 14px; font-weight: bold; margin-top: 5px;">هاتف: ${settings.phone}</div>
        <div style="font-size: 12px; margin-bottom: 10px; color: #444;">${settings.address}</div>
        
        <hr style="border: 0.5px dashed #000;"/>
        
        <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; margin: 10px 0;">
          <span>رقم الفاتورة: #${order.orderNumber}</span>
          <span>${new Date(order.createdAt).toLocaleDateString('ar-SA')}</span>
        </div>

        ${order.type === 'dine-in' ? `
          <div style="background: #000; color: #fff; padding: 8px; font-size: 16px; font-weight: 900; margin-bottom: 10px; border-radius: 5px;">
            طاولة رقم: ${order.tableNumber}
          </div>
        ` : `
          <div style="background: #1e3a8a; color: #fff; padding: 12px; font-size: 22px; font-weight: 900; margin-bottom: 10px; border-radius: 8px;">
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
        
        <div style="font-size: 11px; margin-top: 5px;">
           <div style="display:flex; justify-content: space-between;"><span>المجموع الفرعي:</span><span>${order.subtotal.toLocaleString()}</span></div>
           ${order.discount > 0 ? `<div style="display:flex; justify-content: space-between; color: red;"><span>الخصم:</span><span>-${order.discount.toLocaleString()}</span></div>` : ''}
           <div style="display:flex; justify-content: space-between;"><span>الضريبة (${settings.taxRate * 100}%):</span><span>${order.tax.toLocaleString()}</span></div>
           <div style="display:flex; justify-content: space-between;"><span>رسوم الخدمة (${settings.serviceCharge * 100}%):</span><span>${order.serviceCharge.toLocaleString()}</span></div>
        </div>

        <div style="font-size: 16px; font-weight: 900; background: #eee; padding: 8px; margin-top: 10px; display:flex; justify-content: space-between;">
          <span>الإجمالي النهائي:</span>
          <span>${order.total.toLocaleString()} ${settings.currency}</span>
        </div>

        <div style="font-size: 10px; margin-top: 15px; color: #555; text-align: right;">
          ${order.customerName ? `<div>الزبون: ${order.customerName}</div>` : ''}
          ${order.customerPhone ? `<div>هاتف: ${order.customerPhone}</div>` : ''}
          ${order.customerAddress ? `<div>العنوان: ${order.customerAddress}</div>` : ''}
        </div>
        <p style="font-size: 10px; margin-top: 20px; font-weight: bold;">شكراً لزيارتكم!</p>
      </div>
    `;
    const win = window.open('', '_blank');
    win?.document.write(`<html><head><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"></head><body onload="window.print();window.close()">${printContent}</body></html>`);
    win?.document.close();
  };

  useEffect(() => {
    if (currentTable) {
      setSelectedSectionId(currentTable.sectionId);
      setOrderType('dine-in');
    }
  }, [activeTableId, currentTable]);

  const handleCreateOrder = useCallback(async () => {
    if (cart.length === 0) return;
    if (orderType === 'dine-in' && !activeTableId) {
      alert('يرجى اختيار طاولة أولاً');
      return;
    }
    const order = createOrder(orderType, activeTableId || undefined, orderType === 'delivery' ? customerInfo : undefined, calculatedDiscount);
    if (order) {
      await handlePrint(order);
      setCustomerInfo({ name: '', phone: '', address: '' });
      setDiscountValue(0);
      setShowSuccess(true);
      setShowDiscountPanel(false);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  }, [cart, orderType, customerInfo, activeTableId, createOrder, calculatedDiscount, settings]);

  const handleParkOrder = () => {
    if (cart.length === 0) return;
    const label = activeTableId ? `طاولة ${currentTable?.number}` : (orderType === 'delivery' ? `دلفري - ${customerInfo.name || 'بدون اسم'}` : `سفري - ${new Date().toLocaleTimeString('ar-SA', {hour:'2-digit', minute:'2-digit'})}`);
    parkCurrentCart(label, orderType);
    setShowParkSuccess(true);
    setTimeout(() => setShowParkSuccess(false), 3000);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full max-h-[calc(100vh-140px)] overflow-hidden bg-slate-50 dark:bg-slate-950 p-2 md:p-4 rounded-[3rem]">
      
      {/* Products Grid Section - Left Side */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navigation & Search */}
        <div className="flex items-center gap-4 mb-6 shrink-0">
          <button 
            onClick={() => setActiveView('invoices')} 
            className="group p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[1.8rem] text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-xl shadow-slate-200/20 flex items-center gap-2 font-black text-[11px] active:scale-95"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
            الفواتير النشطة
          </button>
          
          <div className="relative flex-1 group">
            <Search className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              ref={searchInputRef}
              type="text" 
              placeholder="ابحث عن وجبة أو مشروب..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] py-4 pr-16 pl-8 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-bold outline-none shadow-xl shadow-slate-200/20 text-md placeholder:text-slate-300 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Categories Bar - Grid Layout */}
        <div className="bg-white/40 dark:bg-slate-900/40 p-4 rounded-[2.5rem] mb-6 border border-white dark:border-slate-800 backdrop-blur-xl shrink-0 overflow-y-auto max-h-[150px] custom-scrollbar">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            <button 
              onClick={() => setActiveCategory('')} 
              className={`flex items-center justify-center p-3 rounded-2xl transition-all font-black text-[11px] text-center border-2 ${activeCategory === '' ? 'bg-blue-600 text-white border-blue-500 shadow-xl' : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              الكل
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id} 
                onClick={() => setActiveCategory(cat.id)} 
                className={`flex items-center justify-center p-3 rounded-2xl transition-all font-black text-[11px] text-center border-2 ${activeCategory === cat.id ? 'bg-blue-600 text-white border-blue-500 shadow-xl' : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Items Grid */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-6">
          {showSuccess && (
             <div className="bg-emerald-500 text-white p-6 rounded-[2.5rem] mb-6 flex items-center justify-center gap-3 animate-in slide-in-from-top-4 shadow-2xl shadow-emerald-500/20">
                <CheckCircle2 size={28} />
                <span className="text-xl font-black">تم تأكيد الطلب بنجاح!</span>
             </div>
          )}
          {showParkSuccess && (
             <div className="bg-amber-500 text-white p-6 rounded-[2.5rem] mb-6 flex items-center justify-center gap-3 animate-in slide-in-from-top-4 shadow-2xl shadow-amber-500/20">
                <ArchiveRestore size={28} />
                <span className="text-xl font-black">تم تعليق الطلب بنجاح</span>
             </div>
          )}
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <button 
                key={product.id} 
                onClick={() => addToCart(product)} 
                className="group flex flex-col items-center bg-white dark:bg-slate-900 p-4 rounded-[3.5rem] border-2 border-transparent transition-all relative overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-blue-500 active:scale-95"
              >
                <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-50 dark:bg-slate-800 mb-3 shadow-inner ring-4 ring-white dark:ring-slate-800">
                  <img 
                    src={product.image || `https://picsum.photos/seed/${product.id}/400/400`} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                  />
                </div>
                <div className="text-center w-full flex-1 flex flex-col justify-between">
                  <h4 className="font-black text-slate-800 dark:text-slate-100 text-[10px] leading-tight line-clamp-2 mb-2 px-1">
                    {product.name}
                  </h4>
                  <div className="inline-flex items-center justify-center">
                     <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 transition-all">
                        <span className="font-black text-[11px]">{product.price.toLocaleString()}</span>
                        <span className="text-[8px] mr-1 opacity-60">{settings.currency}</span>
                     </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Control Panel - Right Side */}
      <div className="w-full lg:w-[400px] bg-white dark:bg-slate-900 rounded-[3.5rem] shadow-2xl flex flex-col border border-slate-200 dark:border-slate-800 overflow-hidden relative">
        
        {/* Cart Header */}
        <div className="p-6 pb-2 space-y-4 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-[1.4rem] bg-gradient-to-br from-blue-600 to-blue-400 text-white flex items-center justify-center shadow-xl shadow-blue-600/20">
                <ShoppingCart size={24} />
              </div>
              <div>
                <h3 className="font-black text-slate-900 dark:text-slate-100 text-md tracking-tight leading-none">
                  {activeTableId ? `طاولة ${currentTable?.number}` : (orderType === 'delivery' ? 'توصيل' : 'سفري')}
                </h3>
                <p className="text-[10px] text-blue-600 font-black mt-1.5 uppercase tracking-widest">{cart.length} أصناف</p>
              </div>
            </div>
            <div className="flex gap-1.5">
              <button 
                onClick={handleParkOrder} 
                disabled={cart.length === 0} 
                className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-xl border border-amber-100 transition-all hover:bg-amber-500 hover:text-white active:scale-90 disabled:opacity-20" 
              >
                <ArchiveRestore size={18} />
              </button>
              <button 
                onClick={() => { setDiscountValue(0); setDiscountType('fixed'); clearCart(); }} 
                disabled={cart.length === 0 && discountValue === 0} 
                className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-xl border border-red-100 transition-all hover:bg-red-500 hover:text-white active:scale-90 disabled:opacity-20" 
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* Order Type Toggle */}
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-50 dark:bg-slate-800 rounded-[2rem]">
             {[
               { id: 'dine-in', label: 'صالة', icon: <Utensils size={16} /> },
               { id: 'takeaway', label: 'سفري', icon: <ShoppingBag size={16} /> },
               { id: 'delivery', label: 'دلفري', icon: <Bike size={16} /> }
             ].map(type => (
               <button 
                key={type.id} 
                onClick={() => setOrderType(type.id as OrderType)} 
                className={`flex flex-col items-center py-2.5 rounded-[1.6rem] transition-all relative ${orderType === type.id ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-md' : 'text-slate-400 hover:bg-white/50 dark:hover:bg-slate-700/50'}`}
               >
                 {type.icon}
                 <span className="text-[9px] font-black mt-1 uppercase tracking-widest">{type.label}</span>
                 {orderType === type.id && <div className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-blue-600" />}
               </button>
             ))}
          </div>

          {/* Conditional Info Inputs */}
          {orderType === 'dine-in' && (
            <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1 duration-300">
               <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase pr-1 text-right block">القسم</label>
                  <select 
                    value={selectedSectionId}
                    onChange={(e) => { setSelectedSectionId(e.target.value); setActiveTableId(null); }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-2 px-4 text-[12px] font-black outline-none shadow-inner dark:text-slate-100 appearance-none"
                  >
                    {tableSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
               </div>
               <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase pr-1 text-right block">الطاولة</label>
                  <select 
                    value={activeTableId || ''}
                    onChange={(e) => setActiveTableId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-2 px-4 text-[12px] font-black outline-none shadow-inner dark:text-slate-100 appearance-none"
                  >
                    <option value="">اختر...</option>
                    {tables.filter(t => t.sectionId === selectedSectionId).map(t => (
                      <option key={t.id} value={t.id}>طاولة {t.number}</option>
                    ))}
                  </select>
               </div>
            </div>
          )}

          {orderType === 'delivery' && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-300">
                <input type="text" placeholder="اسم الزبون..." value={customerInfo.name} onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-xl border-none outline-none text-[12px] font-black dark:text-slate-100 shadow-inner" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="رقم الهاتف" value={customerInfo.phone} onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-xl border-none outline-none text-[12px] font-black dark:text-slate-100 shadow-inner text-left" dir="ltr" />
                  <input type="text" placeholder="العنوان..." value={customerInfo.address} onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-xl border-none outline-none text-[12px] font-black dark:text-slate-100 shadow-inner" />
                </div>
            </div>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-2 space-y-3 custom-scrollbar relative z-10">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-200 dark:text-slate-800 py-6">
              <PackageCheck size={40} strokeWidth={1} className="mb-4 opacity-50" />
              <p className="font-black text-sm opacity-40 uppercase tracking-widest">السلة فارغة</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 bg-white dark:bg-slate-800 p-4 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm group hover:border-blue-100 transition-all">
                <div className="flex-1 text-right">
                  <h5 className="font-black text-slate-800 dark:text-slate-100 text-[12px] leading-tight mb-0.5">{item.name}</h5>
                  <p className="text-blue-600 font-black text-[11px]">{(item.price * item.quantity).toLocaleString()} <span className="text-[9px]">{settings.currency}</span></p>
                </div>
                <div className="flex items-center bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 h-9 p-0.5">
                  <button onClick={() => updateCartQuantity(item.productId, -1)} className="w-7 h-full flex items-center justify-center text-slate-400 hover:text-red-500 active:scale-90"><Minus size={12} /></button>
                  <span className="w-6 text-center text-[12px] font-black dark:text-white tabular-nums">{item.quantity}</span>
                  <button onClick={() => updateCartQuantity(item.productId, 1)} className="w-7 h-full flex items-center justify-center text-slate-400 hover:text-emerald-500 active:scale-90"><Plus size={12} /></button>
                </div>
                <button onClick={() => removeFromCart(item.productId)} className="p-2 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={16} /></button>
              </div>
            ))
          )}
        </div>

        {/* Totals & Actions Area (Black Box) */}
        <div className="p-6 bg-slate-900 dark:bg-slate-950 text-white rounded-t-[3.5rem] space-y-3 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-600 rounded-full blur-3xl" />
          </div>

          {/* Interactive Toggleable Discount Button */}
          <div className="relative z-10">
            {!showDiscountPanel ? (
              <button 
                onClick={() => setShowDiscountPanel(true)}
                className={`w-full flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group ${calculatedDiscount > 0 ? 'border-amber-500/50' : ''}`}
              >
                <div className="flex items-center gap-2">
                   <Ticket size={14} className={calculatedDiscount > 0 ? 'text-amber-400' : 'text-slate-400'} />
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                     {calculatedDiscount > 0 ? 'تعديل الخصم' : 'تطبيق خصم'}
                   </span>
                </div>
                <ChevronDown size={14} className="text-slate-500" />
              </button>
            ) : (
              <div className="p-4 bg-white/10 rounded-[1.8rem] border border-white/20 space-y-3 shadow-inner">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-white">إعدادات الخصم</span>
                    <button onClick={() => setShowDiscountPanel(false)} className="p-1 text-slate-400 hover:text-white"><ChevronUp size={14} /></button>
                 </div>
                 <div className="flex gap-2">
                    <input 
                      autoFocus
                      type="number" 
                      value={discountValue || ''} 
                      onChange={e => setDiscountValue(parseFloat(e.target.value) || 0)} 
                      className="flex-1 bg-black/20 border border-white/10 rounded-xl py-2 px-4 text-md font-black outline-none focus:border-blue-500 transition-all text-center" 
                      placeholder="0.00" 
                    />
                    <div className="flex bg-black/40 p-1 rounded-xl">
                      <button onClick={() => setDiscountType('fixed')} className={`px-3 py-1 rounded-lg text-[9px] font-black ${discountType === 'fixed' ? 'bg-blue-600' : 'text-slate-400'}`}>مبلغ</button>
                      <button onClick={() => setDiscountType('percent')} className={`px-3 py-1 rounded-lg text-[9px] font-black ${discountType === 'percent' ? 'bg-blue-600' : 'text-slate-400'}`}>%</button>
                    </div>
                 </div>
              </div>
            )}
          </div>

          {/* Detailed Summary */}
          <div className="relative z-10 space-y-1.5 px-4">
             <div className="flex justify-between text-[11px] font-bold text-slate-400">
                <span>المجموع</span>
                <span className="tabular-nums">{subtotal.toLocaleString()} {settings.currency}</span>
             </div>
             {calculatedDiscount > 0 && (
               <div className="flex justify-between text-[11px] font-black text-red-400">
                  <span>الخصم</span>
                  <span className="tabular-nums">-{calculatedDiscount.toLocaleString()} {settings.currency}</span>
               </div>
             )}
             <div className="flex justify-between text-[11px] font-bold text-slate-400">
                <span>الضريبة والخدمة</span>
                <span className="tabular-nums">{(tax + serviceCharge).toLocaleString()} {settings.currency}</span>
             </div>
          </div>

          {/* Final Total & Action */}
          <div className="relative z-10 flex items-center justify-between gap-4 pt-3 border-t border-white/10">
            <div className="text-right">
               <span className="text-[9px] font-black text-slate-500 block mb-1 uppercase tracking-widest">الإجمالي</span>
               <div className="flex items-baseline gap-1">
                 <span className="text-3xl font-black text-blue-400 tabular-nums tracking-tighter">
                   {total.toLocaleString()}
                 </span>
                 <span className="text-[10px] font-black text-blue-400/50">{settings.currency}</span>
               </div>
            </div>
            
            <button 
              onClick={handleCreateOrder}
              disabled={cart.length === 0}
              className="flex-1 group relative flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-[1.8rem] font-black text-md hover:bg-blue-500 shadow-2xl shadow-blue-600/30 active:scale-95 disabled:opacity-20 transition-all overflow-hidden"
            >
              <CreditCard size={20} />
              <span>دفع الفاتورة</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default POS;
