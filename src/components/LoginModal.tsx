import React, { useState } from 'react';
import { User } from '../types';
import { Boxes, ShieldCheck, UserCheck, Warehouse, Receipt, ArrowRight, KeyRound } from 'lucide-react';

interface LoginModalProps {
  demoUsers: User[];
  onLogin: (email: string, role?: string) => Promise<void>;
  onClose?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ demoUsers, onLogin, onClose }) => {
  const [selectedRole, setSelectedRole] = useState<string>('Admin');
  const [loading, setLoading] = useState(false);

  const getPasswordForRole = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'prakshithareddy1020';
      case 'Sales':
        return 'rohit1020';
      case 'Warehouse':
        return 'maneesha1020';
      case 'Accounts':
        return 'arjun1020';
      default:
        return '1020';
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userObj = demoUsers.find((u) => u.role === selectedRole);
      await onLogin(userObj?.email || 'prakshithareddy@gmail.com', selectedRole);
    } catch (err: any) {
      alert('Login failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Admin':
        return <ShieldCheck className="w-4 h-4 text-[#0F5132]" />;
      case 'Sales':
        return <UserCheck className="w-4 h-4 text-[#0F5132]" />;
      case 'Warehouse':
        return <Warehouse className="w-4 h-4 text-[#664D03]" />;
      case 'Accounts':
        return <Receipt className="w-4 h-4 text-[#0F172A]" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-md rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-300 space-y-6 text-[#0F172A] relative animate-in fade-in zoom-in-95 duration-200">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-[#0F172A] text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        )}

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#0F5132] to-[#146C43] p-2 mx-auto shadow-md flex items-center justify-center text-white">
            <Boxes className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-[#0F172A]">
            Operonix Portal Authentication
          </h2>
          <p className="text-xs text-[#334155] font-medium">Select personnel credentials to launch session</p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-extrabold text-[#334155] uppercase tracking-wider flex items-center justify-between">
              <span>Personnel Roles</span>
              <span className="text-[10px] text-[#664D03] font-extrabold">Pre-configured Session</span>
            </label>

            <div className="space-y-2">
              {demoUsers.map((u) => {
                const isSelected = selectedRole === u.role;
                const pwd = getPasswordForRole(u.role);
                return (
                  <div
                    key={u.id}
                    onClick={() => setSelectedRole(u.role)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#D1E7DD] border-[#0F5132] ring-1 ring-[#0F5132] shadow-sm'
                        : 'bg-white border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-lg object-cover border border-slate-300" />
                      <div>
                        <div className="text-xs font-extrabold text-[#0F172A]">{u.name}</div>
                        <div className="text-[11px] text-[#334155] font-medium">{u.email}</div>
                        <div className="text-[10px] text-[#664D03] font-mono font-bold flex items-center space-x-1 mt-0.5">
                          <KeyRound className="w-2.5 h-2.5" />
                          <span>{pwd}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {getRoleIcon(u.role)}
                      <span className="text-xs font-extrabold text-[#0F172A]">{u.role}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#0F5132] to-[#146C43] hover:from-[#0B3D26] hover:to-[#0F5132] text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>{loading ? 'Authenticating Session...' : `Sign in as ${selectedRole}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-[10px] text-[#334155] font-bold border-t border-slate-200 pt-3">
          Operonix Role-Based REST Authorization API • Token Protected Session
        </div>
      </div>
    </div>
  );
};
