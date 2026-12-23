import React, { useState } from 'react';
import { ArrowRight, Copy, Edit2, Plus, Trash2 } from 'lucide-react';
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
      toast.success('Rule updated');
    } else {
      addAutomationRule(payload);
      toast.success('Rule created');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        title="Automation Rules"
        subtitle="Configure automated triggers and actions for incoming WhatsApp messages"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
              <button
                onClick={() => setTab('builder')}
                className={`px-3 py-1 rounded font-medium ${
                  tab === 'builder' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Rules ({automationRules.length})
              </button>
              <button
                onClick={() => setTab('history')}
                className={`px-3 py-1 rounded font-medium ${
                  tab === 'history' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                History ({automationLogs.length})
              </button>
            </div>
            <button
              onClick={openCreate}
              className="px-3 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> New Rule
            </button>
          </div>
        }
      />

      {tab === 'builder' ? (
        <>
          {/* Mobile Card List (Android App View) */}
          <div className="md:hidden space-y-2.5">
            {automationRules.map((rule) => (
              <div
                key={rule.id}
                className={`p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 ${!rule.enabled ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] font-bold">{rule.name}</span>
                  <button
                    onClick={() => {
                      updateAutomationRule(rule.id, { enabled: !rule.enabled });
                      toast.success(`Rule ${rule.enabled ? 'disabled' : 'enabled'}`);
                    }}
                  >
                    <Badge tone={rule.enabled ? 'green' : 'neutral'}>
                      {rule.enabled ? 'Active' : 'Paused'}
                    </Badge>
                  </button>
                </div>
                <p className="text-xs text-slate-500">When: {rule.trigger}</p>
                <p className="text-xs font-medium text-blue-700 dark:text-blue-300 flex items-center gap-1">
                  <ArrowRight className="h-3 w-3 shrink-0" /> {rule.action}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="text-slate-400 tabular-nums">{rule.executionCount} runs</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(rule)} className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        duplicateAutomationRule(rule.id);
                        toast.success('Rule duplicated');
                      }}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(rule.id)}
                      className="p-1.5 rounded-md border border-rose-200 dark:border-rose-800 text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Rule Name</th>
                <th className="px-4 py-2.5">When (Trigger)</th>
                <th className="px-4 py-2.5">Then (Action)</th>
                <th className="px-4 py-2.5">Runs</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {automationRules.map((rule) => (
                <tr
                  key={rule.id}
                  className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${!rule.enabled ? 'opacity-60' : ''}`}
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {rule.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{rule.trigger}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 dark:text-blue-300">
                      <ArrowRight className="h-3 w-3 shrink-0" />
                      {rule.action}
                    </span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">{rule.actionDescription}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums font-medium">{rule.executionCount}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        updateAutomationRule(rule.id, { enabled: !rule.enabled });
                        toast.success(`Rule ${rule.enabled ? 'disabled' : 'enabled'}`);
                      }}
                    >
                      <Badge tone={rule.enabled ? 'green' : 'neutral'}>
                        {rule.enabled ? 'Active' : 'Paused'}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => openEdit(rule)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        duplicateAutomationRule(rule.id);
                        toast.success('Rule duplicated');
                      }}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Duplicate"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(rule.id)}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <>
          {/* Mobile History Card List */}
          <div className="md:hidden space-y-2.5">
            {automationLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold">{log.ruleName}</span>
                  <Badge tone={log.result === 'Handover Triggered' ? 'amber' : 'green'}>
                    {log.result}
                  </Badge>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{log.customerName} • {log.action}</p>
                <p className="text-[11px] text-slate-400 tabular-nums">{formatDateTime(log.timestamp)}</p>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5">Rule Name</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {automationLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap tabular-nums">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-4 py-2.5 font-semibold">{log.ruleName}</td>
                  <td className="px-4 py-2.5">{log.customerName}</td>
                  <td className="px-4 py-2.5">{log.action}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone={log.result === 'Handover Triggered' ? 'amber' : 'green'}>
                      {log.result}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Rule' : 'Create Rule'}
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
            <label className="block font-semibold mb-1">Trigger</label>
            <input
              required
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Keywords (comma separated)</label>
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
            <label className="block font-semibold mb-1">Action</label>
            <input
              required
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Description</label>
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
        message="Remove this automation rule?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
