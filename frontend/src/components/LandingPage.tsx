import React from 'react';
import {
  Boxes,
  ShieldCheck,
  Zap,
  Users,
  Package,
  FileText,
  History,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
  BarChart3,
  TrendingUp,
} from 'lucide-react';

interface LandingPageProps {
  onEnterPortal: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterPortal }) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans relative overflow-hidden flex flex-col justify-between">
      {/* Background Radial Glow Effects */}
      <div className="fixed -top-24 left-1/4 w-[650px] h-[650px] bg-[#E6F4EA] rounded-full blur-3xl pointer-events-none z-0 opacity-80" />
      <div className="fixed -bottom-24 right-1/4 w-[650px] h-[650px] bg-[#FFF3CD]/60 rounded-full blur-3xl pointer-events-none z-0 opacity-80" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#E2E8F0]/60 rounded-full blur-3xl pointer-events-none z-0 opacity-60" />

      {/* Top Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-slate-300 bg-white/95 backdrop-blur-md rounded-b-2xl shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#146C43] p-2 shadow-sm flex items-center justify-center text-white">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">
              OPERONIX
            </span>
          </div>
        </div>

        <button
          onClick={onEnterPortal}
          className="group relative inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#146C43] hover:from-[#0B3D26] hover:to-[#0F5132] text-white font-semibold text-xs shadow-md transition-all cursor-pointer"
        >
          <span>Enter Portal</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12 md:py-20 space-y-20 flex-1">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#D1E7DD]/80 border border-[#A3CFBB] text-[#0F5132] text-xs font-bold backdrop-blur-xl shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#0F5132] animate-pulse" />
            <span>Next-Gen Logistics & Operations System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-[#0F172A]">
            Intelligent ERP &{' '}
            <span className="text-[#0F5132]">
              Stock Guard Engine
            </span>
          </h1>

          <p className="text-[#334155] text-sm sm:text-base leading-relaxed font-medium max-w-2xl mx-auto">
            Operonix unifies B2B Customer Operations, real-time stock control, automated sales dispatch challans, and an immutable audit trail in a high-performance bright enterprise platform.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onEnterPortal}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#146C43] hover:from-[#0B3D26] hover:to-[#0F5132] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center space-x-2.5 cursor-pointer"
            >
              <span>Launch Operations Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            {[
              { label: 'Stock Guard', value: '100% Non-Negative', desc: 'Auto-enforced inventory checks', icon: ShieldCheck, color: 'text-[#0F5132]' },
              { label: 'Dispatch Challans', value: 'Instant Generation', desc: 'Auto-deduction & PDF print', icon: Zap, color: 'text-[#664D03]' },
              { label: 'Customer Ops', value: 'Unified Portal', desc: 'Leads, follow-ups & GST tags', icon: Users, color: 'text-[#0F5132]' },
              { label: 'Audit Trail', value: 'Immutable Stream', desc: 'Complete IN/OUT tracking', icon: History, color: 'text-[#0F5132]' },
            ].map((m, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white/95 border border-slate-300 shadow-sm hover:border-slate-400 transition-all space-y-1"
              >
                <div className="flex items-center space-x-2">
                  <m.icon className={`w-4 h-4 ${m.color}`} />
                  <span className="text-[11px] font-bold text-[#334155] uppercase tracking-wider">{m.label}</span>
                </div>
                <div className="text-base font-extrabold text-[#0F172A]">{m.value}</div>
                <div className="text-[11px] text-[#334155] font-medium">{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Capabilities Grid */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">Engineered for Wholesale & Distribution</h2>
            <p className="text-xs text-[#334155] font-medium">Built to handle complex inventory workflows with zero speed loss</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white/95 border border-slate-300 hover:border-slate-400 shadow-sm transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-xl bg-[#D1E7DD] border border-[#A3CFBB] flex items-center justify-center text-[#0F5132] group-hover:scale-105 transition-transform">
                <Package className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">Product & Stock Catalog</h3>
              <p className="text-xs text-[#334155] leading-relaxed font-medium">
                Manage SKUs, locations, prices, and stock counts. Automatic low-stock alerts highlight re-order requirements before stockouts happen.
              </p>
              <ul className="text-xs text-[#0F172A] space-y-2 pt-2 border-t border-slate-200">
                <li className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span>Real-time low stock badges</span>
                </li>
                <li className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span>Stock intake & adjustment logs</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-white/95 border border-slate-300 hover:border-slate-400 shadow-sm transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-xl bg-[#D1E7DD] border border-[#A3CFBB] flex items-center justify-center text-[#0F5132] group-hover:scale-105 transition-transform">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">Customer Operations</h3>
              <p className="text-xs text-[#334155] leading-relaxed font-medium">
                Track client accounts, business GST details, lead statuses, and follow-up interaction histories for your entire sales pipeline.
              </p>
              <ul className="text-xs text-[#0F172A] space-y-2 pt-2 border-t border-slate-200">
                <li className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span>Lead, Active & Inactive customer tags</span>
                </li>
                <li className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span>Interactive call & note follow-ups</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-white/95 border border-slate-300 hover:border-slate-400 shadow-sm transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-xl bg-[#D1E7DD] border border-[#A3CFBB] flex items-center justify-center text-[#0F5132] group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">Sales Challans & Dispatch</h3>
              <p className="text-xs text-[#334155] leading-relaxed font-medium">
                Draft and confirm dispatch sales challans. Automatic validation prevents confirming orders that exceed available inventory.
              </p>
              <ul className="text-xs text-[#0F172A] space-y-2 pt-2 border-t border-slate-200">
                <li className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span>Automatic stock deduction on confirmation</span>
                </li>
                <li className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span>One-click PDF invoice export</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Active Personnel Preview */}
        <div className="p-8 rounded-3xl bg-white/95 border border-slate-300 space-y-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-[#0F172A] flex items-center space-x-2">
                <Lock className="w-4 h-4 text-[#0F5132]" />
                <span>Role-Based Operational Access</span>
              </h3>
              <p className="text-xs text-[#334155] font-medium">Pre-configured operational roles ready for instant testing</p>
            </div>
            <button
              onClick={onEnterPortal}
              className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] border border-slate-300 transition-all cursor-pointer shadow-xs"
            >
              Sign In as Personnel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Prakshitha Reddy', role: 'Admin', email: 'prakshithareddy@gmail.com', desc: 'Full System Control & System Config' },
              { name: 'Rohit', role: 'Sales', email: 'rohit@gmail.com', desc: 'Customer Ops & Sales Challan Creation' },
              { name: 'Maneesha', role: 'Warehouse', email: 'maneesha@gmail.com', desc: 'Stock Intake, Adjustments & Dispatch' },
              { name: 'Arjun', role: 'Accounts', email: 'arjun@gmail.com', desc: 'Financial Auditing & Revenue Views' },
            ].map((usr, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-300 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F172A]">{usr.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB]">
                    {usr.role}
                  </span>
                </div>
                <div className="text-[11px] text-[#334155] font-mono font-medium">{usr.email}</div>
                <div className="text-[10px] text-[#334155] font-medium leading-tight pt-1 border-t border-slate-200">{usr.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 py-6 text-center text-xs text-slate-500 font-medium">
        <p>Operonix Enterprise Operations Platform • All Rights Reserved</p>
      </footer>
    </div>
  );
};
