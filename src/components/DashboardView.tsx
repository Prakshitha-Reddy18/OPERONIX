import React from 'react';
import { DashboardStats, User } from '../types';
import {
  Users,
  Package,
  TrendingUp,
  FileClock,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Building2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface DashboardViewProps {
  stats: DashboardStats | null;
  loading: boolean;
  currentUser: User | null;
  onNavigateTab: (tab: 'customers' | 'products' | 'challans' | 'stock-logs') => void;
  onOpenNewChallanModal: () => void;
  onOpenNewCustomerModal: () => void;
  onOpenNewProductModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  loading,
  currentUser,
  onNavigateTab,
  onOpenNewChallanModal,
  onOpenNewCustomerModal,
  onOpenNewProductModal,
}) => {
  if (loading || !stats) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-400">Loading Operonix operational metrics...</p>
        </div>
      </div>
    );
  }

  const kpis = [
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
      subtext: 'From confirmed sales dispatches',
      icon: <TrendingUp className="w-5 h-5 text-emerald-800" />,
      accent: 'text-emerald-900',
    },
    {
      title: 'Customer Operations',
      value: stats.totalCustomers,
      subtext: `${stats.activeLeads} active leads`,
      icon: <Users className="w-5 h-5 text-emerald-800" />,
      action: () => onNavigateTab('customers'),
      accent: 'text-slate-900',
    },
    {
      title: 'Inventory SKUs',
      value: stats.totalProducts,
      subtext: stats.lowStockCount > 0 ? `${stats.lowStockCount} items low stock` : 'Stock healthy',
      icon: <Package className="w-5 h-5 text-emerald-800" />,
      action: () => onNavigateTab('products'),
      accent: stats.lowStockCount > 0 ? 'text-amber-800' : 'text-slate-900',
    },
    {
      title: 'Draft Sales Challans',
      value: stats.draftChallans,
      subtext: `${stats.confirmedChallans} confirmed dispatches`,
      icon: <FileClock className="w-5 h-5 text-amber-800" />,
      action: () => onNavigateTab('challans'),
      accent: 'text-amber-800',
    },
  ];

  return (
    <div className="space-y-6 text-slate-900">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-white/95 backdrop-blur-md border border-slate-300 rounded-2xl shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-extrabold text-[#0F172A]">Welcome back, {currentUser?.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB] text-[10px] font-extrabold uppercase tracking-wide">
              {currentUser?.role} Session
            </span>
          </div>
          <p className="text-xs text-[#334155] font-medium">
            Real-time Operonix overview: Customer Operations, stock guard levels, and sales dispatches.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(currentUser?.role === 'Sales' || currentUser?.role === 'Admin') && (
            <button
              onClick={onOpenNewChallanModal}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#0F5132] to-[#146C43] hover:from-[#0B3D26] hover:to-[#0F5132] text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Sales Challan</span>
            </button>
          )}

          {(currentUser?.role === 'Sales' || currentUser?.role === 'Admin') && (
            <button
              onClick={onOpenNewCustomerModal}
              className="flex items-center space-x-2 px-3.5 py-2 border border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold text-[#0F172A] transition-all cursor-pointer shadow-xs"
            >
              <Building2 className="w-4 h-4 text-[#0F5132]" />
              <span>Add Customer</span>
            </button>
          )}

          {(currentUser?.role === 'Warehouse' || currentUser?.role === 'Admin') && (
            <button
              onClick={onOpenNewProductModal}
              className="flex items-center space-x-2 px-3.5 py-2 border border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold text-[#0F172A] transition-all cursor-pointer shadow-xs"
            >
              <Package className="w-4 h-4 text-[#0F5132]" />
              <span>Add Product SKU</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            onClick={kpi.action}
            className={`p-5 bg-white/95 backdrop-blur-md border border-slate-300 rounded-2xl shadow-sm transition-all ${
              kpi.action ? 'hover:border-[#0F5132] hover:shadow-md cursor-pointer hover:-translate-y-0.5' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">{kpi.title}</span>
              <div className="p-2 rounded-xl bg-slate-100 border border-slate-300">{kpi.icon}</div>
            </div>
            <div className={`mt-3 text-2xl font-black tracking-tight ${kpi.accent}`}>{kpi.value}</div>
            <p className="mt-1 text-xs text-[#0F172A] font-bold">{kpi.subtext}</p>
          </div>
        ))}
      </div>

      {/* Low Stock Alert Header if any */}
      {stats.lowStockCount > 0 && (
        <div className="p-4 rounded-2xl bg-[#FFF3CD] border-2 border-[#FFE69C] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#000000] text-white border border-[#FFE69C] shadow-xs">
              <ShieldAlert className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-black text-[#000000] text-lg tracking-tight">
                Low Stock Threshold Warning ({stats.lowStockCount} items below alert level)
              </h3>
              <p className="text-xs font-black text-[#000000] mt-0.5">
                Stock guard threshold reached. Re-order items to prevent sales dispatch blockages.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('products')}
            className="font-black text-white bg-[#000000] hover:bg-slate-900 px-4 py-2 rounded-lg text-xs transition-all cursor-pointer shadow-md tracking-wide whitespace-nowrap border border-slate-800"
          >
            View Low Stock Items
          </button>
        </div>
      )}

      {/* Recent Activity Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Dispatched Sales Challans */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-300 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-extrabold text-[#0F172A] text-sm">Recent Sales Challans</h3>
              <p className="text-xs text-[#334155] font-medium">Latest dispatches & billing status</p>
            </div>
            <button
              onClick={() => onNavigateTab('challans')}
              className="text-xs font-bold text-[#0F5132] hover:underline transition-colors"
            >
              View All
            </button>
          </div>

          <div className="space-y-2.5">
            {stats.recentChallans.map((ch) => (
              <div
                key={ch.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 hover:bg-slate-100/80 transition-colors flex items-center justify-between"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-[#0F172A]">{ch.challanNumber}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        ch.status === 'Confirmed'
                          ? 'bg-[#D1E7DD] text-[#0F5132] border-[#A3CFBB]'
                          : ch.status === 'Draft'
                          ? 'bg-[#FFF3CD] text-[#664D03] border-[#FFE69C]'
                          : 'bg-[#F8D7DA] text-[#842029] border-[#F5C2C7]'
                      }`}
                    >
                      {ch.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#0F172A] font-bold">{ch.customerSnapshot.businessName}</p>
                  <p className="text-[10px] text-[#334155] font-medium">
                    {ch.totalQuantity} items | {new Date(ch.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs font-extrabold text-[#0F5132]">₹{ch.totalAmount.toLocaleString('en-IN')}</div>
                  <span className="text-[10px] text-[#334155] font-medium">By {ch.createdByName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stock Movement Audit Log Stream */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-300 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-extrabold text-[#0F172A] text-sm">Live Stock Audit Stream</h3>
              <p className="text-xs text-[#334155] font-medium">Real-time inventory IN/OUT adjustments</p>
            </div>
            <button
              onClick={() => onNavigateTab('stock-logs')}
              className="text-xs font-bold text-[#0F5132] hover:underline transition-colors"
            >
              View Audit Logs
            </button>
          </div>

          <div className="space-y-2.5">
            {stats.recentStockMovements.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 hover:bg-slate-100/80 transition-colors flex items-center justify-between"
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`p-1.5 rounded-lg mt-0.5 ${
                      log.movementType === 'IN' ? 'bg-[#D1E7DD] text-[#0F5132]' : 'bg-[#F8D7DA] text-[#842029]'
                    }`}
                  >
                    {log.movementType === 'IN' ? (
                      <ArrowDownRight className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0F172A]">
                      {log.productName} <span className="text-[#334155] font-mono">({log.sku})</span>
                    </div>
                    <p className="text-[11px] text-[#334155] font-medium line-clamp-1">{log.reason}</p>
                    <p className="text-[10px] text-[#334155] font-medium mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} by{' '}
                      {log.createdByName}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                      log.movementType === 'IN'
                        ? 'bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB]'
                        : 'bg-[#F8D7DA] text-[#842029] border border-[#F5C2C7]'
                    }`}
                  >
                    {log.movementType === 'IN' ? '+' : '-'}
                    {log.quantityChanged} units
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
