import React, { useState } from 'react';
import { User } from '../types';
import { Boxes, Lock, Mail, KeyRound, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';

interface LoginPageProps {
  demoUsers: User[];
  onLogin: (email: string, password: string) => Promise<void>;
  onBackToLanding?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ demoUsers, onLogin, onBackToLanding }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await onLogin(email.trim(), password);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans relative overflow-hidden flex flex-col justify-between">
      {/* Background Radial Glow Effects */}
      <div className="fixed -top-24 left-1/4 w-[650px] h-[650px] bg-[#E6F4EA] rounded-full blur-3xl pointer-events-none z-0 opacity-80" />
      <div className="fixed -bottom-24 right-1/4 w-[650px] h-[650px] bg-[#FFF3CD]/60 rounded-full blur-3xl pointer-events-none z-0 opacity-80" />

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between border-b border-slate-300 bg-white/95 backdrop-blur-md rounded-b-2xl shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#146C43] p-2 shadow-sm flex items-center justify-center text-white">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">OPERONIX</span>
            <span className="ml-2 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB]">
              Portal Login
            </span>
          </div>
        </div>

        {onBackToLanding && (
          <button
            onClick={onBackToLanding}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-extrabold text-xs transition-all cursor-pointer border border-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Landing Page</span>
          </button>
        )}
      </header>

      {/* Main Form Content */}
      <main className="relative z-10 max-w-lg mx-auto w-full px-4 py-12 flex-1 flex flex-col justify-center">
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-slate-300 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#0F5132] to-[#146C43] p-2.5 mx-auto shadow-md flex items-center justify-center text-white">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#000000]">Manager Account Login</h1>
            <p className="text-xs text-[#000000] font-bold">Enter authorized manager credentials to access Operonix ERP</p>
          </div>

          {/* Error Message Box */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border-2 border-red-300 flex items-center space-x-3 text-red-900 animate-in fade-in zoom-in-95 duration-150">
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0" />
              <div className="text-xs font-black">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#000000] uppercase tracking-wider flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-[#0F5132]" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0F5132] transition-colors"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#000000] uppercase tracking-wider flex items-center space-x-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#0F5132]" />
                <span>Password</span>
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter account password"
                className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0F5132] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0F5132] hover:bg-[#0B3D26] text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer mt-2"
            >
              <span>{loading ? 'Authenticating Credentials...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 py-4 text-center text-xs text-slate-500 font-semibold">
        Operonix Secure REST Authentication • Manager Personnel Portal
      </footer>
    </div>
  );
};
