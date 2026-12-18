import React, { useState } from 'react';
import { CalendarClock, Columns3, MessageSquare, Plus, Table } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { LeadStage } from '../../types';
import { Badge, Modal, PageToolbar } from '../../components/common/UIPrimitives';
import { formatINR } from '../../utils/formatters';

const LEAD_STAGES: LeadStage[] = [
  'New Enquiry',
  'Contacted',
  'Interested',
  'Product Suggested',
  'Awaiting Confirmation',
  'Follow-up Required',
  'Converted',
  'Closed',
];

export const SalesEnquiriesPage: React.FC = () => {
  const { salesEnquiries, customers, mobiles, addSalesEnquiry, updateSalesEnquiryStage } = useAppStore();
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [custId, setCustId] = useState(customers[0]?.id ?? '');
  const [modelName, setModelName] = useState(mobiles[0]?.model ?? 'iPhone 15');
  const [budget, setBudget] = useState('30000');
  const [notes, setNotes] = useState('');

  const filtered = salesEnquiries.filter((e) =>
    `${e.customerName} ${e.interestedBrand} ${e.interestedModel} ${e.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === custId);
    const mob = mobiles.find((m) => m.model === modelName);
    if (!cust) return;
    addSalesEnquiry({
      customerId: cust.id,
      customerName: cust.name,
      phone: cust.phone,
      interestedBrand: mob?.brand ?? 'Samsung',
      interestedModel: modelName,
      budget: Number(budget) || 25000,
      source: 'WhatsApp AI',
      stage: 'New Enquiry',
      assignedTo: 'AI + Staff',
      followUpDate: '2026-12-20',
      notes: notes.trim() || 'Sales enquiry logged',
    });
    toast.success('Sales enquiry created');
    setModalOpen(false);
    setNotes('');
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Sales Enquiries & Lead Pipeline"
        subtitle="Manage smartphone purchase leads across 8 pipeline stages via Kanban board or data table"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
              <button
                onClick={() => setView('kanban')}
                className={`px-2.5 py-1 rounded font-medium flex items-center gap-1 ${
                  view === 'kanban' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" /> Kanban
              </button>
              <button
                onClick={() => setView('table')}
                className={`px-2.5 py-1 rounded font-medium flex items-center gap-1 ${
                  view === 'table' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Table className="h-3.5 w-3.5" /> Table
              </button>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> New Enquiry
            </button>
          </div>
        }
      />

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search sales enquiries..."
        className="w-full max-w-sm px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
      />

      {view === 'kanban' ? (
        <div className="flex gap-2.5 overflow-x-auto pb-2">
          {LEAD_STAGES.map((stage) => {
            const items = filtered.filter((e) => e.stage === stage);
            return (
              <div
                key={stage}
                className="w-68 shrink-0 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex flex-col max-h-[68vh]"
              >
                <div className="px-2.5 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 rounded-t">
                  <span className="text-xs font-semibold">{stage}</span>
                  <Badge tone="blue">{items.length}</Badge>
                </div>
                <div className="p-2 space-y-2 overflow-y-auto flex-1">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5 text-xs shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold truncate">{item.customerName}</span>
                        <span className="text-[10px] font-mono text-slate-400">{item.id}</span>
                      </div>
                      <p className="text-[11px] font-medium text-blue-700 dark:text-blue-300">
                        {item.interestedBrand} {item.interestedModel}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Budget: {formatINR(item.budget)}</span>
                        <span>{item.source}</span>
                      </div>
                      <select
                        value={item.stage}
                        onChange={(e) => {
                          updateSalesEnquiryStage(item.id, e.target.value as LeadStage);
                          toast.success(`Moved ${item.customerName} to ${e.target.value}`);
                        }}
                        className="w-full px-1.5 py-1 rounded text-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      >
                        {LEAD_STAGES.map((st) => (
                          <option key={st} value={st}>
                            Move to: {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Interested Mobile</th>
                <th className="px-3 py-2">Budget</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Stage</th>
                <th className="px-3 py-2">Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-mono text-[11px]">{item.id}</td>
                  <td className="px-3 py-2">
                    <span className="font-semibold block">{item.customerName}</span>
                    <span className="text-[10px] text-slate-400">{item.phone}</span>
                  </td>
                  <td className="px-3 py-2 font-medium">
                    {item.interestedBrand} {item.interestedModel}
                  </td>
                  <td className="px-3 py-2 tabular-nums font-bold">{formatINR(item.budget)}</td>
                  <td className="px-3 py-2">
                    <Badge tone="cyan">{item.source}</Badge>
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={item.stage}
                      onChange={(e) => {
                        updateSalesEnquiryStage(item.id, e.target.value as LeadStage);
                        toast.success('Stage updated');
                      }}
                      className="px-1.5 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    >
                      {LEAD_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 tabular-nums">{item.followUpDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Sales Enquiry">
        <form onSubmit={handleAdd} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Customer</label>
            <select
              value={custId}
              onChange={(e) => setCustId(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Interested Model</label>
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {mobiles.map((m) => (
                  <option key={m.id} value={m.model}>
                    {m.brand} {m.model}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Budget (₹)</label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Enquiry Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              Log Enquiry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const FollowUpsPage: React.FC = () => {
  const navigate = useNavigate();
  const { customers, conversations, updateCustomer, updateLeadStage } = useAppStore();
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');

  const list = customers.filter((c) =>
    filterMode === 'pending'
      ? c.leadStage === 'Follow-up Required' || c.leadStage === 'Awaiting Confirmation'
      : true
  );

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Customer Follow-ups Schedule"
        subtitle="Track callbacks, stock-hold reminders, and send timely WhatsApp follow-up messages"
        actions={
          <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
            <button
              onClick={() => setFilterMode('pending')}
              className={`px-2.5 py-1 rounded font-medium ${
                filterMode === 'pending' ? 'bg-blue-700 text-white' : ''
              }`}
            >
              Due Follow-ups
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded font-medium ${
                filterMode === 'all' ? 'bg-blue-700 text-white' : ''
              }`}
            >
              All Scheduled ({customers.length})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {list.slice(0, 30).map((c) => {
          const conv = conversations.find((cv) => cv.customerId === c.id);
          return (
            <div
              key={c.id}
              className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">{c.name}</span>
                <Badge tone="amber">
                  <CalendarClock className="h-3 w-3" /> {c.followUpDate}
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500">
                {c.phone} • {c.interestedModels[0]} ({formatINR(c.estimatedBudget)})
              </p>
              <p className="text-[11px] bg-slate-50 dark:bg-slate-800/60 p-2 rounded border border-slate-100 dark:border-slate-800">
                {c.followUpNote}
              </p>
              <div className="flex items-center justify-between gap-2 pt-1">
                <input
                  type="date"
                  value={c.followUpDate}
                  onChange={(e) => {
                    updateCustomer(c.id, { followUpDate: e.target.value });
                    toast.success('Follow-up rescheduled');
                  }}
                  className="px-1.5 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      updateLeadStage(c.id, 'Converted');
                      toast.success(`${c.name} marked Converted`);
                    }}
                    className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium"
                  >
                    Mark Done
                  </button>
                  <button
                    onClick={() => navigate(conv ? `/inbox?conv=${conv.id}` : '/inbox')}
                    className="px-2 py-1 rounded bg-blue-700 text-white text-[11px] font-medium flex items-center gap-1"
                  >
                    <MessageSquare className="h-3 w-3" /> Chat
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
