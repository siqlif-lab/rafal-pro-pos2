
import React from 'react';
import { 
  LayoutDashboard, 
  Utensils, 
  Table as TableIcon, 
  Package, 
  Calculator, 
  Users, 
  UserSquare2, 
  Settings,
  PlusSquare,
  Search,
  ShoppingCart,
  Printer,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  CreditCard,
  UserPlus,
  ReceiptText,
  Archive
} from 'lucide-react';

export const COLORS = {
  primary: '#1e3a8a',
  secondary: '#3b82f6',
  accent: '#f59e0b',
  success: '#10b981',
  danger: '#ef4444',
  warning: '#facc15',
  dark: '#0f172a',
  light: '#f8fafc',
};

export const MENU_ITEMS = [
  { id: 'dashboard', label: 'الرئيسية', icon: <LayoutDashboard size={24} /> },
  { id: 'pos', label: 'نقطة البيع', icon: <PlusSquare size={24} /> },
  { id: 'invoices', label: 'الفواتير النشطة', icon: <ReceiptText size={24} /> },
  { id: 'archive', label: 'أرشيف الفواتير', icon: <Archive size={24} /> },
  { id: 'tables', label: 'الطاولات', icon: <TableIcon size={24} /> },
  { id: 'inventory', label: 'المخزون', icon: <Package size={24} /> },
  { id: 'accounting', label: 'المحاسبة', icon: <Calculator size={24} /> },
  { id: 'customers', label: 'العملاء', icon: <Users size={24} /> },
  { id: 'hr', label: 'الموظفين', icon: <UserSquare2 size={24} /> },
  { id: 'settings', label: 'الإعدادات', icon: <Settings size={24} /> },
];

export const MOCK_CATEGORIES = [
  { id: 'cat-1', name: 'المقبلات' },
  { id: 'cat-2', name: 'المشويات' },
  { id: 'cat-3', name: 'البيتزا' },
  { id: 'cat-4', name: 'البرجر' },
  { id: 'cat-5', name: 'الحلويات' },
  { id: 'cat-6', name: 'المشروبات' },
];

export const MOCK_PRODUCTS = [
  { id: 'p-1', name: 'شاورما دجاج', categoryId: 'cat-4', price: 15, available: true, image: 'https://picsum.photos/seed/food1/200/200' },
  { id: 'p-2', name: 'كباب لحم', categoryId: 'cat-2', price: 45, available: true, image: 'https://picsum.photos/seed/food2/200/200' },
  { id: 'p-3', name: 'بيتزا مارجريتا', categoryId: 'cat-3', price: 35, available: true, image: 'https://picsum.photos/seed/food3/200/200' },
  { id: 'p-4', name: 'حمص بيروتي', categoryId: 'cat-1', price: 12, available: true, image: 'https://picsum.photos/seed/food4/200/200' },
  { id: 'p-5', name: 'عصير برتقال', categoryId: 'cat-6', price: 10, available: true, image: 'https://picsum.photos/seed/food5/200/200' },
  { id: 'p-6', name: 'كنافة نابلسية', categoryId: 'cat-5', price: 20, available: true, image: 'https://picsum.photos/seed/food6/200/200' },
];

export const MOCK_CUSTOMERS = [
  { id: 'c-1', name: 'أحمد جاسم', phone: '07701122334', address: 'بغداد، المنصور', isVip: true, loyaltyPoints: 2500 },
  { id: 'c-2', name: 'مريم علي', phone: '07804455667', address: 'أربيل، شارع 60', isVip: false, loyaltyPoints: 850 },
  { id: 'c-3', name: 'ياسر محمود', phone: '07508899001', address: 'البصرة، العشار', isVip: false, loyaltyPoints: 120 },
];
