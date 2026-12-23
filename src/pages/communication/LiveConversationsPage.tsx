import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Radio, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { formatShortTime } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

export const LiveConversationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { session, activeBranchId, conversations, toggleConversationHandler } = useAppStore();
  const [filterHandler, setFilterHandler] = useState<'all' | 'ai' | 'human'>('all');
  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);

  const liveThreads = useMemo(
    () =>
      filterByBranch(conversations, effectiveBranchId).filter((c) => {
        if (c.status === 'Resolved') return false;
        if (filterHandler !== 'all' && c.handler !== filterHandler) return false;
        return true;
      }),
    [conversations, filterHandler, effectiveBranchId]
  );

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Live Conversations Monitor"
        subtitle="Real-time view of active AI and human-handled WhatsApp sessions (Simulated Live Feed)"
        actions={
          <div className="flex items-center gap-1.5">
            {(['all', 'ai', 'human'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterHandler(f)}
                className={`px-2.5 py-1 rounded text-xs font-medium border uppercase ${
                  filterHandler === f
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                }`}
              >
                {f === 'all' ? `All Active (${liveThreads.length})` : f === 'ai' ? 'AI Handled' : 'Human Staff'}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {liveThreads.slice(0, 24).map((c) => (
          <div
            key={c.id}
            className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-xs font-bold truncate">{c.customerName}</span>
                </div>
                <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                  {formatShortTime(c.lastMessageTime)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Radio className="h-3 w-3 text-emerald-600" />
                <span>{c.customerPhone}</span>
                <span>•</span>
                <span>{c.messages.length} msgs</span>
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-2 line-clamp-2 bg-slate-50 dark:bg-slate-800/70 p-2 rounded border border-slate-100 dark:border-slate-800">
                {c.lastMessagePreview}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1">
                <Badge tone={c.handler === 'ai' ? 'blue' : 'purple'}>
                  {c.handler === 'ai' ? (
                    <span className="flex items-center gap-1">
                      <Bot className="h-3 w-3" /> AI
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <UserCheck className="h-3 w-3" /> Staff
                    </span>
                  )}
                </Badge>
                <Badge tone={c.status === 'Pending Reply' ? 'amber' : 'neutral'}>{c.status}</Badge>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    const next = c.handler === 'ai' ? 'human' : 'ai';
                    toggleConversationHandler(c.id, next);
                    toast.success(`Switched ${c.customerName} to ${next.toUpperCase()}`);
                  }}
                  className="px-2 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {c.handler === 'ai' ? 'Take Over' : 'Enable AI'}
                </button>
                <button
                  onClick={() => navigate(`/inbox?conv=${c.id}`)}
                  className="px-2 py-1 rounded bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-medium flex items-center gap-1"
                >
                  Open <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
