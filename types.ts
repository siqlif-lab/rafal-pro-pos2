
export type OrderStatus = 'pending' | 'preparing' | 'completed' | 'cancelled';
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning';
export type OrderType = 'dine-in' | 'takeaway' | 'delivery';
export type UserRole = 'admin' | 'cashier' | 'waiter';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface ParkedOrder {
  id: string;
  items: CartItem[];
  orderType: OrderType;
  tableId?: string;
  createdAt: string;
  label: string;
}

export interface RestaurantSettings {
  name: string;
  phone: string;
  address: string;
  logo: string;
  taxRate: number;
  serviceCharge: number;
  currency: string;
  autoPrint?: boolean;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  image?: string;
  available: boolean;
  ingredients: Array<{
    id: string;
    quantity: number;
  }>;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  image?: string;
}

export interface TableSection {
  id: string;
  name: string;
}

export interface TableReservation {
  customerName: string;
  customerPhone: string;
  time: string;
  guests: number;
  notes?: string;
}

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: TableStatus;
  sectionId: string;
  currentOrderId?: string;
  reservation?: TableReservation;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  dailyNumber?: number;
  type: OrderType;
  tableId?: string;
  tableNumber?: number;
  items: CartItem[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
}

export interface Expense {
  id: string;
  category: 'rent' | 'salary' | 'utilities' | 'supplies' | 'other';
  description: string;
  amount: number;
  date: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  isVip: boolean;
  loyaltyPoints: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  baseSalary: number;
  hireDate: string;
  discountType?: 'fixed' | 'percent';
  discountValue?: number;
}
