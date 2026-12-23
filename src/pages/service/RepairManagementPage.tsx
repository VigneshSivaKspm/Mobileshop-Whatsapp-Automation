import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Columns3,
  Eye,
  MessageSquare,
  Plus,
  Printer,
  Table,
  Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { RepairStage, ServiceRequest } from '../../types';
import {
  Badge,
  Modal,
  PageToolbar,
  PaginationBar,
  SideDrawer,
} from '../../components/common/UIPrimitives';
import { formatINR } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

const REPAIR_STAGES: RepairStage[] = [
  'Service Requested',
  'Device Received',
  'Under Inspection',
  'Estimate Prepared',
  'Awaiting Customer Approval',
  'Repair in Progress',
  'Quality Testing',
  'Ready for Collection',
  'Completed',
];

export const RepairManagementPage: React.FC<{
  mode?: 'bookings' | 'repairs' | 'completed';
}> = ({ mode = 'repairs' }) => {
  const navigate = useNavigate();
  const {
    session,
    activeBranchId,
    serviceRequests,
    serviceCategories,
    customers,
    conversations,
    addServiceRequest,
    updateServiceRequest,
    updateRepairStatus,
  } = useAppStore();
  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);

  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [detailTicket, setDetailTicket] = useState<ServiceRequest | null>(null);
  const [newBookingOpen, setNewBookingOpen] = useState(false);

  // Detail Drawer edit state
  const [editStage, setEditStage] = useState<RepairStage>('Under Inspection');
  const [editFinalCost, setEditFinalCost] = useState('');
  const [editApproval, setEditApproval] = useState<ServiceRequest['approvalStatus']>('Pending');
  const [editInspection, setEditInspection] = useState('');
  const [editNote, setEditNote] = useState('');

  // New Booking Form state
  const [bCustomerId, setBCustomerId] = useState(customers[0]?.id ?? '');
  const [bBrand, setBBrand] = useState('Apple');
  const [bModel, setBModel] = useState('iPhone 14');
  const [bCategory, setBCategory] = useState(serviceCategories[0]?.name ?? 'Display Replacement');
  const [bProblem, setBProblem] = useState('');
  const [bCondition, setBCondition] = useState('Screen cracked, body normal');
  const [bEstCost, setBEstCost] = useState('9500');
  const [bTech, setBTech] = useState('Arun Kumar (Senior Tech)');

  const filtered = useMemo(() => {
    return filterByBranch(serviceRequests, effectiveBranchId).filter((r) => {
      if (mode === 'bookings' && r.status !== 'Service Requested' && r.status !== 'Device Received') {
        // Show all recent or filterable bookings, prioritizing intake
      }
      if (mode === 'completed' && r.status !== 'Completed' && r.status !== 'Ready for Collection') {
        return false;
      }
      if (stageFilter !== 'All' && r.status !== stageFilter) return false;
      if (
        search.trim() &&
        !`${r.id} ${r.customerName} ${r.brand} ${r.model} ${r.reportedProblem} ${r.serviceCategory}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [serviceRequests, mode, stageFilter, search, effectiveBranchId]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openTicketDrawer = (ticket: ServiceRequest) => {
    setDetailTicket(ticket);
    setEditStage(ticket.status);
    setEditFinalCost(ticket.finalCost !== null ? String(ticket.finalCost) : String(ticket.estimatedCost));
    setEditApproval(ticket.approvalStatus);
    setEditInspection(ticket.inspectionNotes);
    setEditNote('');
  };

  const liveTicket = detailTicket
    ? serviceRequests.find((r) => r.id === detailTicket.id) ?? detailTicket
    : null;

  const handleApplyTicketUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveTicket) return;
    const confirmedCost = editFinalCost.trim() ? Number(editFinalCost) : null;
    updateServiceRequest(liveTicket.id, { inspectionNotes: editInspection });
    updateRepairStatus(liveTicket.id, editStage, editNote.trim() || undefined, confirmedCost, editApproval);
    toast.success(`Ticket ${liveTicket.id} updated & WhatsApp status alert sent`);
    setEditNote('');
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === bCustomerId);
    if (!cust) return;
    addServiceRequest({
      customerId: cust.id,
      customerName: cust.name,
      phone: cust.phone,
      brand: bBrand.trim(),
      model: bModel.trim(),
      reportedProblem: bProblem.trim() || 'Diagnostic inspection requested',
      serviceCategory: bCategory,
      deviceCondition: bCondition.trim(),
      inspectionNotes: 'Awaiting bench check.',
      estimatedCost: Number(bEstCost) || 1500,
      finalCost: null,
      approvalStatus: 'Pending',
      receivedDate: '2026-12-18',
      estimatedCompletionDate: '2026-12-19',
      assignedTechnician: bTech,
      status: 'Service Requested',
      internalNotes: 'Logged via LEO Service Desk',
    });
    toast.success('Service booking created & WhatsApp confirmation sent');
    setNewBookingOpen(false);
    setBProblem('');
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title={
          mode === 'bookings'
            ? 'Service Bookings & Intake'
            : mode === 'completed'
              ? 'Completed & Ready-for-Collection Repairs'
              : 'Repair Management Workspace'
        }
        subtitle="9-Stage repair pipeline — updating a stage automatically triggers a simulated WhatsApp notification to the customer"
        actions={
          <div className="flex items-center gap-2">
            {mode !== 'completed' && (
              <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
                <button
                  onClick={() => setView('kanban')}
                  className={`px-2.5 py-1 rounded font-medium flex items-center gap-1 ${
                    view === 'kanban' ? 'bg-blue-700 text-white' : ''
                  }`}
                >
                  <Columns3 className="h-3.5 w-3.5" /> Kanban
                </button>
                <button
                  onClick={() => setView('table')}
                  className={`px-2.5 py-1 rounded font-medium flex items-center gap-1 ${
                    view === 'table' ? 'bg-blue-700 text-white' : ''
                  }`}
                >
                  <Table className="h-3.5 w-3.5" /> Table
                </button>
              </div>
            )}
            {mode === 'completed' && (
              <button
                onClick={() => window.print()}
                className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1"
              >
                <Printer className="h-3.5 w-3.5" /> Print Summary
              </button>
            )}
            <button
              onClick={() => setNewBookingOpen(true)}
              className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> New Service Booking
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search SRV-ID, customer, brand, problem..."
          className="w-full sm:w-64 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
        />
        <select
          value={stageFilter}
          onChange={(e) => {
            setStageFilter(e.target.value);
            setPage(1);
          }}
          className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="All">All Repair Stages</option>
          {REPAIR_STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {view === 'kanban' && mode !== 'completed' ? (
        <div className="flex gap-2.5 overflow-x-auto pb-2">
          {REPAIR_STAGES.map((stage) => {
            const items = filtered.filter((r) => r.status === stage);
            return (
              <div
                key={stage}
                className="w-68 shrink-0 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex flex-col max-h-[68vh]"
              >
                <div className="px-2.5 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 rounded-t">
                  <span className="text-[11px] font-semibold truncate">{stage}</span>
                  <Badge tone={stage === 'Completed' ? 'green' : stage === 'Ready for Collection' ? 'cyan' : 'blue'}>
                    {items.length}
                  </Badge>
                </div>
                <div className="p-2 space-y-2 overflow-y-auto flex-1">
                  {items.map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-blue-700 dark:text-blue-300">{r.id}</span>
                        <button
                          onClick={() => openTicketDrawer(r)}
                          className="text-[11px] text-blue-600 hover:underline flex items-center gap-0.5"
                        >
                          <Eye className="h-3 w-3" /> Details
                        </button>
                      </div>
                      <p className="font-semibold truncate">
                        {r.brand} {r.model}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{r.customerName}</p>
                      <p className="text-[10px] text-slate-500 line-clamp-2">{r.reportedProblem}</p>
                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <span className="font-bold tabular-nums">
                          {formatINR(r.finalCost ?? r.estimatedCost)}
                        </span>
                        <Badge tone={r.approvalStatus === 'Approved' ? 'green' : 'amber'}>
                          {r.approvalStatus}
                        </Badge>
                      </div>
                      <select
                        value={r.status}
                        onChange={(e) => {
                          const next = e.target.value as RepairStage;
                          updateRepairStatus(r.id, next);
                          toast.success(`${r.id} -> ${next} (WhatsApp notification sent)`);
                        }}
                        className="w-full px-1.5 py-1 rounded text-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      >
                        {REPAIR_STAGES.map((st) => (
                          <option key={st} value={st}>
                            Stage: {st}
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
        <div className="space-y-2.5">
          {/* Mobile Card List (Android App View) */}
          <div className="md:hidden space-y-2.5">
            {paged.map((r) => {
              const conv = conversations.find((c) => c.customerId === r.customerId);
              return (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                          {r.id}
                        </span>
                        <Badge tone={r.approvalStatus === 'Approved' ? 'green' : 'amber'}>
                          {r.approvalStatus}
                        </Badge>
                      </div>
                      <p className="text-[13.5px] font-bold mt-0.5 truncate">
                        {r.brand} {r.model}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{r.customerName} • {r.serviceCategory}</p>
                    </div>
                    <span className="text-xs font-bold tabular-nums shrink-0">
                      {formatINR(r.finalCost ?? r.estimatedCost)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{r.reportedProblem}</p>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <select
                      value={r.status}
                      onChange={(e) => {
                        const next = e.target.value as RepairStage;
                        updateRepairStatus(r.id, next);
                        toast.success(`${r.id} -> ${next}`);
                      }}
                      className="px-2 py-1 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 max-w-[58%]"
                    >
                      {REPAIR_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openTicketDrawer(r)}
                        className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => navigate(conv ? `/inbox?conv=${conv.id}` : '/inbox')}
                        className="p-2 rounded-md bg-emerald-600 text-white"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <PaginationBar
                page={page}
                totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
                totalItems={filtered.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </div>
          </div>

          {/* Desktop Data Table */}
          <div className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                <tr>
                  <th className="px-3 py-2">Ticket ID</th>
                  <th className="px-3 py-2">Customer</th>
                  <th className="px-3 py-2">Device & Issue</th>
                  <th className="px-3 py-2">Technician</th>
                  <th className="px-3 py-2">Est. / Final Cost</th>
                  <th className="px-3 py-2">Approval</th>
                  <th className="px-3 py-2">Repair Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paged.map((r) => {
                  const conv = conversations.find((c) => c.customerId === r.customerId);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-mono font-bold text-blue-700 dark:text-blue-300">
                        {r.id}
                      </td>
                      <td className="px-3 py-2">
                        <p className="font-semibold">{r.customerName}</p>
                        <p className="text-[10px] text-slate-400">{r.phone}</p>
                      </td>
                      <td className="px-3 py-2 max-w-60">
                        <p className="font-medium">
                          {r.brand} {r.model} • <span className="text-slate-500">{r.serviceCategory}</span>
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">{r.reportedProblem}</p>
                      </td>
                      <td className="px-3 py-2 text-[11px]">{r.assignedTechnician}</td>
                      <td className="px-3 py-2 tabular-nums">
                        <span className="font-bold">{formatINR(r.finalCost ?? r.estimatedCost)}</span>
                        <span className="text-[10px] text-slate-400 block">
                          {r.finalCost !== null ? 'Confirmed' : 'Estimated'}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <Badge tone={r.approvalStatus === 'Approved' ? 'green' : 'amber'}>
                          {r.approvalStatus}
                        </Badge>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={r.status}
                          onChange={(e) => {
                            const next = e.target.value as RepairStage;
                            updateRepairStatus(r.id, next);
                            toast.success(`${r.id} -> ${next} (WhatsApp alert sent)`);
                          }}
                          className="px-1.5 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        >
                          {REPAIR_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        <button
                          onClick={() => openTicketDrawer(r)}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] mr-1"
                        >
                          Timeline / Cost
                        </button>
                        <button
                          onClick={() => navigate(conv ? `/inbox?conv=${conv.id}` : '/inbox')}
                          className="p-1 rounded text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                          title="View WhatsApp Notification"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={page}
            totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
          </div>
        </div>
      )}

      {/* Repair Timeline & Cost Confirmation Side Drawer */}
      <SideDrawer
        open={Boolean(liveTicket)}
        onClose={() => setDetailTicket(null)}
        title={liveTicket ? `${liveTicket.id} — ${liveTicket.brand} ${liveTicket.model}` : ''}
        subtitle={liveTicket ? `${liveTicket.customerName} (${liveTicket.phone})` : ''}
      >
        {liveTicket && (
          <div className="space-y-4 text-xs">
            <div className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <p>
                <strong>Category:</strong> {liveTicket.serviceCategory}
              </p>
              <p>
                <strong>Reported Issue:</strong> {liveTicket.reportedProblem}
              </p>
              <p>
                <strong>Condition:</strong> {liveTicket.deviceCondition}
              </p>
              <p>
                <strong>Technician:</strong> {liveTicket.assignedTechnician}
              </p>
            </div>

            <form
              onSubmit={handleApplyTicketUpdate}
              className="p-3 rounded border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 space-y-2.5"
            >
              <h4 className="font-semibold flex items-center gap-1.5 text-blue-800 dark:text-blue-300">
                <Wrench className="h-3.5 w-3.5" /> Update Status & Confirm Final Repair Cost
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold mb-1">Repair Stage</label>
                  <select
                    value={editStage}
                    onChange={(e) => setEditStage(e.target.value as RepairStage)}
                    className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    {REPAIR_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold mb-1">Customer Approval</label>
                  <select
                    value={editApproval}
                    onChange={(e) => setEditApproval(e.target.value as ServiceRequest['approvalStatus'])}
                    className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Declined">Declined</option>
                    <option value="Not Required">Not Required</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1">
                  Confirmed / Final Repair Cost (₹) — Admin Confirmed
                </label>
                <input
                  type="number"
                  value={editFinalCost}
                  onChange={(e) => setEditFinalCost(e.target.value)}
                  className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1">Technician Diagnosis / Inspection Notes</label>
                <textarea
                  rows={2}
                  value={editInspection}
                  onChange={(e) => setEditInspection(e.target.value)}
                  className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1">Update Note for WhatsApp Alert</label>
                <input
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Optional note included in simulated WhatsApp notification..."
                  className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <button
                type="submit"
                className="w-full py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-semibold"
              >
                Save Update & Send WhatsApp Notification
              </button>
            </form>

            <div>
              <h4 className="font-semibold mb-2">Individual Repair Timeline ({liveTicket.timeline.length})</h4>
              <div className="space-y-2 border-l-2 border-blue-200 dark:border-blue-800 pl-3 ml-1.5">
                {liveTicket.timeline.map((ev, idx) => (
                  <div key={idx} className="relative">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 absolute -left-[21px] top-0.5 bg-white dark:bg-slate-900 rounded-full" />
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{ev.stage}</span>
                      <span className="text-[10px] text-slate-400 tabular-nums">{ev.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{ev.note}</p>
                    <span className="text-[10px] text-slate-400">By: {ev.actor}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </SideDrawer>

      {/* New Service Booking Modal */}
      <Modal open={newBookingOpen} onClose={() => setNewBookingOpen(false)} title="Create Service Booking">
        <form onSubmit={handleCreateBooking} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Customer</label>
            <select
              value={bCustomerId}
              onChange={(e) => setBCustomerId(e.target.value)}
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
              <label className="block font-semibold mb-1">Mobile Brand</label>
              <input
                required
                value={bBrand}
                onChange={(e) => setBBrand(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Mobile Model</label>
              <input
                required
                value={bModel}
                onChange={(e) => setBModel(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Service Category</label>
              <select
                value={bCategory}
                onChange={(e) => setBCategory(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {serviceCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Estimated Cost (₹)</label>
              <input
                type="number"
                required
                value={bEstCost}
                onChange={(e) => setBEstCost(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Reported Problem</label>
            <textarea
              required
              rows={2}
              value={bProblem}
              onChange={(e) => setBProblem(e.target.value)}
              placeholder="Describe device issue..."
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Device Condition</label>
              <input
                value={bCondition}
                onChange={(e) => setBCondition(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Assigned Technician</label>
              <select
                value={bTech}
                onChange={(e) => setBTech(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>Arun Kumar (Senior Tech)</option>
                <option>Vijay Anand (Board Specialist)</option>
                <option>Prakash M (Display Tech)</option>
                <option>Deepak S (Software & Diagnostics)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewBookingOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded bg-blue-700 text-white font-medium">
              Create Booking & Notify Customer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
