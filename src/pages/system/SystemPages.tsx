import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  CheckCircle2,
  LogOut,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { LegendaryOneLogo, LeoAppIcon } from '../../components/common/BrandLogo';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { formatDateTime } from '../../utils/formatters';

export const AdminProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { session, logoutDemo, theme, toggleTheme, branches, staffMembers } = useAppStore();
  const assignedBranch = branches.find((b) => b.id === session.branchId);

  return (
    <div className="space-y-4">
      <PageToolbar
        title="My Profile"
        subtitle="Account details, assigned branch, and application information"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-3">
            <LeoAppIcon size="lg" />
            <div>
              <h3 className="text-sm font-bold">{session.name}</h3>
              <p className="text-slate-500">{session.role}</p>
              <p className="text-[11px] font-mono text-blue-600">{session.email}</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <p className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-blue-600" />
              <strong>Access Scope:</strong>{' '}
              {assignedBranch ? `${assignedBranch.name} (${assignedBranch.city})` : `Owner • All ${branches.length} Branches`}
            </p>
            <p>
              <strong>Active Team:</strong> {staffMembers.filter((s) => s.status === 'Active').length} Staff across {branches.length} Branches
            </p>
            <p>
              <strong>Signed In:</strong> {session.loginTime ? formatDateTime(session.loginTime) : 'Active'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 font-medium"
            >
              Theme: {theme === 'light' ? 'Light (Switch to Dark)' : 'Dark (Switch to Light)'}
            </button>
            <button
              onClick={() => {
                logoutDemo();
                navigate('/login');
              }}
              className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-medium flex items-center gap-1"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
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
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <p className="font-semibold">Keyboard Shortcuts</p>
            <p className="text-slate-500">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Ctrl + K</kbd> — Quick Search
            </p>
            <p className="text-slate-500">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Ctrl + B</kbd> — Toggle Sidebar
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
    <div className="space-y-4">
      <PageToolbar
        title="Notification Center"
        subtitle="Alerts for WhatsApp messages, AI handovers, follow-ups, and repair updates"
        actions={
          <button
            onClick={() => {
              markAllNotificationsRead();
              toast.success('All notifications marked as read');
            }}
            className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Mark All Read
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {[
          ['all', 'All'],
          ['new_message', 'Messages'],
          ['handover', 'Handover'],
          ['followup', 'Follow-ups'],
          ['service_booking', 'Service Bookings'],
          ['repair_approval', 'Approvals'],
          ['completed_repair', 'Completed Repairs'],
          ['stock_change', 'Stock Alerts'],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTypeFilter(k)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
              typeFilter === k
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.map((n) => (
          <div
            key={n.id}
            className={`p-3.5 flex items-start justify-between gap-3 text-xs ${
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
                <span className="text-[11px] text-slate-400 ml-auto tabular-nums">
                  {formatDateTime(n.timestamp)}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
            </div>
            <button
              onClick={() => {
                dismissNotification(n.id);
                toast.success('Dismissed');
              }}
              className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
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
