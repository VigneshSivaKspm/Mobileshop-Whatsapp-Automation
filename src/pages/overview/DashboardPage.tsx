import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { formatINR, formatShortTime } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

const CHART_COLORS = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#e11d48', '#0891b2'];

export const DashboardPage: React.FC<{ mode?: 'dashboard' | 'analytics' }> = ({ mode = 'dashboard' }) => {
  const navigate = useNavigate();
  const {
    session,
    conversations,
    mobiles,
    serviceRequests,
    salesEnquiries,
    customers,
    followUps,
    branches,
    staffMembers,
    activeBranchId,
  } = useAppStore();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);
  const isSingleBranchView = effectiveBranchId !== 'ALL';

  const branchConvs = useMemo(
    () => filterByBranch(conversations, effectiveBranchId),
    [conversations, effectiveBranchId]
  );
  const branchCustomers = useMemo(
    () => filterByBranch(customers, effectiveBranchId),
    [customers, effectiveBranchId]
  );
  const branchEnquiries = useMemo(
    () => filterByBranch(salesEnquiries, effectiveBranchId),
    [salesEnquiries, effectiveBranchId]
  );
  const branchRepairs = useMemo(
    () => filterByBranch(serviceRequests, effectiveBranchId),
    [serviceRequests, effectiveBranchId]
  );
  const branchFollowUps = useMemo(
    () => filterByBranch(followUps, effectiveBranchId),
    [followUps, effectiveBranchId]
  );

  const activeBranch = branches.find((b) => b.id === effectiveBranchId);
  const branchStaffCount = useMemo(
    () =>
      isSingleBranchView
        ? staffMembers.filter((s) => s.branchId === effectiveBranchId && s.status === 'Active').length
        : staffMembers.filter((s) => s.status === 'Active').length,
    [staffMembers, effectiveBranchId, isSingleBranchView]
  );

  // Branch-proportional chart multiplier so each branch shows its own realistic chart volume
  const branchFactor = useMemo(() => {
    if (!isSingleBranchView || conversations.length === 0) return 1;
    return Math.max(0.2, branchConvs.length / conversations.length);
  }, [isSingleBranchView, branchConvs.length, conversations.length]);

  const stats = useMemo(() => {
    const totalConvs = branchConvs.length;
    const aiHandled = branchConvs.filter((c) => c.handler === 'ai').length;
    const humanHandled = totalConvs - aiHandled;
    const pendingReplies = branchConvs.filter((c) => c.status === 'Pending Reply' || c.unreadCount > 0).length;
    const activeFollowUps = branchFollowUps.filter((f) => f.status === 'Pending').length;
    const availableMobiles = mobiles.filter((m) => m.availability !== 'Out of Stock').length;
    const activeServices = branchRepairs.filter((r) => r.status !== 'Completed').length;
    const pendingRepairs = branchRepairs.filter(
      (r) => r.status !== 'Completed' && r.status !== 'Ready for Collection'
    ).length;
    const completedRepairs = branchRepairs.filter((r) => r.status === 'Completed').length;
    const todaysEnquiries =
      branchEnquiries.filter((e) => e.stage === 'New Enquiry' || e.stage === 'Contacted').length +
      (isSingleBranchView ? 3 : 10);

    return {
      totalConvs,
      todaysEnquiries,
      aiHandled,
      humanHandled,
      pendingReplies,
      newSalesEnquiries: branchEnquiries.length,
      activeFollowUps,
      totalModels: mobiles.length,
      availableMobiles,
      activeServices,
      pendingRepairs,
      completedRepairs,
    };
  }, [branchConvs, mobiles, branchRepairs, branchEnquiries, branchFollowUps, isSingleBranchView]);

  const dailyEnquiryData = useMemo(() => {
    const scale = (n: number) => Math.max(1, Math.round(n * branchFactor));
    if (period === 'daily') {
      return [
        { label: '9 AM', enquiries: scale(6), aiReplies: scale(18), manualReplies: scale(3) },
        { label: '11 AM', enquiries: scale(12), aiReplies: scale(29), manualReplies: scale(6) },
        { label: '1 PM', enquiries: scale(9), aiReplies: scale(22), manualReplies: scale(4) },
        { label: '3 PM', enquiries: scale(14), aiReplies: scale(34), manualReplies: scale(7) },
        { label: '5 PM', enquiries: scale(19), aiReplies: scale(42), manualReplies: scale(9) },
        { label: '7 PM', enquiries: scale(24), aiReplies: scale(51), manualReplies: scale(11) },
      ];
    }
    if (period === 'monthly') {
      return [
        { label: 'Jul', enquiries: scale(240), aiReplies: scale(680), manualReplies: scale(145) },
        { label: 'Aug', enquiries: scale(275), aiReplies: scale(740), manualReplies: scale(160) },
        { label: 'Sep', enquiries: scale(310), aiReplies: scale(860), manualReplies: scale(170) },
        { label: 'Oct', enquiries: scale(410), aiReplies: scale(1120), manualReplies: scale(210) },
        { label: 'Nov', enquiries: scale(390), aiReplies: scale(1050), manualReplies: scale(185) },
        { label: 'Dec', enquiries: scale(445), aiReplies: scale(1240), manualReplies: scale(195) },
      ];
    }
    return [
      { label: 'Mon', enquiries: scale(28), aiReplies: scale(74), manualReplies: scale(16) },
      { label: 'Tue', enquiries: scale(34), aiReplies: scale(89), manualReplies: scale(19) },
      { label: 'Wed', enquiries: scale(31), aiReplies: scale(82), manualReplies: scale(15) },
      { label: 'Thu', enquiries: scale(42), aiReplies: scale(108), manualReplies: scale(21) },
      { label: 'Fri', enquiries: scale(47), aiReplies: scale(116), manualReplies: scale(24) },
      { label: 'Sat', enquiries: scale(61), aiReplies: scale(154), manualReplies: scale(29) },
      { label: 'Sun', enquiries: scale(52), aiReplies: scale(132), manualReplies: scale(22) },
    ];
  }, [period, branchFactor]);

  const brandPopularity = useMemo(() => {
    const map: Record<string, number> = {};
    if (isSingleBranchView) {
      branchEnquiries.forEach((e) => {
        map[e.interestedBrand] = (map[e.interestedBrand] ?? 0) + 1;
      });
      branchCustomers.forEach((c) => {
        c.interestedBrands.forEach((b) => {
          map[b] = (map[b] ?? 0) + 1;
        });
      });
    } else {
      mobiles.forEach((m) => {
        map[m.brand] = (map[m.brand] ?? 0) + m.enquiryCount;
      });
    }
    return Object.entries(map)
      .map(([brand, enquiries]) => ({ brand, enquiries }))
      .sort((a, b) => b.enquiries - a.enquiries)
      .slice(0, 7);
  }, [mobiles, branchEnquiries, branchCustomers, isSingleBranchView]);

  const topModels = useMemo(
    () =>
      [...mobiles]
        .sort((a, b) => b.enquiryCount - a.enquiryCount)
        .slice(0, 6)
        .map((m) => ({
          name: m.model.replace(' 5G', ''),
          count: Math.max(1, Math.round(m.enquiryCount * branchFactor)),
        })),
    [mobiles, branchFactor]
  );

  const budgetDistribution = useMemo(() => {
    const buckets = [
      { range: 'Under ₹15K', count: 0 },
      { range: '₹15K–₹25K', count: 0 },
      { range: '₹25K–₹40K', count: 0 },
      { range: '₹40K–₹70K', count: 0 },
      { range: '₹70K+', count: 0 },
    ];
    branchCustomers.forEach((c) => {
      if (c.estimatedBudget < 15000) buckets[0].count++;
      else if (c.estimatedBudget <= 25000) buckets[1].count++;
      else if (c.estimatedBudget <= 40000) buckets[2].count++;
      else if (c.estimatedBudget <= 70000) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [branchCustomers]);

  const serviceTrend = useMemo(() => {
    const scale = (n: number) => Math.max(1, Math.round(n * branchFactor));
    return [
      { day: 'Mon', bookings: scale(5), completed: scale(4) },
      { day: 'Tue', bookings: scale(7), completed: scale(6) },
      { day: 'Wed', bookings: scale(4), completed: scale(5) },
      { day: 'Thu', bookings: scale(9), completed: scale(7) },
      { day: 'Fri', bookings: scale(8), completed: scale(8) },
      { day: 'Sat', bookings: scale(11), completed: scale(9) },
      { day: 'Sun', bookings: scale(6), completed: scale(5) },
    ];
  }, [branchFactor]);

  const urgentRepairs = useMemo(
    () =>
      branchRepairs
        .filter((r) => r.status === 'Awaiting Customer Approval' || r.status === 'Ready for Collection' || r.status === 'Under Inspection')
        .slice(0, 5),
    [branchRepairs]
  );

  const upcomingFollowUps = useMemo(
    () => branchFollowUps.filter((f) => f.status === 'Pending').slice(0, 5),
    [branchFollowUps]
  );

  const primaryKpis = [
    { label: 'Conversations', value: stats.totalConvs, icon: MessageSquare, bg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400', border: 'border-t-2 border-t-blue-600', route: '/inbox' },
    { label: 'AI Handled', value: stats.aiHandled, icon: Bot, bg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400', border: 'border-t-2 border-t-emerald-600', route: '/ai-assistant' },
    { label: 'Pending Replies', value: stats.pendingReplies, icon: AlertCircle, bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400', border: 'border-t-2 border-t-amber-500', route: '/inbox' },
    { label: 'Sales Enquiries', value: stats.newSalesEnquiries, icon: Users, bg: 'bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400', border: 'border-t-2 border-t-violet-600', route: '/customers/enquiries' },
    { label: 'Active Repairs', value: stats.activeServices, icon: Wrench, bg: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400', border: 'border-t-2 border-t-cyan-600', route: '/service/repairs' },
    { label: 'Due Follow-ups', value: stats.activeFollowUps, icon: CalendarClock, bg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400', border: 'border-t-2 border-t-rose-600', route: '/customers/follow-ups' },
  ];

  const extendedKpis = [
    ...primaryKpis,
    { label: "Today's Enquiries", value: stats.todaysEnquiries, icon: Sparkles, bg: 'bg-sky-50 dark:bg-sky-950/60 text-sky-600', border: 'border-t-2 border-t-sky-500', route: '/customers/enquiries' },
    { label: 'Staff Handled', value: stats.humanHandled, icon: UserCheck, bg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600', border: 'border-t-2 border-t-indigo-500', route: '/live-conversations' },
    { label: 'Mobile Models', value: stats.totalModels, icon: Smartphone, bg: 'bg-slate-100 dark:bg-slate-800 text-slate-600', border: 'border-t-2 border-t-slate-500', route: '/products/catalogue' },
    { label: 'In-Stock Models', value: stats.availableMobiles, icon: CheckCircle2, bg: 'bg-teal-50 dark:bg-teal-950/60 text-teal-600', border: 'border-t-2 border-t-teal-500', route: '/products/catalogue' },
    { label: 'Pending Repairs', value: stats.pendingRepairs, icon: Clock, bg: 'bg-orange-50 dark:bg-orange-950/60 text-orange-600', border: 'border-t-2 border-t-orange-500', route: '/service/repairs' },
    { label: 'Completed Repairs', value: stats.completedRepairs, icon: CheckCircle2, bg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600', border: 'border-t-2 border-t-emerald-500', route: '/service/completed' },
  ];

  const visibleKpis = mode === 'analytics' ? extendedKpis : primaryKpis;

  return (
    <div className="space-y-4">
      <PageToolbar
        title={mode === 'analytics' ? 'Business Analytics' : activeBranch ? `${activeBranch.name} Dashboard` : 'Dashboard'}
        subtitle={
          activeBranch
            ? `${activeBranch.city} Branch • ${branchStaffCount} Active Staff • ${activeBranch.openingHours}`
            : `Overview across all ${branches.length} branches (${branchStaffCount} active staff)`
        }
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
              {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded capitalize font-medium ${
                    period === p
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => navigate('/customers/follow-ups')}
              className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <CalendarClock className="h-3.5 w-3.5" /> Follow-ups
            </button>
            <button
              onClick={() => navigate('/inbox')}
              className="px-3 py-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Open Inbox
            </button>
          </div>
        }
      />

      {/* Single Branch Details Card (when logged in as Branch Staff or filtered to 1 branch) */}
      {isSingleBranchView && activeBranch && (
        <div
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4 border-l-4"
          style={{ borderLeftColor: activeBranch.accentColor }}
        >
          <div className="flex items-start gap-3">
            <div
              className="h-10 w-10 rounded-lg text-white flex items-center justify-center shrink-0"
              style={{ backgroundColor: activeBranch.accentColor }}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{activeBranch.name}</h2>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                  {activeBranch.code}
                </span>
                <Badge tone="green">{activeBranch.status}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {activeBranch.address}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {activeBranch.phone}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Branch Manager</span>
              <span className="font-semibold">{activeBranch.managerName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Branch Team</span>
              <span className="font-semibold">{branchStaffCount} Active Staff</span>
            </div>
          </div>
        </div>
      )}

      {/* Colorful KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {visibleKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={() => navigate(kpi.route)}
              className={`text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 ${kpi.border} bg-white dark:bg-slate-900 hover:shadow-md transition-all`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {kpi.label}
                </span>
                <div className={`p-1.5 rounded-md ${kpi.bg}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <p className="text-2xl font-bold tabular-nums mt-2 text-slate-900 dark:text-white leading-none">
                {kpi.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              WhatsApp Activity ({period})
            </h2>
            <p className="text-xs text-slate-500">
              {activeBranch ? `${activeBranch.name} AI responses, staff replies, and enquiries` : 'AI responses, staff replies, and new customer enquiries'}
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyEnquiryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="aiReplies" name="AI Responses" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="manualReplies" name="Staff" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="enquiries" name="Enquiries" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Popular Brands</h2>
            <p className="text-xs text-slate-500">
              {activeBranch ? `Top brands requested at ${activeBranch.city}` : 'Most enquired smartphone brands'}
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandPopularity} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="brand" type="category" width={78} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                <Bar dataKey="enquiries" name="Enquiries" radius={[0, 4, 4, 0]}>
                  {brandPopularity.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Extended Charts on Business Analytics */}
      {mode === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h2 className="text-sm font-semibold mb-1">Most Requested Models</h2>
            <p className="text-xs text-slate-500 mb-3">Top 6 queried smartphones</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topModels}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={42} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="count" name="Requests" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h2 className="text-sm font-semibold mb-1">Customer Budget Tiers</h2>
            <p className="text-xs text-slate-500 mb-3">Lead distribution across price ranges</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budgetDistribution}
                    dataKey="count"
                    nameKey="range"
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={66}
                    paddingAngle={2}
                  >
                    {budgetDistribution.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h2 className="text-sm font-semibold mb-1">Service & Repair Trends</h2>
            <p className="text-xs text-slate-500 mb-3">Daily bookings vs completed repairs</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={serviceTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="bookings" name="Booked" stroke="#d97706" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="completed" name="Completed" stroke="#059669" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Owner All-Branches Strip (Only shown to Owner when viewing All Branches) */}
      {!isSingleBranchView && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {branches.map((b) => {
            const brChats = conversations.filter((c) => c.branchId === b.id).length;
            const brRepairs = serviceRequests.filter((r) => r.branchId === b.id && r.status !== 'Completed').length;
            const brFollows = followUps.filter((f) => f.branchId === b.id && f.status === 'Pending').length;
            return (
              <button
                key={b.id}
                onClick={() => navigate('/system/branches')}
                className="text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 transition-all flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: b.accentColor }} />
                    <span className="text-xs font-bold truncate">{b.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {brChats} chats • {brRepairs} repairs • {brFollows} follow-ups
                  </p>
                </div>
                <Building2 className="h-4 w-4 text-slate-300 shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {/* Operational Lists (Strictly scoped to branch) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold">Recent WhatsApp Chats</h3>
            <button onClick={() => navigate('/inbox')} className="text-xs text-blue-600 hover:underline">
              View All
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {branchConvs.slice(0, 5).map((c) => (
              <button
                key={c.id}
                onClick={() => navigate(`/inbox?conv=${c.id}`)}
                className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-xs font-semibold block truncate">{c.customerName}</span>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{c.lastMessagePreview}</p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                  {formatShortTime(c.lastMessageTime)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold">Pending Follow-ups</h3>
            <button onClick={() => navigate('/customers/follow-ups')} className="text-xs text-blue-600 hover:underline">
              Manage
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingFollowUps.map((f) => (
              <div
                key={f.id}
                onClick={() => navigate('/customers/follow-ups')}
                className="px-4 py-2.5 cursor-pointer flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{f.customerName}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {f.modelInterest} • {formatINR(f.estimatedBudget)}
                  </p>
                </div>
                <Badge tone={f.priority === 'High' ? 'red' : f.priority === 'Medium' ? 'amber' : 'blue'}>
                  {f.dueDate}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold">Active Service Tickets</h3>
            <button onClick={() => navigate('/service/repairs')} className="text-xs text-blue-600 hover:underline">
              Manage
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {urgentRepairs.map((srv) => (
              <div
                key={srv.id}
                onClick={() => navigate('/service/repairs')}
                className="px-4 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">
                    {srv.id} • {srv.brand} {srv.model}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{srv.customerName}</p>
                </div>
                <Badge tone={srv.status === 'Ready for Collection' ? 'green' : 'amber'}>{srv.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
