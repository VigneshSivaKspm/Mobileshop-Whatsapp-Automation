import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Lock, Mail, MessageSquare, ShieldCheck, Smartphone, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';
import { LegendaryOneLogo, LeoAppIcon } from '../components/common/BrandLogo';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const [email, setEmail] = useState('admin@legendaryone.in');
  const [password, setPassword] = useState('Demo@123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginDemo(email, password);
    if (res.ok) {
      toast.success('Signed in to LEO Mobile Shop (Demo Session)');
      navigate('/dashboard');
    } else {
      setError(res.error || 'Authentication failed');
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4 overflow-auto">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Enterprise Software Summary Panel */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#0f294d] to-[#173b6d] text-white p-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <LeoAppIcon size="lg" />
              <div>
                <h1 className="text-base font-bold tracking-tight">LEO Mobile Shop</h1>
                <p className="text-[11px] text-blue-200">AI-Powered WhatsApp Business Automation</p>
              </div>
            </div>

            <div className="border-t border-white/15 pt-4 space-y-3">
              <p className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
                Administrator Desktop Suite
              </p>
              <div className="space-y-2.5 text-xs text-blue-50">
                <div className="flex items-start gap-2.5">
                  <MessageSquare className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>3-Panel WhatsApp Business Inbox with Tamil, Tanglish & English AI replies</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Bot className="h-4 w-4 text-sky-300 shrink-0 mt-0.5" />
                  <span>Live Catalogue Synced AI Recommendations & Side-by-Side Comparisons</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Wrench className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>9-Stage Mobile Service & Repair Tracking with Auto WhatsApp Updates</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Smartphone className="h-4 w-4 text-indigo-300 shrink-0 mt-0.5" />
                  <span>84+ Mobile Models, 44+ Accessories & 64+ Customer CRM Profiles (Demo)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/15 flex items-center gap-3">
            <div className="p-1.5 bg-white rounded">
              <LegendaryOneLogo className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">Developed by Legendary One</p>
              <p className="text-[10px] text-blue-200">Where Innovation Meets Excellence</p>
              <p className="text-[10px] text-blue-300">www.legendaryone.in</p>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-center">
          <div className="mb-5">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[10px] font-semibold text-blue-700 dark:text-blue-300 mb-2">
              <ShieldCheck className="h-3 w-3" /> FRONTEND DEMO SESSION
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Administrator Sign In</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sign in to access the LEO Mobile Shop management & WhatsApp automation console.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-blue-600 outline-none"
                  placeholder="admin@legendaryone.in"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Demo Password
              </label>
              <div className="relative">
                <Lock className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-blue-600 outline-none"
                  placeholder="Demo@123"
                />
              </div>
            </div>

            {error && (
              <div className="p-2 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">Demo Credentials</p>
                <p className="text-slate-500 font-mono text-[10px]">
                  admin@legendaryone.in / Demo@123
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@legendaryone.in');
                  setPassword('Demo@123');
                  setError('');
                }}
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Auto-Fill
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              Launch LEO Mobile Shop Workspace
            </button>

            <p className="text-[10px] text-slate-400 text-center pt-1">
              Note: Frontend-only demonstration environment using LocalStorage. No real WhatsApp API, AI API, or backend database is connected.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
