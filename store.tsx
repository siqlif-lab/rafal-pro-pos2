
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Product, Category, Table, TableSection, Order, Customer, Employee, CartItem, OrderType, User, UserRole, Ingredient, RestaurantSettings, Expense, AuditLog, ParkedOrder, TableReservation } from './types';
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_CUSTOMERS } from './constants';

interface AppUser extends User {
  pin: string;
}

interface AppContextType {
  activeView: string;
  setActiveView: (view: string) => void;
  user: User | null;
  login: (username: string, pin: string) => boolean;
  logout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeTableId: string | null;
  setActiveTableId: (id: string | null) => void;
  products: Product[];
  categories: Category[];
  ingredients: Ingredient[];
  expenses: Expense[];
  auditLogs: AuditLog[];
  parkedOrders: ParkedOrder[];
  parkCurrentCart: (label: string, orderType: OrderType) => void;
  restoreParkedOrder: (id: string) => void;
  deleteParkedOrder: (id: string) => void;
  addAuditLog: (action: string, details: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  addIngredient: (name: string, unit: string, initialStock: number, minStock: number) => void;
  updateIngredient: (id: string, updates: Partial<Ingredient>) => void;
  addCategory: (name: string, image?: string) => void;
  updateCategory: (id: string, name: string, image?: string) => void;
  deleteCategory: (id: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  tables: Table[];
  tableSections: TableSection[];
  addTable: (number: number, capacity: number, sectionId: string) => void;
  updateTable: (id: string, updates: Partial<Table>) => void;
  deleteTable: (id: string) => void;
  addTableSection: (name: string) => void;
  deleteTableSection: (id: string) => void;
  setTableSections: (sections: TableSection[]) => void;
  reserveTable: (tableId: string, reservation: TableReservation) => void;
  cancelReservation: (tableId: string) => void;
  orders: Order[];
  updateOrder: (id: string, updates: Partial<Order>) => void;
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'loyaltyPoints'>) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  cart: CartItem[];
  tableCarts: Record<string, CartItem[]>;
  walkInCart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  createOrder: (type: OrderType, tableId?: string, customerDetails?: { name: string; phone: string; address: string }, discount?: number) => Order | undefined;
  completeDirectOrder: (bill: any) => Order | undefined;
  updateTableStatus: (tableId: string, status: Table['status']) => void;
  settings: RestaurantSettings;
  updateSettings: (updates: Partial<RestaurantSettings>) => void;
  usersList: AppUser[];
  updateUserPin: (role: UserRole, newPin: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('rafal_auth');
    return saved ? JSON.parse(saved) : null;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('rafal_theme');
    return (saved as 'light' | 'dark') || 'light';
  });
  
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('rafal_audit');
    return saved ? JSON.parse(saved) : [];
  });

  const [parkedOrders, setParkedOrders] = useState<ParkedOrder[]>(() => {
    const saved = localStorage.getItem('rafal_parked');
    return saved ? JSON.parse(saved) : [];
  });

  const [tableCarts, setTableCarts] = useState<Record<string, CartItem[]>>(() => {
    const saved = localStorage.getItem('rafal_table_carts');
    return saved ? JSON.parse(saved) : {};
  });

  const [walkInCart, setWalkInCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('rafal_walkin_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeView, setActiveView] = useState('dashboard');
  const [activeTableId, setActiveTableId] = useState<string | null>(null);

  const cart = useMemo(() => {
    if (activeTableId) return tableCarts[activeTableId] || [];
    return walkInCart;
  }, [activeTableId, tableCarts, walkInCart]);

  const updateActiveCart = (newCart: CartItem[]) => {
    if (activeTableId) setTableCarts(prev => ({ ...prev, [activeTableId]: newCart }));
    else setWalkInCart(newCart);
  };

  const addAuditLog = useCallback((action: string, details: string) => {
    if (!user) return;
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      action,
      details,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs(prev => [newLog, ...prev].slice(0, 500));
  }, [user]);

  const [usersList, setUsersList] = useState<AppUser[]>(() => {
    const saved = localStorage.getItem('rafal_users');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'المدير العام', username: 'admin', pin: '1234', role: 'admin' },
      { id: '2', name: 'كاشير المساء', username: 'cashier', pin: '0000', role: 'cashier' },
      { id: '3', name: 'ويتر الصالة', username: 'waiter', pin: '1111', role: 'waiter' },
    ];
  });

  const [settings, setSettings] = useState<RestaurantSettings>(() => {
    const saved = localStorage.getItem('rafal_settings');
    return saved ? JSON.parse(saved) : {
      name: 'مطعم رفل برو',
      phone: '+964 770 000 0000',
      address: 'بغداد، الكرادة، شارع 62',
      logo: '',
      taxRate: 0.15,
      serviceCharge: 0.05,
      currency: 'د.ع',
      autoPrint: false
    };
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('rafal_categories');
    return saved ? JSON.parse(saved) : MOCK_CATEGORIES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('rafal_products');
    return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('rafal_ingredients');
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('rafal_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  // تصفير أقسام الطاولات
  const [tableSections, setTableSections] = useState<TableSection[]>(() => {
    const saved = localStorage.getItem('rafal_table_sections');
    return saved ? JSON.parse(saved) : [];
  });

  // تصفير الطاولات
  const [tables, setTables] = useState<Table[]>(() => {
    const saved = localStorage.getItem('rafal_tables');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('rafal_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('rafal_customers');
    return saved ? JSON.parse(saved) : MOCK_CUSTOMERS;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('rafal_employees');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem('rafal_audit', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('rafal_parked', JSON.stringify(parkedOrders)); }, [parkedOrders]);
  useEffect(() => { localStorage.setItem('rafal_table_carts', JSON.stringify(tableCarts)); }, [tableCarts]);
  useEffect(() => { localStorage.setItem('rafal_walkin_cart', JSON.stringify(walkInCart)); }, [walkInCart]);
  useEffect(() => { localStorage.setItem('rafal_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('rafal_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('rafal_tables', JSON.stringify(tables)); }, [tables]);
  useEffect(() => { localStorage.setItem('rafal_ingredients', JSON.stringify(ingredients)); }, [ingredients]);
  useEffect(() => { localStorage.setItem('rafal_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('rafal_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('rafal_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('rafal_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('rafal_theme', theme); }, [theme]);
  useEffect(() => { localStorage.setItem('rafal_table_sections', JSON.stringify(tableSections)); }, [tableSections]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const addEmployee = (emp: Omit<Employee, 'id'>) => setEmployees(prev => [...prev, { ...emp, id: `emp-${Date.now()}` }]);
  const updateEmployee = (id: string, updates: Partial<Employee>) => setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  const deleteEmployee = (id: string) => { if (window.confirm('حذف الموظف؟')) setEmployees(prev => prev.filter(e => e.id !== id)); };

  const addCustomer = (customer: Omit<Customer, 'id' | 'loyaltyPoints'>) => setCustomers(prev => [...prev, { ...customer, id: `c-${Date.now()}`, loyaltyPoints: 0 }]);
  const updateCustomer = (id: string, updates: Partial<Customer>) => setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  const deleteCustomer = (id: string) => { if (window.confirm('حذف العميل؟')) setCustomers(prev => prev.filter(c => c.id !== id)); };

  const parkCurrentCart = (label: string, orderType: OrderType) => {
    if (cart.length === 0) return;
    const newParked: ParkedOrder = { id: `park-${Date.now()}`, items: [...cart], orderType, tableId: activeTableId || undefined, createdAt: new Date().toISOString(), label: label || `طلب معلق` };
    setParkedOrders(prev => [...prev, newParked]);
    clearCart();
  };

  const restoreParkedOrder = (id: string) => {
    const found = parkedOrders.find(p => p.id === id);
    if (found) { updateActiveCart(found.items); setActiveTableId(found.tableId || null); setParkedOrders(prev => prev.filter(p => p.id !== id)); }
  };

  const deleteParkedOrder = (id: string) => setParkedOrders(prev => prev.filter(p => p.id !== id));

  const login = (username: string, pin: string) => {
    const foundUser = usersList.find(u => u.username === username && u.pin === pin);
    if (foundUser) { const { pin: _, ...userNoPin } = foundUser; setUser(userNoPin); localStorage.setItem('rafal_auth', JSON.stringify(userNoPin)); if (foundUser.role === 'admin') setActiveView('dashboard'); else if (foundUser.role === 'cashier') setActiveView('pos'); else setActiveView('tables'); return true; }
    return false;
  };

  const logout = () => { setUser(null); localStorage.removeItem('rafal_auth'); };
  const updateUserPin = (role: UserRole, newPin: string) => setUsersList(prev => prev.map(u => u.role === role ? { ...u, pin: newPin } : u));
  const addExpense = (exp: Omit<Expense, 'id'>) => setExpenses(prev => [{ ...exp, id: `exp-${Date.now()}` }, ...prev]);
  const deleteExpense = (id: string) => { if (window.confirm('حذف المصروف؟')) setExpenses(prev => prev.filter(e => e.id !== id)); };
  const updateSettings = (updates: Partial<RestaurantSettings>) => setSettings(prev => ({ ...prev, ...updates }));
  const addIngredient = (name: string, unit: string, stock: number, minStock: number) => setIngredients(prev => [...prev, { id: `ing-${Date.now()}`, name, unit, stock, minStock }]);
  const updateIngredient = (id: string, updates: Partial<Ingredient>) => setIngredients(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
  const addCategory = (name: string, image?: string) => setCategories(prev => [...prev, { id: `cat-${Date.now()}`, name, image }]);
  const updateCategory = (id: string, name: string, image?: string) => setCategories(prev => prev.map(c => c.id === id ? { ...c, name, image } : c));
  const deleteCategory = (id: string) => { if (window.confirm('حذف القسم؟')) setCategories(prev => prev.filter(c => c.id !== id)); };
  const addProduct = (p: Omit<Product, 'id'>) => setProducts(prev => [...prev, { ...p, id: `prod-${Date.now()}` }]);
  const updateProduct = (id: string, updates: Partial<Product>) => setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  const deleteProduct = (id: string) => { if (window.confirm('حذف المنتج؟')) setProducts(prev => prev.filter(p => p.id !== id)); };

  const addTableSection = (name: string) => setTableSections(prev => [...prev, { id: `sec-${Date.now()}`, name }]);
  const deleteTableSection = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف القسم وكافة طاولاته؟')) {
      setTableSections(prev => prev.filter(s => s.id !== id));
      setTables(prev => prev.filter(t => t.sectionId !== id));
      addAuditLog('حذف قسم طاولات', 'تم إزالة قسم بالكامل');
    }
  };

  const addTable = (number: number, capacity: number, sectionId: string) => setTables(prev => [...prev, { id: `t-${Date.now()}`, number, capacity, status: 'available', sectionId }].sort((a,b) => a.number - b.number));
  const updateTable = (id: string, updates: Partial<Table>) => setTables(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  const deleteTable = (id: string) => { if (window.confirm('حذف الطاولة؟')) setTables(prev => prev.filter(t => t.id !== id)); };

  const reserveTable = (tableId: string, reservation: TableReservation) => setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'reserved', reservation } : t));
  const cancelReservation = (tableId: string) => setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'available', reservation: undefined } : t));

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    const newCart = existing ? cart.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...cart, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    updateActiveCart(newCart);
  };

  const removeFromCart = (productId: string) => updateActiveCart(cart.filter(item => item.productId !== productId));
  const updateCartQuantity = (productId: string, delta: number) => updateActiveCart(cart.map(item => item.productId === productId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  const clearCart = () => activeTableId ? setTableCarts(prev => ({ ...prev, [activeTableId]: [] })) : setWalkInCart([]);

  const createOrder = (type: OrderType, tableId?: string, customerDetails?: { name: string; phone: string; address: string }, discount: number = 0) => {
    if (cart.length === 0) return;
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const tax = discountedSubtotal * settings.taxRate;
    const serviceCharge = discountedSubtotal * settings.serviceCharge;
    const total = discountedSubtotal + tax + serviceCharge;
    const now = new Date();
    const orderNumber = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}${String(orders.length+1).padStart(4,'0')}`;

    const newOrder: Order = { id: `order-${Date.now()}`, orderNumber, type, tableId, tableNumber: tables.find(t=>t.id===tableId)?.number, items: [...cart], subtotal, tax, serviceCharge, discount, total, status: 'completed', createdAt: now.toISOString(), customerName: customerDetails?.name, customerPhone: customerDetails?.phone, customerAddress: customerDetails?.address };
    setOrders(prev => [newOrder, ...prev]);
    if (tableId) { updateTableStatus(tableId, 'available'); setTableCarts(prev => ({ ...prev, [tableId]: [] })); } else setWalkInCart([]);
    setActiveTableId(null);
    return newOrder;
  };

  const completeDirectOrder = (bill: any) => {
    const billItems = bill.items as CartItem[];
    const subtotal = bill.total;
    const tax = subtotal * settings.taxRate;
    const serviceCharge = subtotal * settings.serviceCharge;
    const total = subtotal + tax + serviceCharge;
    const now = new Date();
    const orderNumber = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}${String(orders.length+1).padStart(4,'0')}`;

    const newOrder: Order = { id: `order-${Date.now()}`, orderNumber, type: bill.type, tableId: bill.id !== 'walkin' ? bill.id : undefined, tableNumber: bill.table?.number, items: [...billItems], subtotal, tax, serviceCharge, discount: 0, total, status: 'completed', createdAt: now.toISOString() };
    setOrders(prev => [newOrder, ...prev]);
    if (bill.id !== 'walkin') { updateTableStatus(bill.id, 'available'); setTableCarts(prev => ({ ...prev, [bill.id]: [] })); } else setWalkInCart([]);
    return newOrder;
  };

  const updateOrder = (id: string, updates: Partial<Order>) => setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  const updateTableStatus = (tableId: string, status: Table['status']) => setTables(prev => prev.map(t => t.id === tableId ? { ...t, status } : t));

  return (
    <AppContext.Provider value={{
      activeView, setActiveView, activeTableId, setActiveTableId, user, login, logout, theme, toggleTheme,
      products, categories, ingredients, expenses, auditLogs, parkedOrders, parkCurrentCart, restoreParkedOrder, deleteParkedOrder, addAuditLog,
      addExpense, deleteExpense, addIngredient, updateIngredient, addCategory, updateCategory, deleteCategory, addProduct, updateProduct, deleteProduct,
      tables, tableSections, addTable, updateTable, deleteTable, addTableSection, deleteTableSection, setTableSections, reserveTable, cancelReservation,
      orders, updateOrder, customers, addCustomer, updateCustomer, deleteCustomer, employees, addEmployee, updateEmployee, deleteEmployee,
      cart, tableCarts, walkInCart, addToCart, removeFromCart, updateCartQuantity, clearCart, createOrder, completeDirectOrder, updateTableStatus,
      settings, updateSettings, usersList, updateUserPin
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp error');
  return context;
};
