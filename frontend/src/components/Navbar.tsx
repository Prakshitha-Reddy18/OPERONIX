import React from 'react';
import { User, UserRole } from '../types';
import {
  Boxes,
  ShieldCheck,
  UserCheck,
  Warehouse,
  Receipt,
  AlertTriangle,
  LogOut,
  ChevronDown,
  Globe,
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  demoUsers: User[];
  onSwitchUser: (user: User) => void;
  onLogout: () => void;
  lowStockCount: number;
  onOpenLowStockFilter: () => void;
  onOpenLanding?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  demoUsers,
  onSwitchUser,
  onLogout,
  lowStockCount,
  onOpenLowStockFilter,
  onOpenLanding,
}) => {
  const [showRoleMenu, setShowRoleMenu] = React.useState(false);

  const getRoleIcon = (role?: UserRole) => {
    switch (role) {
      case 'Admin':
        return <ShieldCheck className="w-3.5 h-3.5 text-purple-800" />;
      case 'Sales':
        return <UserCheck className="w-3.5 h-3.5 text-emerald-800" />;
      case 'Warehouse':
        return <Warehouse className="w-3.5 h-3.5 text-amber-800" />;
      case 'Accounts':
        return <Receipt className="w-3.5 h-3.5 text-slate-800" />;
      default:
        return <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  const getRoleBadgeColor = (role?: UserRole) => {
    switch (role) {
      case 'Admin':
        return 'bg-[#E0E7FF] text-[#3730A3] font-bold border border-[#C7D2FE]';
      case 'Sales':
        return 'bg-[#D1E7DD] text-[#0F5132] font-bold border border-[#A3CFBB]';
      case 'Warehouse':
        return 'bg-[#FFF3CD] text-[#664D03] font-bold border border-[#FFE69C]';
      case 'Accounts':
        return 'bg-slate-100 text-[#0F172A] font-bold border border-slate-300';
      default:
        return 'bg-slate-100 text-[#0F172A] font-bold border border-slate-300';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-300 text-[#0F172A] shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenLanding}
            className="flex items-center space-x-3 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#146C43] p-[1px] shadow-sm group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#0F5132] rounded-[11px] flex items-center justify-center">
                <Boxes className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight text-[#0F172A]">
                  OPERONIX
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB]">
                  Operations
                </span>
              </div>
              <p className="text-[11px] text-[#334155] font-medium hidden sm:block">Intelligent Logistics & Stock Control</p>
            </div>
          </button>
        </div>

        {/* Right: Actions, Alerts, Landing Page Toggle & Role Switcher */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Landing Page Button */}
          {onOpenLanding && (
            <button
              onClick={onOpenLanding}
              className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold transition-all cursor-pointer shadow-2xs"
              title="View Welcome & Overview Landing Page"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-800" />
              <span>Welcome Page</span>
            </button>
          )}

          {/* Low Stock Warning Pill */}
          {lowStockCount > 0 && (
            <button
              onClick={onOpenLowStockFilter}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300 hover:bg-amber-200 transition-all cursor-pointer shadow-2xs"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-800 animate-pulse" />
              <span>
                <strong>{lowStockCount}</strong> Low Stock
              </span>
            </button>
          )}

          {/* Quick Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center space-x-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs text-slate-900"
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'}
                alt={currentUser?.name}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-300"
              />
              <div className="text-left hidden md:block">
                <div className="text-xs font-bold text-slate-900 leading-tight">{currentUser?.name}</div>
                <div className="flex items-center space-x-1 mt-0.5">
                  <span
                    className={`inline-flex items-center space-x-1 text-[10px] px-1.5 py-0.2 rounded ${getRoleBadgeColor(
                      currentUser?.role
                    )}`}
                  >
                    {getRoleIcon(currentUser?.role)}
                    <span>{currentUser?.role}</span>
                  </span>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-600" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">Switch Operational Role</p>
                  <p className="text-[11px] text-slate-600 font-medium">Test role authorization permissions</p>
                </div>

                <div className="py-1 space-y-1">
                  {demoUsers.map((u) => {
                    const isSelected = currentUser?.id === u.id;
                    return (
                      <button
                        key={u.id}
                        onClick={() => {
                          onSwitchUser(u);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-300' : 'hover:bg-slate-100 text-slate-900'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-300" />
                          <div>
                            <div className="text-xs font-bold text-slate-900">{u.name}</div>
                            <div className="text-[10px] text-slate-500 font-medium">{u.email}</div>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-md ${getRoleBadgeColor(
                            u.role
                          )}`}
                        >
                          {u.role}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-100 mt-1 space-y-1">
                  {onOpenLanding && (
                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        onOpenLanding();
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                    >
                      <Globe className="w-4 h-4 text-emerald-800" />
                      <span>Operonix Overview Landing</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      onLogout();
                    }}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout Session</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
