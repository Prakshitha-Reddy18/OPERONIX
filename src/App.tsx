import React, { useEffect, useState } from 'react';
import { User, Customer, Product, Challan, StockLog, DashboardStats } from './types';
import { api, clearStoredToken } from './lib/api';
import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CustomersView } from './components/CustomersView';
import { ProductsView } from './components/ProductsView';
import { ChallansView } from './components/ChallansView';
import { StockLogsView } from './components/StockLogsView';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';

type ViewMode = 'landing' | 'login' | 'portal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [demoUsers, setDemoUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [viewMode, setViewMode] = useState<ViewMode>('landing');

  // Core Data States
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customersTotal, setCustomersTotal] = useState(0);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsTotal, setProductsTotal] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);

  const [challans, setChallans] = useState<Challan[]>([]);
  const [challansTotal, setChallansTotal] = useState(0);

  const [stockLogs, setStockLogs] = useState<StockLog[]>([]);
  const [stockLogsTotal, setStockLogsTotal] = useState(0);

  const [loading, setLoading] = useState(true);

  // Filters State
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerStatusFilter, setCustomerStatusFilter] = useState('All');
  const [customerTypeFilter, setCustomerTypeFilter] = useState('All');

  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [productLowStockFilter, setProductLowStockFilter] = useState(false);

  const [challanSearch, setChallanSearch] = useState('');
  const [challanStatusFilter, setChallanStatusFilter] = useState('All');

  const [stockLogSearch, setStockLogSearch] = useState('');
  const [stockLogTypeFilter, setStockLogTypeFilter] = useState('All');

  // Modals Open Triggers
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isChallanModalOpen, setIsChallanModalOpen] = useState(false);

  // 1. Initial Authentication Initialization
  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = async () => {
    try {
      const { users } = await api.getDemoUsers();
      setDemoUsers(users);

      try {
        const me = await api.getCurrentUser();
        setCurrentUser(me.user);
      } catch {
        clearStoredToken();
        setCurrentUser(null);
      }
    } catch (err) {
      console.error('Failed to initialize session:', err);
      clearStoredToken();
      setCurrentUser(null);
    } finally {
      // Always start flow at Landing Page: Landing Page -> Sign In Page -> Dashboard
      setViewMode('landing');
    }
  };

  // 2. Fetch All Portal Data
  const refreshAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, custRes, prodRes, chlRes, logRes] = await Promise.all([
        api.getDashboardStats(),
        api.getCustomers({
          q: customerSearch,
          status: customerStatusFilter,
          type: customerTypeFilter,
        }),
        api.getProducts({
          q: productSearch,
          category: productCategoryFilter,
          lowStock: productLowStockFilter,
        }),
        api.getChallans({
          q: challanSearch,
          status: challanStatusFilter,
        }),
        api.getStockLogs({
          q: stockLogSearch,
          movementType: stockLogTypeFilter,
        }),
      ]);

      setStats(statsRes);
      setCustomers(custRes.customers);
      setCustomersTotal(custRes.total);

      setProducts(prodRes.products);
      setProductsTotal(prodRes.total);
      setLowStockCount(prodRes.lowStockCount);

      setChallans(chlRes.challans);
      setChallansTotal(chlRes.total);

      setStockLogs(logRes.logs);
      setStockLogsTotal(logRes.total);
    } catch (err) {
      console.error('Data refresh error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      refreshAllData();
    }
  }, [
    currentUser,
    customerSearch,
    customerStatusFilter,
    customerTypeFilter,
    productSearch,
    productCategoryFilter,
    productLowStockFilter,
    challanSearch,
    challanStatusFilter,
    stockLogSearch,
    stockLogTypeFilter,
  ]);

  // Auth Handlers
  const handleLogin = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setCurrentUser(res.user);
    setViewMode('portal');
    refreshAllData();
  };

  const handleSwitchUser = async (u: User) => {
    try {
      const pwdMap: Record<string, string> = {
        'prakshithareddy@gmail.com': 'prakshithareddy1020',
        'rohit@gmail.com': 'rohit1020',
        'maneesha@gmail.com': 'maneesha1020',
        'arjun@gmail.com': 'arjun1020',
      };
      const pass = pwdMap[u.email.toLowerCase()] || '';
      const res = await api.login(u.email, pass);
      setCurrentUser(res.user);
      setViewMode('portal');
      refreshAllData();
    } catch (err: any) {
      alert('Failed to switch user role: ' + err.message);
    }
  };

  const handleLogout = () => {
    clearStoredToken();
    setCurrentUser(null);
    setViewMode('login');
  };

  // Customer Operations
  const handleCreateCustomer = async (data: Partial<Customer>) => {
    await api.createCustomer(data);
    refreshAllData();
  };

  const handleUpdateCustomer = async (id: string, data: Partial<Customer>) => {
    await api.updateCustomer(id, data);
    refreshAllData();
  };

  const handleAddFollowUp = async (id: string, note: string, followUpDate?: string) => {
    await api.addFollowUp(id, note, followUpDate);
    refreshAllData();
  };

  // Product Operations
  const handleCreateProduct = async (data: Partial<Product>) => {
    await api.createProduct(data);
    refreshAllData();
  };

  const handleUpdateProduct = async (id: string, data: Partial<Product>) => {
    await api.updateProduct(id, data);
    refreshAllData();
  };

  const handleAdjustStock = async (id: string, qty: number, type: 'IN' | 'OUT', reason: string) => {
    await api.adjustStock(id, qty, type, reason);
    refreshAllData();
  };

  // Challan Operations
  const handleCreateChallan = async (data: {
    customerId: string;
    items: { productId: string; quantity: number }[];
    status?: 'Draft' | 'Confirmed';
    notes?: string;
  }) => {
    await api.createChallan(data);
    refreshAllData();
  };

  const handleUpdateChallanStatus = async (id: string, status: 'Confirmed' | 'Cancelled') => {
    await api.updateChallanStatus(id, status);
    refreshAllData();
  };

  const handleOpenLowStockFilter = () => {
    setViewMode('portal');
    setActiveTab('products');
    setProductLowStockFilter(true);
  };

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onEnterPortal={() => setViewMode('login')}
      />
    );
  }

  if (!currentUser || viewMode === 'login') {
    return (
      <LoginPage
        demoUsers={demoUsers}
        onLogin={handleLogin}
        onBackToLanding={() => setViewMode('landing')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] relative overflow-x-hidden flex flex-col font-sans text-[#0F172A] antialiased selection:bg-[#0F5132] selection:text-white">
      {/* Background Soft Subtle Warm Radial Accents */}
      <div className="fixed -top-24 left-1/4 w-[650px] h-[650px] bg-[#E6F4EA]/80 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed -bottom-24 right-1/4 w-[650px] h-[650px] bg-[#E2E8F0]/80 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Navbar */}
      <Navbar
        currentUser={currentUser}
        demoUsers={demoUsers}
        onSwitchUser={handleSwitchUser}
        onLogout={handleLogout}
        lowStockCount={lowStockCount}
        onOpenLowStockFilter={handleOpenLowStockFilter}
        onOpenLanding={() => setViewMode('landing')}
      />

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} lowStockCount={lowStockCount} />

        {/* Main Content Workspace Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              loading={loading}
              currentUser={currentUser}
              onNavigateTab={(t) => setActiveTab(t)}
              onOpenNewChallanModal={() => {
                setActiveTab('challans');
                setIsChallanModalOpen(true);
              }}
              onOpenNewCustomerModal={() => {
                setActiveTab('customers');
                setIsCustomerModalOpen(true);
              }}
              onOpenNewProductModal={() => {
                setActiveTab('products');
                setIsProductModalOpen(true);
              }}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              total={customersTotal}
              loading={loading}
              currentUser={currentUser}
              onRefresh={refreshAllData}
              onSearchChange={setCustomerSearch}
              onStatusFilterChange={setCustomerStatusFilter}
              onTypeFilterChange={setCustomerTypeFilter}
              onCreateCustomer={handleCreateCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onAddFollowUp={handleAddFollowUp}
              isCreateModalOpen={isCustomerModalOpen}
              setIsCreateModalOpen={setIsCustomerModalOpen}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              products={products}
              total={productsTotal}
              lowStockCount={lowStockCount}
              loading={loading}
              currentUser={currentUser}
              onRefresh={refreshAllData}
              onSearchChange={setProductSearch}
              onCategoryFilterChange={setProductCategoryFilter}
              onLowStockToggle={setProductLowStockFilter}
              onCreateProduct={handleCreateProduct}
              onUpdateProduct={handleUpdateProduct}
              onAdjustStock={handleAdjustStock}
              isCreateModalOpen={isProductModalOpen}
              setIsCreateModalOpen={setIsProductModalOpen}
              initialLowStockFilter={productLowStockFilter}
            />
          )}

          {activeTab === 'challans' && (
            <ChallansView
              challans={challans}
              total={challansTotal}
              customers={customers}
              products={products}
              loading={loading}
              currentUser={currentUser}
              onRefresh={refreshAllData}
              onSearchChange={setChallanSearch}
              onStatusFilterChange={setChallanStatusFilter}
              onCreateChallan={handleCreateChallan}
              onUpdateChallanStatus={handleUpdateChallanStatus}
              isCreateModalOpen={isChallanModalOpen}
              setIsCreateModalOpen={setIsChallanModalOpen}
            />
          )}

          {activeTab === 'stock-logs' && (
            <StockLogsView
              logs={stockLogs}
              total={stockLogsTotal}
              loading={loading}
              onRefresh={refreshAllData}
              onSearchChange={setStockLogSearch}
              onMovementTypeFilterChange={setStockLogTypeFilter}
            />
          )}
        </main>
      </div>
    </div>
  );
}
