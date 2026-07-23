import React from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  History,
} from 'lucide-react';

export type TabType = 'dashboard' | 'customers' | 'products' | 'challans' | 'stock-logs';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  lowStockCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, lowStockCount }) => {
  const menuItems: { id: TabType; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'customers',
      label: 'Customer Operations',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'products',
      label: 'Product & Stock',
      icon: <Package className="w-4 h-4" />,
      badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined,
    },
    {
      id: 'challans',
      label: 'Sales Challans',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'stock-logs',
      label: 'Stock Audit Log',
      icon: <History className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-white/95 backdrop-blur-md border-r border-slate-300 flex-shrink-0 md:min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between text-[#000000] shadow-sm">
      <div className="space-y-6">
        <div>
          <p className="px-1 text-xs font-black text-[#000000] uppercase tracking-wider mb-3.5 border-b border-slate-300 pb-1.5 flex items-center justify-between">
            <span>Core ERP Navigation</span>
            <span className="w-2 h-2 rounded-full bg-[#0F5132]" />
          </p>
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0F5132] to-[#146C43] text-white shadow-md font-black'
                      : 'text-[#000000] hover:text-[#000000] hover:bg-slate-200/90 font-black bg-slate-100/80 border border-slate-300/80'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={isActive ? 'text-white' : 'text-[#000000]'}>{item.icon}</span>
                    <span className={isActive ? 'text-white font-black' : 'text-[#000000] font-black'}>{item.label}</span>
                  </div>

                  {item.badge ? (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FFF3CD] text-[#000000] border-2 border-[#FFE69C] shadow-2xs">
                      {item.badge}
                    </span>
                  ) : isActive ? (
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Operational Guard Specs Note */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-xs space-y-1.5 shadow-xs text-[#0F172A]">
          <div className="flex items-center justify-between text-[#0F172A] font-bold">
            <span className="text-[11px] text-[#0F5132] font-extrabold">Operonix Engine</span>
            <span className="w-2 h-2 rounded-full bg-[#0F5132] animate-pulse" />
          </div>
          <p className="text-[#334155] text-[11px] font-medium leading-relaxed">
            Role-based REST authorization, non-negative stock guard, automated dispatch deduction & audit streams.
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-300 text-center text-[10px] text-[#334155] font-mono font-bold">
        OPERONIX ERP
      </div>
    </aside>
  );
};
