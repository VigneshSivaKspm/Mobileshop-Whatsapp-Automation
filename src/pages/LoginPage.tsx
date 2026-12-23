import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock, LogIn, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';
import { LegendaryOneLogo, LeoAppIcon } from '../components/common/BrandLogo';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginDemo, branches, staffMembers } = useAppStore();
  const [email, setEmail] = useState('admin@legendaryone.in');
  const [password, setPassword] = useState('Demo@123');
  const [error, setError] = useState('');
  const [branchTab, setBranchTab] = useState<string>('ALL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginDemo(email, password);
    if (res.ok) {
      toast.success('Signed in to LEO Mobile Shop');
      navigate('/dashboard');
    } else {
      setError(res.error || 'Authentication failed');
    }
  };

  const handleQuickLogin = (accEmail: string, accPassword: string, label: string) => {
    setEmail(accEmail);
    setPassword(accPassword);
    setError('');
    const res = loginDemo(accEmail, accPassword);
    if (res.ok) {
      toast.success(`Signed in as ${label}`);
      navigate('/dashboard');
    } else {
      setError(res.error || 'Unable to sign in');
    }
  };

  const visibleBranches =
    branchTab === 'ALL' ? branches : branches.filter((b) => b.id === branchTab);

  return (
    <div className="min-h-dvh lg:h-screen w-screen flex items-start lg:items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50/50 to-indigo-100/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-5xl my-2 lg:my-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Sign-In Form */}
        <div className="lg:col-span-5 p-6 md:p-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <LeoAppIcon size="lg" />
              <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  LEO Mobile Shop
                </h1>
                <p className="text-xs text-slate-500">Multi-Branch AI & WhatsApp Suite</p>
              </div>
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Sign In</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sign in as Store Owner or select any Branch Staff account on the right.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-blue-600 outline-none"
                    placeholder="Enter owner or staff email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-blue-600 outline-none"
                    placeholder="Enter password"
                  />
                </div>
              </div>

              {error && (
                <div className="p-2.5 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                Sign In to Workspace
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <LegendaryOneLogo className="h-8 w-8" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Developed by Legendary One
              </p>
              <p className="text-[11px] text-slate-500">Where Innovation Meets Excellence • www.legendaryone.in</p>
            </div>
          </div>
        </div>

        {/* Right: All Demo Logins Directory (Owner + All Branch Staff) */}
        <div className="lg:col-span-7 bg-slate-50/70 dark:bg-slate-900/60 p-4 sm:p-5 md:p-6 flex flex-col lg:max-h-[85vh]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <UserCheck className="h-4 w-4 text-blue-600" />
                All Demo Logins ({1 + staffMembers.filter((s) => s.status === 'Active').length} Accounts)
              </h2>
              <p className="text-[11px] text-slate-500">
                Click any account to fill credentials, or click Login to enter directly.
              </p>
            </div>
          </div>

          {/* Owner Card */}
          <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-600 to-indigo-600 text-white mb-3 flex items-center justify-between gap-3 shadow-xs">
            <div
              onClick={() => {
                setEmail('admin@legendaryone.in');
                setPassword('Demo@123');
                setError('');
              }}
              className="cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="text-xs font-bold">Store Owner / Super Admin (All Branches)</span>
              </div>
              <p className="text-[11px] font-mono text-blue-100 mt-0.5 truncate">
                admin@legendaryone.in • Password: Demo@123
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@legendaryone.in', 'Demo@123', 'Store Owner')}
              className="px-3 py-1.5 rounded-md bg-white text-blue-700 hover:bg-blue-50 text-xs font-semibold flex items-center gap-1 shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" /> Login
            </button>
          </div>

          {/* Branch Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 shrink-0">
            <button
              type="button"
              onClick={() => setBranchTab('ALL')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap border ${
                branchTab === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-600'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              All Branches ({branches.length})
            </button>
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBranchTab(b.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap border flex items-center gap-1.5 ${
                  branchTab === b.id
                    ? 'text-white border-transparent'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
                style={branchTab === b.id ? { backgroundColor: b.accentColor } : undefined}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: branchTab === b.id ? '#ffffff' : b.accentColor }}
                />
                {b.city}
              </button>
            ))}
          </div>

          {/* All Branch Staff List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {visibleBranches.map((branch) => {
              const branchStaff = staffMembers.filter((s) => s.branchId === branch.id);
              return (
                <div
                  key={branch.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/50">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5" style={{ color: branch.accentColor }} />
                      <span className="text-xs font-bold">{branch.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {branch.code}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">{branch.city}</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {branchStaff.map((st) => (
                      <div
                        key={st.id}
                        className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div
                          onClick={() => {
                            setEmail(st.email);
                            setPassword(st.password);
                            setError('');
                          }}
                          className="cursor-pointer min-w-0 flex-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {st.name}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                              {st.role}
                            </span>
                            {st.status !== 'Active' && (
                              <span className="text-[10px] text-rose-600 font-semibold">Inactive</span>
                            )}
                          </div>
                          <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                            {st.email} • Pass: {st.password}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={st.status !== 'Active'}
                          onClick={() => handleQuickLogin(st.email, st.password, `${st.name} (${branch.city})`)}
                          className="px-2.5 py-1 rounded-md text-white text-[11px] font-medium flex items-center gap-1 disabled:opacity-40 shrink-0"
                          style={{ backgroundColor: branch.accentColor }}
                        >
                          <LogIn className="h-3 w-3" /> Login
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
