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
  ArrowUpRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageSquare,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
  Wifi,
  Wrench,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { formatINR, formatShortTime } from '../../utils/formatters';

const CHART_COLORS = ['#1d4ed8', '#0284c7', '#059669', '#d97706', '#7c3aed', '#e11d48'];

export const DashboardPage: React.FC<{ mode?: 'dashboard' | 'analytics' }> = ({ mode = 'dashboard' }) => {
  const navigate = useNavigate();
  const {
    conversations,
    mobiles,
    serviceRequests,
    salesEnquiries,
    customers,
    aiConfig,
    integrationConfig,
  } = useAppStore();

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const stats = useMemo(() => {
    const totalConvs = conversations.length;
    const aiHandled = conversations.filter((c) => c.handler === 'ai').length;
    const humanHandled = totalConvs - aiHandled;
    const pendingReplies = conversations.filter((c) => c.status === 'Pending Reply' || c.unreadCount > 0).length;
    const activeFollowUps = customers.filter((c) => c.leadStage === 'Follow-up Required').length;
    const availableMobiles = mobiles.filter((m) => m.availability !== 'Out of Stock').length;
    const activeServices = serviceRequests.filter((r) => r.status !== 'Completed').length;
    const pendingRepairs = serviceRequests.filter(
      (r) => r.status !== 'Completed' && r.status !== 'Ready for Collection'
    ).length;
    const completedRepairs = serviceRequests.filter((r) => r.status === 'Completed').length;
    const todaysEnquiries = salesEnquiries.filter((e) => e.stage === 'New Enquiry' || e.stage === 'Contacted').length + 14;

    return {
      totalConvs,
      todaysEnquiries,
      aiHandled,
      humanHandled,
      pendingReplies,
      newSalesEnquiries: salesEnquiries.length,
      activeFollowUps,
      totalModels: mobiles.length,
      availableMobiles,
      activeServices,
      pendingRepairs,
      completedRepairs,
    };
  }, [conversations, mobiles, serviceRequests, salesEnquiries, customers]);

  const dailyEnquiryData = useMemo(() => {
    if (period === 'daily') {
      return [
        { label: '9 AM', enquiries: 6, aiReplies: 18, manualReplies: 3 },
        { label: '11 AM', enquiries: 12, aiReplies: 29, manualReplies: 6 },
        { label: '1 PM', enquiries: 9, aiReplies: 22, manualReplies: 4 },
        { label: '3 PM', enquiries: 14, aiReplies: 34, manualReplies: 7 },
        { label: '5 PM', enquiries: 19, aiReplies: 42, manualReplies: 9 },
        { label: '7 PM', enquiries: 24, aiReplies: 51, manualReplies: 11 },
      ];
    }
    if (period === 'monthly') {
      return [
        { label: 'Jul', enquiries: 240, aiReplies: 680, manualReplies: 145 },
        { label: 'Aug', enquiries: 275, aiReplies: 740, manualReplies: 160 },
        { label: 'Sep', enquiries: 310, aiReplies: 860, manualReplies: 170 },
        { label: 'Oct', enquiries: 410, aiReplies: 1120, manualReplies: 210 },
        { label: 'Nov', enquiries: 390, aiReplies: 1050, manualReplies: 185 },
        { label: 'Dec', enquiries: 445, aiReplies: 1240, manualReplies: 195 },
      ];
    }
    return [
      { label: 'Mon', enquiries: 28, aiReplies: 74, manualReplies: 16 },
      { label: 'Tue', enquiries: 34, aiReplies: 89, manualReplies: 19 },
      { label: 'Wed', enquiries: 31, aiReplies: 82, manualReplies: 15 },
      { label: 'Thu', enquiries: 42, aiReplies: 108, manualReplies: 21 },
      { label: 'Fri', enquiries: 47, aiReplies: 116, manualReplies: 24 },
      { label: 'Sat', enquiries: 61, aiReplies: 154, manualReplies: 29 },
      { label: 'Sun', enquiries: 52, aiReplies: 132, manualReplies: 22 },
    ];
  }, [period]);

  const brandPopularity = useMemo(() => {
    const map: Record<string, number> = {};
    mobiles.forEach((m) => {
      map[m.brand] = (map[m.brand] ?? 0) + m.enquiryCount;
    });
    return Object.entries(map)
      .map(([brand, enquiries]) => ({ brand, enquiries }))
      .sort((a, b) => b.enquiries - a.enquiries)
      .slice(0, 7);
  }, [mobiles]);

  const topModels = useMemo(
    () =>
      [...mobiles]
        .sort((a, b) => b.enquiryCount - a.enquiryCount)
        .slice(0, 6)
        .map((m) => ({ name: m.model.replace(' 5G', ''), count: m.enquiryCount })),
    [mobiles]
  );

  const budgetDistribution = useMemo(() => {
    const buckets = [
      { range: 'Under ₹15K', count: 0 },
      { range: '₹15K–₹25K', count: 0 },
      { range: '₹25K–₹40K', count: 0 },
      { range: '₹40K–₹70K', count: 0 },
      { range: '₹70K+', count: 0 },
    ];
    customers.forEach((c) => {
      if (c.estimatedBudget < 15000) buckets[0].count++;
      else if (c.estimatedBudget <= 25000) buckets[1].count++;
      else if (c.estimatedBudget <= 40000) buckets[2].count++;
      else if (c.estimatedBudget <= 70000) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [customers]);

  const serviceTrend = useMemo(
    () => [
      { day: 'Mon', bookings: 5, completed: 4 },
      { day: 'Tue', bookings: 7, completed: 6 },
      { day: 'Wed', bookings: 4, completed: 5 },
      { day: 'Thu', bookings: 9, completed: 7 },
      { day: 'Fri', bookings: 8, completed: 8 },
      { day: 'Sat', bookings: 11, completed: 9 },
      { day: 'Sun', bookings: 6, completed: 5 },
    ],
    []
  );

  const urgentRepairs = useMemo(
    () =>
      serviceRequests
        .filter((r) => r.status === 'Awaiting Customer Approval' || r.status === 'Ready for Collection' || r.status === 'Under Inspection')
        .slice(0, 5),
    [serviceRequests]
  );

  const pendingFollowUps = useMemo(
    () => customers.filter((c) => c.leadStage === 'Follow-up Required').slice(0, 5),
    [customers]
  );

  const kpiRows = [
    { label: 'Total Conversations', value: stats.totalConvs, icon: MessageSquare, color: 'text-blue-700 dark:text-blue-400', route: '/inbox' },
    { label: "Today's WA Enquiries", value: stats.todaysEnquiries, icon: Sparkles, color: 'text-sky-600 dark:text-sky-400', route: '/customers/enquiries' },
    { label: 'AI-Handled Chats', value: stats.aiHandled, icon: Bot, color: 'text-emerald-600 dark:text-emerald-400', route: '/ai-assistant' },
    { label: 'Human-Handled Chats', value: stats.humanHandled, icon: UserCheck, color: 'text-violet-600 dark:text-violet-400', route: '/live-conversations' },
    { label: 'Pending Replies', value: stats.pendingReplies, icon: AlertCircle, color: 'text-amber-600 dark:text-amber-400', route: '/inbox' },
    { label: 'Sales Enquiries', value: stats.newSalesEnquiries, icon: Users, color: 'text-indigo-600 dark:text-indigo-400', route: '/customers/enquiries' },
    { label: 'Active Follow-ups', value: stats.activeFollowUps, icon: CalendarClock, color: 'text-rose-600 dark:text-rose-400', route: '/customers/follow-ups' },
    { label: 'Total Mobile Models', value: stats.totalModels, icon: Smartphone, color: 'text-slate-700 dark:text-slate-300', route: '/products/catalogue' },
    { label: 'Available Models', value: stats.availableMobiles, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', route: '/products/catalogue' },
    { label: 'Active Service Req.', value: stats.activeServices, icon: Wrench, color: 'text-blue-700 dark:text-blue-400', route: '/service/repairs' },
    { label: 'Pending Repairs', value: stats.pendingRepairs, icon: Clock, color: 'text-amber-600 dark:text-amber-400', route: '/service/repairs' },
    { label: 'Completed Repairs', value: stats.completedRepairs, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', route: '/service/completed' },
  ];

  return (
    <div className="space-y-3">
      <PageToolbar
        title={mode === 'analytics' ? 'Business Analytics & Intelligence' : 'Executive Operations Dashboard'}
        subtitle="Real-time overview of WhatsApp AI automation, sales enquiries, inventory & repair desk (Demo Data)"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-[11px]">
              {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-2.5 py-1 rounded capitalize font-medium ${
                    period === p
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => navigate('/inbox')}
              className="px-2.5 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Open Inbox
            </button>
          </div>
        }
      />

      {/* System Status Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="flex items-center justify-between px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <div>
              <p className="text-[11px] text-slate-500">Avg. Simulated Response Time</p>
              <p className="text-xs font-bold tabular-nums">1.4 sec (AI) / 4m 12s (Staff)</p>
            </div>
          </div>
          <Badge tone="blue">99.2% SLA</Badge>
        </div>
        <div className="flex items-center justify-between px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Wifi className="h-4 w-4 text-emerald-600" />
            <div>
              <p className="text-[11px] text-slate-500">WhatsApp API Status</p>
              <p className="text-xs font-bold">{integrationConfig.whatsapp.apiStatus}</p>
            </div>
          </div>
          <Badge tone="green">Webhook OK</Badge>
        </div>
        <div className="flex items-center justify-between px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-violet-600" />
            <div>
              <p className="text-[11px] text-slate-500">AI Assistant Mode</p>
              <p className="text-xs font-bold">
                {aiConfig.enabled ? `Enabled • ${aiConfig.mode.toUpperCase()}` : 'Paused'}
              </p>
            </div>
          </div>
          <Badge tone={aiConfig.enabled ? 'green' : 'amber'}>Tamil / Tanglish / EN</Badge>
        </div>
      </div>

      {/* Compact 12-Metric Enterprise Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
        {kpiRows.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={() => navigate(kpi.route)}
              className="text-left p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <Icon className={`h-3.5 w-3.5 ${kpi.color}`} />
                <ArrowUpRight className="h-3 w-3 text-slate-300 group-hover:text-blue-600" />
              </div>
              <p className="text-lg font-bold tabular-nums mt-1 text-slate-900 dark:text-white leading-tight">
                {kpi.value}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{kpi.label}</p>
            </button>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-7 p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-xs font-semibold">WhatsApp Activity: AI vs Manual Responses & Enquiries</h2>
              <p className="text-[11px] text-slate-500">Simulated message & enquiry volume ({period} view)</p>
            </div>
            <Badge tone="blue">Live Sim</Badge>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyEnquiryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="aiReplies" name="AI Responses" fill="#1d4ed8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="manualReplies" name="Human Staff" fill="#7c3aed" radius={[3, 3, 0, 0]} />
                <Bar dataKey="enquiries" name="New Enquiries" fill="#059669" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-xs font-semibold">Popular Mobile Brands (Enquiry Share)</h2>
              <p className="text-[11px] text-slate-500">Based on live model enquiry counts</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandPopularity} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="brand" type="category" width={78} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
                <Bar dataKey="enquiries" name="Enquiries" fill="#0284c7" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-xs font-semibold mb-1">Most Requested Mobile Models</h2>
          <p className="text-[11px] text-slate-500 mb-2">Top 6 models queried on WhatsApp</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topModels}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-15} textAnchor="end" height={42} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Bar dataKey="count" name="Requests" fill="#2563eb" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-xs font-semibold mb-1">Customer Budget Distribution</h2>
          <p className="text-[11px] text-slate-500 mb-2">Lead distribution across INR tiers</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={budgetDistribution}
                  dataKey="count"
                  nameKey="range"
                  cx="50%"
                  cy="50%"
                  innerRadius={34}
                  outerRadius={62}
                  paddingAngle={2}
                >
                  {budgetDistribution.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-xs font-semibold mb-1">Service & Repair Trends</h2>
          <p className="text-[11px] text-slate-500 mb-2">Daily bookings vs completed handovers</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={serviceTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="bookings" name="Booked" stroke="#d97706" strokeWidth={2} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke="#059669" strokeWidth={2} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Recent WhatsApp Conversations */}
        <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
            <h3 className="text-xs font-semibold">Recent WhatsApp Conversations</h3>
            <button onClick={() => navigate('/inbox')} className="text-[11px] text-blue-600 hover:underline">
              Open Inbox
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {conversations.slice(0, 5).map((c) => (
              <button
                key={c.id}
                onClick={() => navigate(`/inbox?conv=${c.id}`)}
                className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold truncate">{c.customerName}</span>
                    <Badge tone={c.handler === 'ai' ? 'blue' : 'purple'}>{c.handler.toUpperCase()}</Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{c.lastMessagePreview}</p>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                  {formatShortTime(c.lastMessageTime)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Pending Follow-ups */}
        <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
            <h3 className="text-xs font-semibold">Pending Sales Follow-ups</h3>
            <button onClick={() => navigate('/customers/follow-ups')} className="text-[11px] text-blue-600 hover:underline">
              View All
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingFollowUps.map((cust) => (
              <div
                key={cust.id}
                className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{cust.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {cust.interestedModels[0]} • Budget {formatINR(cust.estimatedBudget)}
                  </p>
                </div>
                <Badge tone="amber">{cust.followUpDate}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Urgent Service Requests */}
        <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
            <h3 className="text-xs font-semibold">Urgent & Active Service Tickets</h3>
            <button onClick={() => navigate('/service/repairs')} className="text-[11px] text-blue-600 hover:underline">
              Manage Repairs
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {urgentRepairs.map((srv) => (
              <div
                key={srv.id}
                onClick={() => navigate('/service/repairs')}
                className="px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-blue-700 dark:text-blue-400">
                      {srv.id}
                    </span>
                    <span className="text-xs font-medium truncate">
                      {srv.brand} {srv.model}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{srv.customerName} • {srv.serviceCategory}</p>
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
