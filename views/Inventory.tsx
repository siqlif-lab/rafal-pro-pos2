
import React, { useState, useRef } from 'react';
import { useApp } from '../store';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  X, 
  Check, 
  LayoutGrid, 
  List, 
  UtensilsCrossed, 
  Package, 
  Database, 
  Camera, 
  Upload,
  ArrowDownToLine,
  AlertCircle,
  Printer,
  FileText
} from 'lucide-react';
import { Category, Product, Ingredient } from '../types';

const Inventory: React.FC = () => {
  const { 
    categories, 
    products, 
    ingredients, 
    addIngredient, 
    updateIngredient, 
    addCategory, 
    updateCategory, 
    deleteCategory, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    user,
    settings,
    auditLogs,
    addAuditLog
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<'items' | 'categories' | 'raw'>('items');
  const [showCatModal, setShowCatModal] = useState(false);
  const [showProdModal, setShowProdModal] = useState(false);
  const [showRawModal, setShowRawModal] = useState(false);
  const [showExtractModal, setShowExtractModal] = useState(false);
  
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [editingRaw, setEditingRaw] = useState<Ingredient | null>(null);
  const [extractingRaw, setExtractingRaw] = useState<Ingredient | null>(null);
  
  const [catForm, setCatForm] = useState({ name: '', image: '' });
  const [prodForm, setProdForm] = useState({ name: '', price: '', categoryId: '', image: '', recipe: [] as any[] });
  const [rawForm, setRawForm] = useState({ name: '', unit: 'كغم', stock: '', minStock: '' });
  const [extractAmount, setExtractAmount] = useState('');

  const isAdmin = user?.role === 'admin';
  const catImageInputRef = useRef<HTMLInputElement>(null);
  const prodImageInputRef = useRef<HTMLInputElement>(null);

  const handlePrintInventoryReport = () => {
    const lowStockItems = ingredients.filter(i => i.stock <= i.minStock);
    const recentExtractions = auditLogs
      .filter(log => log.action === 'سحب مخزني')
      .slice(0, 10);

    const printContent = `
      <div style="font-family: 'Cairo', sans-serif; text-align: center; width: 80mm; padding: 10px;" dir="rtl">
        <h2 style="margin: 0; font-size: 18px;">${settings.name}</h2>
        <h3 style="margin: 10px 0; background: #f3f4f6; padding: 8px; border-radius: 8px; font-size: 14px;">تقرير المخزن والمستودع</h3>
        <p style="font-size: 10px; color: #666; margin-bottom: 15px;">بتاريخ: ${new Date().toLocaleString('ar-SA')}</p>
        
        <div style="text-align: right; border: 1px solid #eee; padding: 8px; border-radius: 8px; margin-bottom: 15px;">
          <div style="display: flex; justify-content: space-between; font-size: 11px;">
            <span>إجمالي المواد:</span>
            <span style="font-weight: bold;">${ingredients.length}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: #ef4444;">
            <span>مواد تحت حد الإنذار:</span>
            <span style="font-weight: bold;">${lowStockItems.length}</span>
          </div>
        </div>

        ${lowStockItems.length > 0 ? `
          <div style="text-align: right; margin-bottom: 15px;">
            <p style="font-size: 12px; font-weight: 900; color: #ef4444; border-bottom: 1px solid #ef4444; padding-bottom: 3px;">⚠️ قائمة النواقص (تحتاج تموين):</p>
            <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 5px;">
              ${lowStockItems.map(i => `
                <tr style="border-bottom: 0.5px solid #eee;">
                  <td style="padding: 4px 0;">${i.name}</td>
                  <td style="padding: 4px 0; text-align: left; color: #ef4444; font-weight: bold;">${i.stock} ${i.unit}</td>
                </tr>
              `).join('')}
            </table>
          </div>
        ` : ''}

        <div style="text-align: right; margin-bottom: 15px;">
          <p style="font-size: 12px; font-weight: 900; border-bottom: 1px solid #333; padding-bottom: 3px;">📦 الجرد الكامل الحالي:</p>
          <table style="width: 100%; border-collapse: collapse; font-size: 10px; margin-top: 5px;">
            <thead>
              <tr style="background: #f9fafb;">
                <th style="text-align: right; padding: 4px;">المادة</th>
                <th style="text-align: left; padding: 4px;">المتوفر</th>
              </tr>
            </thead>
            <tbody>
              ${ingredients.map(i => `
                <tr style="border-bottom: 0.5px solid #f3f4f6;">
                  <td style="padding: 4px 0;">${i.name}</td>
                  <td style="padding: 4px 0; text-align: left;">${i.stock} ${i.unit}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${recentExtractions.length > 0 ? `
          <div style="text-align: right; margin-top: 15px;">
            <p style="font-size: 11px; font-weight: 900; color: #666;">🕒 آخر عمليات السحب اليدوي:</p>
            <div style="font-size: 9px; color: #888;">
              ${recentExtractions.map(log => `
                <div style="border-bottom: 0.5px dashed #eee; padding: 4px 0;">
                  ${log.details}
                  <div style="font-size: 8px;">${new Date(log.timestamp).toLocaleTimeString('ar-SA')}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <hr style="border: 0.5px dashed #ccc; margin-top: 20px;"/>
        <p style="font-size: 9px; color: #999;">مستخرج بواسطة نظام رفل برو</p>
      </div>
    `;

    const win = window.open('', '_blank');
    win?.document.write(`
      <html>
        <head>
          <title>تقرير المخزن</title>
          <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
          <style>body { margin: 0; padding: 0; }</style>
        </head>
        <body onload="window.print();window.close()">${printContent}</body>
      </html>
    `);
    win?.document.close();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cat' | 'prod') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (type === 'cat') setCatForm({ ...catForm, image: base64 });
        else setProdForm({ ...prodForm, image: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCat) updateCategory(editingCat.id, catForm.name, catForm.image);
    else addCategory(catForm.name, catForm.image);
    closeCatModal();
  };

  const closeCatModal = () => {
    setShowCatModal(false);
    setEditingCat(null);
    setCatForm({ name: '', image: '' });
  };

  const handleSaveRaw = (e: React.FormEvent) => {
    e.preventDefault();
    const s = parseFloat(rawForm.stock);
    const m = parseFloat(rawForm.minStock);
    if (editingRaw) updateIngredient(editingRaw.id, { name: rawForm.name, unit: rawForm.unit, stock: s, minStock: m });
    else addIngredient(rawForm.name, rawForm.unit, s, m);
    setShowRawModal(false);
    setEditingRaw(null);
  };

  const handleExtract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractingRaw || !extractAmount) return;
    const amount = parseFloat(extractAmount);
    if (amount <= 0) return;
    if (amount > extractingRaw.stock) {
      alert('الكمية المراد سحبها أكبر من المتوفر في المخزن!');
      return;
    }

    const newStock = extractingRaw.stock - amount;
    updateIngredient(extractingRaw.id, { stock: newStock });
    addAuditLog('سحب مخزني', `تم سحب كمية (${amount} ${extractingRaw.unit}) من مادة [${extractingRaw.name}] يدوياً.`);
    
    setShowExtractModal(false);
    setExtractingRaw(null);
    setExtractAmount('');
  };

  const handleSaveProd = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: prodForm.name,
      price: parseFloat(prodForm.price),
      categoryId: prodForm.categoryId,
      image: prodForm.image || undefined,
      available: true,
      ingredients: prodForm.recipe
    };
    if (editingProd) updateProduct(editingProd.id, data);
    else addProduct(data);
    setShowProdModal(false);
    setEditingProd(null);
    setProdForm({ name: '', price: '', categoryId: '', image: '', recipe: [] });
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Tabs Menu */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex bg-white dark:bg-slate-900 p-2 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm w-full md:w-auto overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveTab('items')} className={`flex-1 md:px-10 py-3 rounded-[1.5rem] font-black text-[13px] transition-all flex items-center justify-center gap-3 whitespace-nowrap ${activeTab === 'items' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}><UtensilsCrossed size={18}/> المنيو</button>
          <button onClick={() => setActiveTab('categories')} className={`flex-1 md:px-10 py-3 rounded-[1.5rem] font-black text-[13px] transition-all flex items-center justify-center gap-3 whitespace-nowrap ${activeTab === 'categories' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}><List size={18}/> الأقسام</button>
          <button onClick={() => setActiveTab('raw')} className={`flex-1 md:px-10 py-3 rounded-[1.5rem] font-black text-[13px] transition-all flex items-center justify-center gap-3 whitespace-nowrap ${activeTab === 'raw' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}><Database size={18}/> المخزن</button>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          {activeTab === 'raw' && (
            <button 
              onClick={handlePrintInventoryReport}
              className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-[1.8rem] font-black border border-slate-200 dark:border-slate-700 hover:bg-slate-50 shadow-sm transition-all"
            >
              <FileText size={20} /> تقرير المخزن
            </button>
          )}
          {isAdmin && (
            <button onClick={() => {
              if (activeTab === 'items') setShowProdModal(true);
              else if (activeTab === 'categories') setShowCatModal(true);
              else setShowRawModal(true);
            }} className="flex-1 md:flex-none flex items-center justify-center gap-3 px-10 py-4 bg-slate-900 dark:bg-blue-600 text-white rounded-[1.8rem] font-black shadow-2xl active:scale-95 transition-transform">
              <Plus size={22} /> إضافة جديد
            </button>
          )}
        </div>
      </div>

      {activeTab === 'raw' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ingredients.map(ing => (
            <div key={ing.id} className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all group">
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl group-hover:rotate-12 transition-transform"><Package size={28}/></div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => { setExtractingRaw(ing); setShowExtractModal(true); }} 
                    className="p-2 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-xl transition-colors"
                    title="سحب كمية يدوياً"
                  >
                    <ArrowDownToLine size={20}/>
                  </button>
                  {isAdmin && (
                    <>
                      <button onClick={() => { setEditingRaw(ing); setRawForm({ name: ing.name, unit: ing.unit, stock: ing.stock.toString(), minStock: ing.minStock.toString() }); setShowRawModal(true); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors"><Edit2 size={20}/></button>
                      <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"><Trash2 size={20}/></button>
                    </>
                  )}
                </div>
              </div>
              <h4 className="font-black text-xl text-slate-800 dark:text-slate-100">{ing.name}</h4>
              <div className="mt-6 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">المخزون المتوفر</p>
                  <p className={`text-2xl font-black ${ing.stock <= ing.minStock ? 'text-red-600 animate-pulse' : 'text-slate-800 dark:text-slate-100'}`}>{ing.stock} <span className="text-[10px]">{ing.unit}</span></p>
                </div>
                <div className="text-left border-r border-slate-200 dark:border-slate-700 pr-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">الإنذار</p>
                  <p className="text-sm font-black text-slate-600 dark:text-slate-400">{ing.minStock} {ing.unit}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'items' ? (
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 text-[11px] font-black border-b border-slate-100 dark:border-slate-800 uppercase tracking-[0.2em]">
                  <th className="px-10 py-6">المنتج والطبق</th>
                  <th className="px-10 py-6">القسم التابع</th>
                  <th className="px-10 py-6">السعر الحالي</th>
                  <th className="px-10 py-6 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 group transition-colors">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md ring-4 ring-white dark:ring-slate-800 group-hover:ring-blue-50 dark:group-hover:ring-blue-900/30 transition-all">
                          <img src={p.image || `https://picsum.photos/seed/${p.id}/100/100`} className="w-full h-full object-cover" alt={p.name} />
                        </div>
                        <span className="font-black text-slate-800 dark:text-slate-100 text-lg">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className="px-4 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-[11px] font-black border border-blue-100 dark:border-blue-800">
                        {categories.find(c => c.id === p.categoryId)?.name || 'غير مصنف'}
                      </span>
                    </td>
                    <td className="px-10 py-6">
                      <span className="font-black text-slate-900 dark:text-slate-100 text-lg">{p.price.toLocaleString()} {settings.currency}</span>
                    </td>
                    <td className="px-10 py-6">
                      {isAdmin && (
                        <div className="flex justify-center gap-3">
                          <button onClick={() => { setEditingProd(p); setProdForm({ name: p.name, price: p.price.toString(), categoryId: p.categoryId, image: p.image || '', recipe: p.ingredients || [] }); setShowProdModal(true); }} className="p-3 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-2xl shadow-sm transition-all active:scale-90"><Edit2 size={18}/></button>
                          <button onClick={() => deleteProduct(p.id)} className="p-3 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl shadow-sm transition-all active:scale-90"><Trash2 size={18}/></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map(cat => (
             <div key={cat.id} className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between group hover:shadow-2xl transition-all">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-inner ring-4 ring-slate-50 dark:ring-slate-800 group-hover:ring-blue-50 dark:group-hover:ring-blue-900/30 transition-all">
                    <img src={cat.image || `https://picsum.photos/seed/${cat.id}/120/120`} className="w-full h-full object-cover" alt={cat.name} />
                  </div>
                  <span className="font-black text-lg text-slate-800 dark:text-slate-100">{cat.name}</span>
                </div>
                {isAdmin && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditingCat(cat); setCatForm({ name: cat.name, image: cat.image || '' }); setShowCatModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all"><Edit2 size={20}/></button>
                    <button onClick={() => deleteCategory(cat.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"><Trash2 size={20}/></button>
                  </div>
                )}
             </div>
          ))}
        </div>
      )}

      {/* Extract Stock Modal */}
      {showExtractModal && extractingRaw && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.8rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center shadow-sm">
                <ArrowDownToLine size={28} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">سحب من [ {extractingRaw.name} ]</h3>
                <p className="text-xs font-bold text-slate-400 mt-1">تعديل المخزون اليدوي (استخدام/تلف)</p>
              </div>
            </div>

            <div className="mb-8 p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-center">
                 <span className="text-xs font-black text-slate-500 uppercase tracking-widest">المتوفر حالياً:</span>
                 <span className="text-lg font-black text-slate-800 dark:text-slate-100">{extractingRaw.stock} {extractingRaw.unit}</span>
              </div>
            </div>

            <form onSubmit={handleExtract} className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 pr-2 text-right">الكمية المراد سحبها ({extractingRaw.unit})</label>
                <input 
                  required 
                  autoFocus
                  type="number" 
                  step="0.001" 
                  value={extractAmount} 
                  onChange={e => setExtractAmount(e.target.value)} 
                  className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-2xl border-2 border-transparent focus:border-amber-500 transition-all text-center dark:text-white" 
                  placeholder="0.00"
                />
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-2xl text-[10px] leading-relaxed">
                 <AlertCircle size={18} className="shrink-0" />
                 <p className="font-bold">سيتم خصم هذه الكمية فوراً من رصيد المادة وسوف يظهر ذلك في تقارير المخزن وسجل النشاطات العام.</p>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => { setShowExtractModal(false); setExtractingRaw(null); }} className="flex-1 py-5 text-slate-400 font-black">إلغاء</button>
                <button type="submit" className="flex-[2] py-5 bg-amber-600 text-white rounded-2xl font-black shadow-xl shadow-amber-600/20 active:scale-95 transition-all">تأكيد عملية السحب</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCatModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-8 text-center">{editingCat ? 'تعديل القسم' : 'إضافة قسم جديد'}</h3>
            <form onSubmit={handleSaveCat} className="space-y-8">
              <div className="flex flex-col items-center">
                <div 
                  onClick={() => catImageInputRef.current?.click()}
                  className="w-32 h-32 rounded-[2rem] bg-slate-50 dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-xl flex items-center justify-center cursor-pointer overflow-hidden group relative transition-transform hover:scale-105"
                >
                  {catForm.image ? (
                    <img src={catForm.image} className="w-full h-full object-cover" alt="Cat Preview" />
                  ) : (
                    <div className="text-slate-300 group-hover:text-blue-500 transition-colors">
                      <Camera size={40} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Upload className="text-white" size={24} />
                  </div>
                </div>
                <input type="file" ref={catImageInputRef} onChange={(e) => handleFileChange(e, 'cat')} className="hidden" accept="image/*" />
                <p className="text-[10px] font-black text-slate-400 mt-3 uppercase tracking-widest">صورة القسم التوضيحية</p>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pr-2 text-right">اسم القسم (مثلاً: مشاوي، مشروبات)</label>
                <input required type="text" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-3xl outline-none font-black text-lg transition-all dark:text-white text-right" />
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={closeCatModal} className="flex-1 py-5 text-slate-500 font-black text-sm">إلغاء</button>
                <button type="submit" className="flex-[2] py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/20 active:scale-95 transition-all">حفظ القسم</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Raw Material Modal */}
      {showRawModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.8rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-8 text-center">إدارة المادة الأولية</h3>
            <form onSubmit={handleSaveRaw} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 mb-3 pr-2 text-right">اسم المادة</label>
                <input required type="text" value={rawForm.name} onChange={e => setRawForm({...rawForm, name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-lg transition-all dark:text-white text-right" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-3 pr-2 text-right">المخزون الحالي</label>
                  <input required type="number" step="0.01" value={rawForm.stock} onChange={e => setRawForm({...rawForm, stock: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-lg transition-all dark:text-white text-center" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-3 pr-2 text-right">الوحدة القياسية</label>
                  <select value={rawForm.unit} onChange={e => setRawForm({...rawForm, unit: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-lg transition-all dark:text-white appearance-none text-center">
                    <option>كغم</option><option>لتر</option><option>قطعة</option><option>صندوق</option><option>كارتون</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 mb-3 pr-2 text-right">حد الإنذار (نقص المخزون)</label>
                <input required type="number" step="0.01" value={rawForm.minStock} onChange={e => setRawForm({...rawForm, minStock: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-lg transition-all dark:text-white text-center" />
              </div>
              <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/20 active:scale-95 transition-all">حفظ بيانات المخزون</button>
              <button type="button" onClick={() => setShowRawModal(false)} className="w-full py-3 text-slate-400 font-bold">إلغاء</button>
            </form>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProdModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] p-12 shadow-2xl my-10 animate-in slide-in-from-bottom-10 duration-500">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">{editingProd ? 'تعديل بيانات الطبق' : 'إضافة طبق جديد للمنيو'}</h3>
              <button onClick={() => setShowProdModal(false)} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors dark:text-white"><X/></button>
            </div>
            
            <form onSubmit={handleSaveProd} className="space-y-8">
              <div className="flex flex-col items-center">
                <div 
                  onClick={() => prodImageInputRef.current?.click()}
                  className="w-40 h-40 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-2xl flex items-center justify-center cursor-pointer overflow-hidden group relative transition-all hover:rotate-2 hover:scale-105"
                >
                  {prodForm.image ? (
                    <img src={prodForm.image} className="w-full h-full object-cover" alt="Prod Preview" />
                  ) : (
                    <div className="text-slate-300 group-hover:text-blue-500 transition-colors flex flex-col items-center gap-2">
                      <Camera size={48} />
                      <span className="text-[10px] font-black uppercase">أضف صورة</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Upload className="text-white" size={32} />
                  </div>
                </div>
                <input type="file" ref={prodImageInputRef} onChange={(e) => handleFileChange(e, 'prod')} className="hidden" accept="image/*" />
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-[11px] font-black text-slate-400 uppercase mb-3 pr-2 text-right">اسم الطبق</label>
                  <input required type="text" value={prodForm.name} onChange={e => setProdForm({...prodForm, name: e.target.value})} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-[1.8rem] font-black text-lg outline-none transition-all dark:text-white text-right" placeholder="مثلاً: كباب دجاج" />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-[11px] font-black text-slate-400 uppercase mb-3 pr-2 text-right">السعر البيعي ({settings.currency})</label>
                  <input required type="number" value={prodForm.price} onChange={e => setProdForm({...prodForm, price: e.target.value})} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-[1.8rem] font-black text-lg outline-none transition-all dark:text-white text-center" placeholder="0.00" />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-black text-slate-400 uppercase mb-3 pr-2 text-right">القسم التابع له</label>
                  <select required value={prodForm.categoryId} onChange={e => setProdForm({...prodForm, categoryId: e.target.value})} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-[1.8rem] font-black text-lg outline-none transition-all dark:text-white appearance-none text-right">
                    <option value="">اختر القسم المناسب...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              
              {/* Recipe Section */}
              <div className="p-8 bg-blue-50/50 dark:bg-blue-900/10 rounded-[2.5rem] border-2 border-blue-100 dark:border-blue-800">
                <div className="flex items-center gap-3 mb-6 flex-row-reverse">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                    <Database size={20}/>
                  </div>
                  <div className="text-right">
                    <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">وصفة المكونات للمخزن</h4>
                    <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">سيتم خصم هذه الكميات تلقائياً عند كل عملية بيع</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                  {ingredients.map(ing => {
                    const req = prodForm.recipe.find(r => r.id === ing.id);
                    return (
                      <div key={ing.id} className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                        <span className="text-xs font-black text-slate-700 dark:text-slate-300">{ing.name}</span>
                        <div className="flex items-center gap-2">
                          <input 
                            type="number" step="0.001" placeholder="الكمية" 
                            value={req?.quantity || ''}
                            onChange={(e) => {
                              const qty = parseFloat(e.target.value);
                              const newRecipe = prodForm.recipe.filter(r => r.id !== ing.id);
                              if (!isNaN(qty) && qty > 0) newRecipe.push({ id: ing.id, quantity: qty });
                              setProdForm({...prodForm, recipe: newRecipe});
                            }}
                            className="w-24 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-center text-xs font-black outline-none focus:ring-2 focus:ring-blue-400 border border-slate-100 dark:border-slate-700 dark:text-white"
                          />
                          <span className="text-[10px] font-black text-slate-400 min-w-[30px]">{ing.unit}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setShowProdModal(false)} className="flex-1 py-6 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-3xl font-black transition-colors hover:bg-slate-200 dark:hover:bg-slate-700">إلغاء</button>
                <button type="submit" className="flex-[2] py-6 bg-blue-600 text-white rounded-3xl font-black shadow-2xl shadow-blue-600/30 active:scale-95 transition-all">حفظ المنتج والمنيو</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
