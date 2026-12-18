import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Bot,
  Building2,
  CheckCircle2,
  KeyRound,
  LogOut,
  Plug,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  Wifi,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { LegendaryOneLogo, LeoAppIcon } from '../../components/common/BrandLogo';
import { Badge, ConfirmDialog, PageToolbar } from '../../components/common/UIPrimitives';
import { formatDateTime } from '../../utils/formatters';

export const IntegrationSettingsPage: React.FC = () => {
  const { integrationConfig, updateIntegrationConfig, syncIntegrationsSim, mobiles, knowledgeBase } =
    useAppStore();
  const [waDraft, setWaDraft] = useState(integrationConfig.whatsapp);
  const [aiDraft, setAiDraft] = useState(integrationConfig.ai);
  const [testing, setTesting] = useState(false);

  const handleTest = (target: 'WhatsApp' | 'AI') => {
    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      toast.success(`${target} Simulation Test passed (Local Demo Latency: 38ms)`);
    }, 450);
  };

  const handleSync = () => {
    updateIntegrationConfig({ whatsapp: waDraft, ai: aiDraft });
    syncIntegrationsSim();
    toast.success(`Synchronized ${mobiles.length} products & ${knowledgeBase.length} KB entries (Simulation)`);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Integration Settings (Simulation Mode)"
        subtitle="Future-ready configuration layout for WhatsApp Business API & AI Engine — uses masked dummy placeholders only"
        actions={
          <button
            onClick={handleSync}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Synchronize All
          </button>
        }
      />

      <div className="p-2.5 rounded border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          <strong>Simulation Mode Active:</strong> No real WhatsApp Business API credentials or paid AI keys are requested, stored, or transmitted. All fields below are masked demonstration placeholders.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
        {/* WhatsApp Business API Simulation */}
        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="font-semibold flex items-center gap-1.5">
              <Plug className="h-4 w-4 text-emerald-600" /> WhatsApp Business API (Demo)
            </span>
            <Badge tone="green">
              <Wifi className="h-3 w-3" /> {integrationConfig.whatsapp.apiStatus}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold block mb-1">Business Account Name</label>
              <input
                value={waDraft.businessName}
                onChange={(e) => setWaDraft({ ...waDraft, businessName: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold block mb-1">Business Phone Number</label>
              <input
                value={waDraft.phoneNumber}
                onChange={(e) => setWaDraft({ ...waDraft, phoneNumber: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold block mb-1">WABA ID (Placeholder)</label>
              <input
                value={waDraft.wabaId}
                readOnly
                className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold block mb-1">Phone Number ID (Placeholder)</label>
              <input
                value={waDraft.phoneNumberId}
                readOnly
                className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold block mb-1">Access Token Placeholder (Masked)</label>
            <input
              value={waDraft.accessTokenMasked}
              readOnly
              className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold block mb-1">Webhook URL Placeholder</label>
            <input
              value={waDraft.webhookUrl}
              readOnly
              className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 font-mono text-[11px]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-[11px] text-slate-500">
              Webhook: <strong className="text-emerald-600">Verified (Sim)</strong> • Last Sync:{' '}
              {formatDateTime(integrationConfig.whatsapp.lastSyncAt)}
            </div>
            <button
              onClick={() => handleTest('WhatsApp')}
              disabled={testing}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
          </div>
        </div>

        {/* AI Integration Simulation */}
        <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="font-semibold flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-blue-600" /> AI Engine Integration (Simulation)
            </span>
            <Badge tone="blue">{integrationConfig.ai.kbSyncStatus}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold block mb-1">AI Provider</label>
              <select
                value={aiDraft.provider}
                onChange={(e) => setAiDraft({ ...aiDraft, provider: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>LEO Rule-Based Local Engine (Simulation)</option>
                <option>Simulated Enterprise LLM Connector</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold block mb-1">Simulated Model</label>
              <select
                value={aiDraft.model}
                onChange={(e) => setAiDraft({ ...aiDraft, model: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>leo-commerce-assistant-sim-v2</option>
                <option>leo-multilingual-tamil-sim</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold block mb-1">API Key Placeholder (Masked)</label>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-slate-400" />
              <input
                value={aiDraft.apiKeyMasked}
                readOnly
                className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between text-[11px]">
              <span>Simulated Monthly Usage</span>
              <span className="font-bold tabular-nums">
                {integrationConfig.ai.simulatedUsed.toLocaleString()} / {aiDraft.monthlyLimit.toLocaleString()} msgs
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{
                  width: `${Math.min(100, (integrationConfig.ai.simulatedUsed / aiDraft.monthlyLimit) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] text-slate-500">
              KB Synced: {formatDateTime(integrationConfig.ai.kbLastSyncedAt)}
            </span>
            <button
              onClick={() => handleTest('AI')}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              Test AI Engine
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BusinessSettingsPage: React.FC = () => {
  const { businessSettings, updateBusinessSettings, resetDemoData } = useAppStore();
  const [draft, setDraft] = useState(businessSettings);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessSettings(draft);
    toast.success('Business settings saved');
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Business Settings"
        subtitle="Store identity, working hours, and demonstration data management"
        actions={
          <button
            onClick={() => setResetOpen(true)}
            className="px-3 py-1.5 rounded border border-rose-300 dark:border-rose-800 text-rose-600 text-xs font-medium flex items-center gap-1 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset All Demo Data
          </button>
        }
      />

      <form
        onSubmit={handleSave}
        className="p-4 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs max-w-3xl"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Building2 className="h-4 w-4 text-blue-600" />
          <span className="font-semibold">Shop Profile & Storefront Details (Internal & AI Reference)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Shop Name</label>
            <input
              value={draft.shopName}
              onChange={(e) => setDraft({ ...draft, shopName: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Software Subtitle</label>
            <input
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Business WhatsApp Phone</label>
            <input
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Support Email</label>
            <input
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Showroom Address</label>
            <input
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Working Hours</label>
            <input
              value={draft.workingHours}
              onChange={(e) => setDraft({ ...draft, workingHours: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Currency</label>
            <input
              value={draft.currency}
              readOnly
              className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60"
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold mb-1">Demo Disclaimer Note</label>
          <input
            value={draft.gstNote}
            onChange={(e) => setDraft({ ...draft, gstNote: e.target.value })}
            className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center gap-1.5"
        >
          <Save className="h-3.5 w-3.5" /> Save Business Settings
        </button>
      </form>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          toast.success('Demo data restored');
        }}
        title="Reset All Demonstration Data"
        message="Restore all LocalStorage data back to the initial LEO Mobile Shop demonstration dataset?"
        confirmLabel="Reset Now"
        danger
      />
    </div>
  );
};

export const ActivityLogsPage: React.FC = () => {
  const { activityLogs } = useAppStore();
  const [search, setSearch] = useState('');

  const filtered = activityLogs.filter((l) =>
    `${l.actor} ${l.action} ${l.module} ${l.details}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <PageToolbar
        title="System Activity Logs"
        subtitle="Audit log of administrator actions, AI automations, catalogue updates, and repair transitions"
      />
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter activity logs..."
        className="w-full max-w-sm px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
      />
      <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
            <tr>
              <th className="px-3 py-2">Timestamp</th>
              <th className="px-3 py-2">Actor</th>
              <th className="px-3 py-2">Module</th>
              <th className="px-3 py-2">Action</th>
              <th className="px-3 py-2">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="px-3 py-2 text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                  {formatDateTime(log.timestamp)}
                </td>
                <td className="px-3 py-2 font-medium">{log.actor}</td>
                <td className="px-3 py-2">
                  <Badge tone="blue">{log.module}</Badge>
                </td>
                <td className="px-3 py-2 font-semibold flex items-center gap-1.5">
                  <Activity className="h-3 w-3 text-emerald-600" />
                  {log.action}
                </td>
                <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { businessSettings, session, logoutDemo, theme, toggleTheme } = useAppStore();

  return (
    <div className="space-y-3">
      <PageToolbar title="Administrator Profile & Software Info" subtitle="Demo session overview and Legendary One branding" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-4 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-3">
            <LeoAppIcon size="lg" />
            <div>
              <h3 className="text-sm font-bold">{businessSettings.adminName}</h3>
              <p className="text-slate-500">{businessSettings.adminRole}</p>
              <p className="text-[11px] font-mono text-blue-600">{session.email || 'admin@legendaryone.in'}</p>
            </div>
          </div>
          <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-1">
            <p>
              <strong>Session Type:</strong> Frontend Demo Session (LocalStorage)
            </p>
            <p>
              <strong>Signed In:</strong> {session.loginTime ? formatDateTime(session.loginTime) : 'Active'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 font-medium"
            >
              Theme: {theme === 'light' ? 'Light (Switch to Dark)' : 'Dark (Switch to Light)'}
            </button>
            <button
              onClick={() => {
                logoutDemo();
                navigate('/login');
              }}
              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium flex items-center gap-1"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="p-4 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-3">
            <LegendaryOneLogo className="h-10 w-10" />
            <div>
              <h3 className="text-sm font-bold">Developed by Legendary One</h3>
              <p className="text-slate-500">Where Innovation Meets Excellence</p>
              <a
                href="https://www.legendaryone.in"
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                www.legendaryone.in
              </a>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <p className="font-semibold">Keyboard Shortcuts</p>
            <p className="text-slate-500">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Ctrl + K</kbd> — Open Global Search
            </p>
            <p className="text-slate-500">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Ctrl + B</kbd> — Toggle Navigation Sidebar
            </p>
            <p className="text-slate-500">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Esc</kbd> — Close Modals & Drawers
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead, dismissNotification } = useAppStore();
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = notifications.filter((n) => (typeFilter === 'all' ? true : n.type === typeFilter));

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Application Notification Center"
        subtitle="Centralized alerts for WhatsApp messages, AI handovers, follow-ups, service bookings, and stock changes"
        actions={
          <button
            onClick={() => {
              markAllNotificationsRead();
              toast.success('All notifications marked as read');
            }}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Mark All Read
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {[
          ['all', 'All'],
          ['new_message', 'New Messages'],
          ['handover', 'AI Handover'],
          ['pending_reply', 'Pending Replies'],
          ['followup', 'Follow-ups'],
          ['service_booking', 'Service Bookings'],
          ['repair_approval', 'Repair Approvals'],
          ['completed_repair', 'Completed Repairs'],
          ['stock_change', 'Stock Changes'],
          ['integration_error', 'Integration Alerts'],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTypeFilter(k)}
            className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
              typeFilter === k
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.map((n) => (
          <div
            key={n.id}
            className={`p-3 flex items-start justify-between gap-3 text-xs ${
              !n.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
            }`}
          >
            <div
              onClick={() => {
                markNotificationRead(n.id);
                navigate(n.route);
              }}
              className="cursor-pointer flex-1"
            >
              <div className="flex items-center gap-2">
                <Bell className={`h-3.5 w-3.5 ${!n.read ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className="font-bold">{n.title}</span>
                {!n.read && <Badge tone="blue">Unread</Badge>}
                <span className="text-[10px] text-slate-400 ml-auto tabular-nums">
                  {formatDateTime(n.timestamp)}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
            </div>
            <button
              onClick={() => {
                dismissNotification(n.id);
                toast.success('Notification dismissed');
              }}
              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              title="Dismiss"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
