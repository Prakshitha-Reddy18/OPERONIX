export type UserRole = 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}

export type CustomerType = 'Retail' | 'Wholesale' | 'Distributor';
export type CustomerStatus = 'Lead' | 'Active' | 'Inactive';

export interface FollowUpNote {
  id: string;
  note: string;
  followUpDate?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber?: string;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate?: string;
  notes: string;
  followUps: FollowUpNote[];
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  location: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type ChallanStatus = 'Draft' | 'Confirmed' | 'Cancelled';

export interface CustomerSnapshot {
  id: string;
  name: string;
  businessName: string;
  mobile: string;
  email: string;
  address: string;
  gstNumber?: string;
}

export interface ChallanItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  customerSnapshot: CustomerSnapshot;
  items: ChallanItem[];
  totalQuantity: number;
  totalAmount: number;
  status: ChallanStatus;
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
}

export type MovementType = 'IN' | 'OUT';

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdBy: string;
  createdByName: string;
  timestamp: string;
}

export interface DashboardStats {
  totalCustomers: number;
  activeLeads: number;
  totalProducts: number;
  lowStockCount: number;
  draftChallans: number;
  confirmedChallans: number;
  totalRevenue: number;
  recentStockMovements: StockLog[];
  recentChallans: Challan[];
}
