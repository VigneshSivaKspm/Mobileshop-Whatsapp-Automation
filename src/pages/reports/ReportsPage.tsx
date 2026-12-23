import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { exportToCSV, formatINR } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

export const ReportsPage: React.FC<{ reportType: 'enquiries' | 'ai' | 'service' }> = ({
  reportType,
}) => {
  const {
    session,
    activeBranchId,
    salesEnquiries,
    mobiles,
    customers,
    automationRules,
    automationLogs,
    conversations,
    serviceRequests,
  } = useAppStore();

  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);
  const scopedEnquiries = useMemo(
    () => filterByBranch(salesEnquiries, effectiveBranchId),
    [salesEnquiries, effectiveBranchId]
  );
  const scopedRepairs = useMemo(
    () => filterByBranch(serviceRequests, effectiveBranchId),
    [serviceRequests, effectiveBranchId]
  );
  const scopedCustomers = useMemo(
    () => filterByBranch(customers, effectiveBranchId),
    [customers, effectiveBranchId]
  );
  const scopedConvs = useMemo(
    () => filterByBranch(conversations, effectiveBranchId),
    [conversations, effectiveBranchId]
  );

  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [dateFrom, setDateFrom] = useState('2026-12-01');
  const [dateTo, setDateTo] = useState('2026-12-18');
  const [search, setSearch] = useState('');

  const chartData = useMemo(() => {
    if (reportType === 'enquiries') {
      const counts: Record<string, number> = {};
      scopedEnquiries.forEach((e) => {
        counts[e.interestedBrand] = (counts[e.interestedBrand] ?? 0) + 1;
      });
      return Object.entries(counts).map(([name, enquiries]) => ({
        name,
        enquiries,
        executions: 0,
        total: 0,
        completed: 0,
      }));
    }
    if (reportType === 'ai') {
      return automationRules.slice(0, 8).map((r) => ({
        name: r.name.split(' ').slice(0, 2).join(' '),
        enquiries: 0,
        executions: r.executionCount,
        total: 0,
        completed: 0,
      }));
    }
    const techMap: Record<string, { total: number; completed: number }> = {};
    scopedRepairs.forEach((s) => {
      const shortTech = s.assignedTechnician.split(' ')[0];
      if (!techMap[shortTech]) techMap[shortTech] = { total: 0, completed: 0 };
      techMap[shortTech].total++;
      if (s.status === 'Completed' || s.status === 'Ready for Collection') techMap[shortTech].completed++;
    });
    return Object.entries(techMap).map(([name, val]) => ({
      name,
      enquiries: 0,
      executions: 0,
      total: val.total,
      completed: val.completed,
    }));
  }, [reportType, scopedEnquiries, automationRules, scopedRepairs]);

  const trendSeries = useMemo(() => {
    const labels =
      granularity === 'daily'
        ? ['9 AM', '12 PM', '3 PM', '6 PM', '9 PM']
        : granularity === 'monthly'
          ? ['Aug', 'Sep', 'Oct', 'Nov', 'Dec']
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return labels.map((l, idx) => ({
      period: l,
      volume: 18 + idx * 7 + (reportType === 'ai' ? 35 : 0),
      conversions: 6 + idx * 3,
    }));
  }, [granularity, reportType]);

  const handleExport = () => {
    if (reportType === 'enquiries') {
      exportToCSV('leo-enquiry-report-demo.csv', scopedEnquiries);
    } else if (reportType === 'ai') {
      exportToCSV('leo-ai-automation-report-demo.csv', automationLogs);
    } else {
      exportToCSV('leo-service-report-demo.csv', scopedRepairs);
    }
    toast.success('Report exported as CSV');
  };

  const title =
    reportType === 'enquiries'
      ? 'Customer & Sales Enquiry Reports'
      : reportType === 'ai'
        ? 'AI Automation & WhatsApp Performance Reports'
        : 'Service, Repair & Technician Reports';

  return (
    <div className="space-y-3">
      <PageToolbar
        title={title}
        subtitle={`Simulated business intelligence (${dateFrom} to ${dateTo} • ${granularity} aggregation)`}
        actions={
          <div className="flex flex-wrap items-center gap-1.5 no-print">
            <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
              {(['daily', 'weekly', 'monthly'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGranularity(g)}
                  className={`px-2 py-1 rounded capitalize font-medium ${
                    granularity === g ? 'bg-blue-700 text-white' : ''
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <button
              onClick={handleExport}
              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1"
            >
              <Download className="h-3.5 w-3.5" /> CSV Export
            </button>
            <button
              onClick={() => window.print()}
              className="px-2.5 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Printer className="h-3.5 w-3.5" /> Print Report
            </button>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs no-print">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search report table..."
          className="w-full sm:w-64 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
        />
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">From:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
          <span className="text-slate-500">To:</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>
        <span className="ml-auto text-[11px] text-slate-400">
          {scopedConvs.length} chats • {scopedCustomers.length} customers • {mobiles.length} models
        </span>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h3 className="text-xs font-semibold mb-2">
            {reportType === 'enquiries'
              ? 'Enquiries by Brand'
              : reportType === 'ai'
                ? 'Automation Rule Executions'
                : 'Technician Workload & Completions'}
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {reportType === 'enquiries' && <Bar dataKey="enquiries" fill="#1d4ed8" radius={[3, 3, 0, 0]} />}
                {reportType === 'ai' && <Bar dataKey="executions" fill="#0284c7" radius={[3, 3, 0, 0]} />}
                {reportType === 'service' && (
                  <>
                    <Bar dataKey="total" name="Assigned" fill="#d97706" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="completed" name="Ready/Done" fill="#059669" radius={[3, 3, 0, 0]} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h3 className="text-xs font-semibold mb-2">Trend Over Selected Period ({granularity})</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendSeries}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="volume" name="Activity Volume" stroke="#1d4ed8" strokeWidth={2} />
                <Line type="monotone" dataKey="conversions" name="Resolved / Converted" stroke="#059669" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Report Table */}
      <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        {reportType === 'enquiries' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2">Enquiry ID</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Brand & Model</th>
                <th className="px-3 py-2">Budget</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Lead Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scopedEnquiries
                .filter((e) => `${e.customerName} ${e.interestedModel} ${e.interestedBrand}`.toLowerCase().includes(search.toLowerCase()))
                .slice(0, 25)
                .map((e) => (
                  <tr key={e.id}>
                    <td className="px-3 py-2 font-mono">{e.id}</td>
                    <td className="px-3 py-2 font-semibold">{e.customerName}</td>
                    <td className="px-3 py-2">
                      {e.interestedBrand} {e.interestedModel}
                    </td>
                    <td className="px-3 py-2 tabular-nums font-bold">{formatINR(e.budget)}</td>
                    <td className="px-3 py-2">{e.source}</td>
                    <td className="px-3 py-2">
                      <Badge tone="blue">{e.stage}</Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {reportType === 'ai' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2">Rule ID</th>
                <th className="px-3 py-2">Automation Rule</th>
                <th className="px-3 py-2">Trigger</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Executions</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {automationRules
                .filter((r) => `${r.name} ${r.trigger}`.toLowerCase().includes(search.toLowerCase()))
                .map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono">{r.id}</td>
                    <td className="px-3 py-2 font-semibold">{r.name}</td>
                    <td className="px-3 py-2">{r.trigger}</td>
                    <td className="px-3 py-2">{r.action}</td>
                    <td className="px-3 py-2 tabular-nums font-bold">{r.executionCount}</td>
                    <td className="px-3 py-2">
                      <Badge tone={r.enabled ? 'green' : 'neutral'}>{r.enabled ? 'Active' : 'Paused'}</Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {reportType === 'service' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2">Ticket</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Device</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Technician</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scopedRepairs
                .filter((s) => `${s.id} ${s.customerName} ${s.model} ${s.assignedTechnician}`.toLowerCase().includes(search.toLowerCase()))
                .slice(0, 25)
                .map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2 font-mono font-bold">{s.id}</td>
                    <td className="px-3 py-2 font-semibold">{s.customerName}</td>
                    <td className="px-3 py-2">
                      {s.brand} {s.model}
                    </td>
                    <td className="px-3 py-2">{s.serviceCategory}</td>
                    <td className="px-3 py-2">{s.assignedTechnician}</td>
                    <td className="px-3 py-2 tabular-nums font-bold">
                      {formatINR(s.finalCost ?? s.estimatedCost)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge tone={s.status === 'Completed' ? 'green' : 'amber'}>{s.status}</Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
