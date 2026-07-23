import {
  User,
  Customer,
  Product,
  Challan,
  StockLog,
  DashboardStats,
  UserRole,
} from '../types';

const TOKEN_KEY = 'mini_erp_jwt_token';

export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearStoredToken = (): void => localStorage.removeItem(TOKEN_KEY);

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}: Request failed`);
  }

  return data as T;
}

export const api = {
  // Auth
  login: async (email: string, password?: string) => {
    const res = await request<{ token: string; user: User; message: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) {
      setStoredToken(res.token);
    }
    return res;
  },

  getCurrentUser: async () => {
    return request<{ user: User }>('/api/auth/me');
  },

  getDemoUsers: async () => {
    return request<{ users: User[] }>('/api/auth/demo-users');
  },

  // Customers
  getCustomers: async (params?: { q?: string; status?: string; type?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.status) query.set('status', params.status);
    if (params?.type) query.set('type', params.type);
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    return request<{
      customers: Customer[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/api/customers?${query.toString()}`);
  },

  getCustomerById: async (id: string) => {
    return request<{ customer: Customer }>(`/api/customers/${id}`);
  },

  createCustomer: async (customerData: Partial<Customer>) => {
    return request<{ customer: Customer; message: string }>('/api/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  },

  updateCustomer: async (id: string, customerData: Partial<Customer>) => {
    return request<{ customer: Customer; message: string }>(`/api/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
  },

  addFollowUp: async (id: string, note: string, followUpDate?: string) => {
    return request<{ customer: Customer; followUp: any; message: string }>(
      `/api/customers/${id}/followups`,
      {
        method: 'POST',
        body: JSON.stringify({ note, followUpDate }),
      }
    );
  },

  // Products & Inventory
  getProducts: async (params?: { q?: string; category?: string; lowStock?: boolean; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.category) query.set('category', params.category);
    if (params?.lowStock !== undefined) query.set('lowStock', String(params.lowStock));
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    return request<{
      products: Product[];
      total: number;
      lowStockCount: number;
      page: number;
      totalPages: number;
    }>(`/api/products?${query.toString()}`);
  },

  getProductById: async (id: string) => {
    return request<{ product: Product }>(`/api/products/${id}`);
  },

  createProduct: async (productData: Partial<Product>) => {
    return request<{ product: Product; message: string }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  updateProduct: async (id: string, productData: Partial<Product>) => {
    return request<{ product: Product; message: string }>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  adjustStock: async (id: string, quantityChanged: number, movementType: 'IN' | 'OUT', reason: string) => {
    return request<{ product: Product; log: StockLog; message: string }>(`/api/products/${id}/stock`, {
      method: 'POST',
      body: JSON.stringify({ quantityChanged, movementType, reason }),
    });
  },

  // Sales Challans
  getChallans: async (params?: { q?: string; status?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.status) query.set('status', params.status);
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    return request<{
      challans: Challan[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/api/challans?${query.toString()}`);
  },

  getChallanById: async (id: string) => {
    return request<{ challan: Challan }>(`/api/challans/${id}`);
  },

  createChallan: async (challanData: {
    customerId: string;
    items: { productId: string; quantity: number }[];
    status?: 'Draft' | 'Confirmed';
    notes?: string;
  }) => {
    return request<{ challan: Challan; message: string }>('/api/challans', {
      method: 'POST',
      body: JSON.stringify(challanData),
    });
  },

  updateChallanStatus: async (id: string, status: 'Confirmed' | 'Cancelled') => {
    return request<{ challan: Challan; message: string }>(`/api/challans/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Stock Logs
  getStockLogs: async (params?: { q?: string; movementType?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.movementType) query.set('movementType', params.movementType);
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    return request<{
      logs: StockLog[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/api/stock-logs?${query.toString()}`);
  },

  // Dashboard Stats
  getDashboardStats: async () => {
    return request<DashboardStats>('/api/dashboard/stats');
  },

  // Postman Export
  getPostmanCollection: async () => {
    return request<any>('/api/docs/postman-collection');
  },
};
