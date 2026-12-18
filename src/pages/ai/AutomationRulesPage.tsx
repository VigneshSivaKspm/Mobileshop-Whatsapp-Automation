import React, { useState } from 'react';
import { ArrowRight, Copy, Edit2, Plus, Trash2, Workflow } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AutomationRule } from '../../types';
import { Badge, ConfirmDialog, Modal, PageToolbar } from '../../components/common/UIPrimitives';
import { formatDateTime } from '../../utils/formatters';

export const AutomationRulesPage: React.FC = () => {
  const {
    automationRules,
    automationLogs,
    addAutomationRule,
    updateAutomationRule,
    duplicateAutomationRule,
    deleteAutomationRule,
  } = useAppStore();

  const [tab, setTab] = useState<'builder' | 'history'>('builder');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AutomationRule | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState('');
  const [keywords, setKeywords] = useState('');
  const [condition, setCondition] = useState('');
  const [action, setAction] = useState('');
  const [actionDescription, setActionDescription] = useState('');
  const [priority, setPriority] = useState(5);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setTrigger('Customer asks about offers');
    setKeywords('offer, discount, deal');
    setCondition('Active mobile stock available');
    setAction('Send promotional offer list');
    setActionDescription('Queries Pricing & Offers and sends discounted models');
    setPriority(automationRules.length + 1);
    setModalOpen(true);
  };

  const openEdit = (rule: AutomationRule) => {
    setEditing(rule);
    setName(rule.name);
    setTrigger(rule.trigger);
    setKeywords(rule.triggerKeywords.join(', '));
    setCondition(rule.condition);
    setAction(rule.action);
    setActionDescription(rule.actionDescription);
    setPriority(rule.priority);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      trigger: trigger.trim(),
      triggerKeywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      condition: condition.trim(),
      action: action.trim(),
      actionDescription: actionDescription.trim(),
      enabled: editing ? editing.enabled : true,
      priority: Number(priority) || 1,
    };
    if (editing) {
      updateAutomationRule(editing.id, payload);
      toast.success('Automation rule updated');
    } else {
      addAutomationRule(payload);
      toast.success('Automation rule created');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Automation Rules & Workflows"
        subtitle="Visual WhatsApp AI workflow builder with trigger-condition-action pipelines and simulated execution history"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
              <button
                onClick={() => setTab('builder')}
                className={`px-2.5 py-1 rounded font-medium ${
                  tab === 'builder' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Workflow Rules ({automationRules.length})
              </button>
              <button
                onClick={() => setTab('history')}
                className={`px-2.5 py-1 rounded font-medium ${
                  tab === 'history' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Execution History ({automationLogs.length})
              </button>
            </div>
            <button
              onClick={openCreate}
              className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> New Rule
            </button>
          </div>
        }
      />

      {tab === 'builder' ? (
        <div className="space-y-2.5">
          {automationRules.map((rule) => (
            <div
              key={rule.id}
              className={`p-3 rounded border bg-white dark:bg-slate-900 transition-opacity ${
                rule.enabled
                  ? 'border-slate-200 dark:border-slate-800'
                  : 'border-slate-200/70 dark:border-slate-800/60 opacity-65'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Workflow className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                  <span className="text-xs font-bold">{rule.name}</span>
                  <Badge tone="neutral">Priority #{rule.priority}</Badge>
                  <Badge tone={rule.enabled ? 'green' : 'amber'}>
                    {rule.enabled ? 'Active' : 'Disabled'}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[11px] text-slate-400 tabular-nums mr-2">
                    Runs: {rule.executionCount}
                  </span>
                  <button
                    onClick={() => {
                      updateAutomationRule(rule.id, { enabled: !rule.enabled });
                      toast.success(`Rule ${rule.enabled ? 'disabled' : 'enabled'}`);
                    }}
                    className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {rule.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    onClick={() => openEdit(rule)}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      duplicateAutomationRule(rule.id);
                      toast.success('Rule duplicated');
                    }}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Duplicate"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteId(rule.id)}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Connected Visual Workflow Nodes */}
              <div className="mt-2.5 grid grid-cols-1 md:grid-cols-11 items-center gap-2 text-xs">
                <div className="md:col-span-3 p-2 rounded bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                  <span className="text-[10px] font-bold uppercase text-blue-700 dark:text-blue-300 block">
                    1. Trigger
                  </span>
                  <p className="font-semibold mt-0.5">{rule.trigger}</p>
                  {rule.triggerKeywords.length > 0 && (
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                      Keywords: {rule.triggerKeywords.join(', ')}
                    </p>
                  )}
                </div>

                <div className="hidden md:flex justify-center text-slate-400">
                  <ArrowRight className="h-4 w-4" />
                </div>

                <div className="md:col-span-3 p-2 rounded bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                  <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300 block">
                    2. Condition Gate
                  </span>
                  <p className="font-medium mt-0.5">{rule.condition}</p>
                </div>

                <div className="hidden md:flex justify-center text-slate-400">
                  <ArrowRight className="h-4 w-4" />
                </div>

                <div className="md:col-span-3 p-2 rounded bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
                    3. Automated Action
                  </span>
                  <p className="font-semibold mt-0.5">{rule.action}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{rule.actionDescription}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2">Timestamp</th>
                <th className="px-3 py-2">Rule Name</th>
                <th className="px-3 py-2">Trigger</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Result</th>
                <th className="px-3 py-2">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {automationLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-3 py-2 font-semibold">{log.ruleName}</td>
                  <td className="px-3 py-2">{log.trigger}</td>
                  <td className="px-3 py-2">{log.action}</td>
                  <td className="px-3 py-2">{log.customerName}</td>
                  <td className="px-3 py-2">
                    <Badge tone={log.result === 'Handover Triggered' ? 'amber' : 'green'}>
                      {log.result}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-[11px] text-slate-500 max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Automation Rule' : 'Create Automation Rule'}
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <div className="sm:col-span-3">
              <label className="block font-semibold mb-1">Rule Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Priority</label>
              <input
                type="number"
                min={1}
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Trigger Event</label>
            <input
              required
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Trigger Keywords (comma separated)</label>
            <input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Condition</label>
            <input
              required
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Automated Action</label>
            <input
              required
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Action Description</label>
            <textarea
              rows={2}
              value={actionDescription}
              onChange={(e) => setActionDescription(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded bg-blue-700 text-white font-medium">
              Save Rule
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteAutomationRule(deleteId);
            toast.success('Rule deleted');
          }
        }}
        title="Delete Automation Rule"
        message="Remove this automation workflow rule? Existing execution history logs will remain."
        confirmLabel="Delete Rule"
        danger
      />
    </div>
  );
};
