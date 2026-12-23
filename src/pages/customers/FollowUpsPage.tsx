import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit2,
  MessageSquare,
  Phone,
  Plus,
  Store,
  Trash2,
  Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { FollowUpItem } from '../../types';
import { Badge, ConfirmDialog, EmptyState, Modal, PageToolbar } from '../../components/common/UIPrimitives';
import { formatINR } from '../../utils/formatters';
import { getEffectiveBranchId } from '../../utils/branchScope';

const TODAY_STR = '2026-12-23';

export const FollowUpsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    session,
    followUps,
    customers,
    branches,
    staffMembers,
    mobiles,
    conversations,
    activeBranchId,
    addFollowUp,
    updateFollowUp,
    completeFollowUp,
    deleteFollowUp,
    sendMessage,
  } = useAppStore();

  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);
  const isStaff = session.userType === 'staff';
  const [statusTab, setStatusTab] = useState<'pending' | 'overdue' | 'today' | 'upcoming' | 'completed'>('pending');
  const [branchFilter, setBranchFilter] = useState<string>(effectiveBranchId);
  const activeBranchFilter = isStaff ? effectiveBranchId : branchFilter;
  const [staffFilter, setStaffFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  // Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FollowUpItem | null>(null);
  const [custMode, setCustMode] = useState<'existing' | 'new'>('existing');
  const [fCustomerId, setFCustomerId] = useState(customers[0]?.id ?? '');
  const [fNewName, setFNewName] = useState('');
  const [fNewPhone, setFNewPhone] = useState('+91 ');
  const [fBranchId, setFBranchId] = useState(activeBranchId !== 'ALL' ? activeBranchId : branches[0]?.id ?? 'BR-01');
  const [fStaffId, setFStaffId] = useState(staffMembers[0]?.id ?? 'STF-101');
  const [fType, setFType] = useState<FollowUpItem['type']>('WhatsApp');
  const [fPriority, setFPriority] = useState<FollowUpItem['priority']>('High');
  const [fDueDate, setFDueDate] = useState(TODAY_STR);
  const [fDueTime, setFDueTime] = useState('17:00');
  const [fModel, setFModel] = useState(mobiles[0]?.model ?? 'iPhone 15');
  const [fBudget, setFBudget] = useState('30000');
  const [fNote, setFNote] = useState('');

  // Complete Modal
  const [completeTarget, setCompleteTarget] = useState<FollowUpItem | null>(null);
  const [outcomeNote, setOutcomeNote] = useState('Customer confirmed purchase / visit');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const scoped =
      activeBranchFilter === 'ALL' ? followUps : followUps.filter((f) => f.branchId === activeBranchFilter);
    return {
      overdue: scoped.filter((f) => f.status === 'Pending' && f.dueDate < TODAY_STR).length,
      today: scoped.filter((f) => f.status === 'Pending' && f.dueDate === TODAY_STR).length,
      upcoming: scoped.filter((f) => f.status === 'Pending' && f.dueDate > TODAY_STR).length,
      completed: scoped.filter((f) => f.status === 'Completed').length,
    };
  }, [followUps, activeBranchFilter]);

  const filtered = useMemo(() => {
    return followUps
      .filter((f) => {
        if (activeBranchFilter !== 'ALL' && f.branchId !== activeBranchFilter) return false;
        if (staffFilter !== 'ALL' && f.assignedStaffId !== staffFilter) return false;
        if (priorityFilter !== 'ALL' && f.priority !== priorityFilter) return false;
        if (
          search.trim() &&
          !`${f.customerName} ${f.customerPhone} ${f.modelInterest} ${f.note}`
            .toLowerCase()
            .includes(search.toLowerCase())
        ) {
          return false;
        }
        if (statusTab === 'pending') return f.status === 'Pending';
        if (statusTab === 'overdue') return f.status === 'Pending' && f.dueDate < TODAY_STR;
        if (statusTab === 'today') return f.status === 'Pending' && f.dueDate === TODAY_STR;
        if (statusTab === 'upcoming') return f.status === 'Pending' && f.dueDate > TODAY_STR;
        return f.status === 'Completed';
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [followUps, activeBranchFilter, staffFilter, priorityFilter, search, statusTab]);

  const openCreateModal = () => {
    setEditing(null);
    setCustMode('existing');
    const firstCust = customers[0];
    setFCustomerId(firstCust?.id ?? '');
    setFNewName('');
    setFNewPhone('+91 ');
    const defBranch = activeBranchId !== 'ALL' ? activeBranchId : branches[0]?.id ?? 'BR-01';
    setFBranchId(defBranch);
    const firstBranchStaff = staffMembers.find((s) => s.branchId === defBranch);
    setFStaffId(firstBranchStaff?.id ?? staffMembers[0]?.id ?? '');
    setFType('WhatsApp');
    setFPriority('High');
    setFDueDate(TODAY_STR);
    setFDueTime('17:00');
    setFModel(firstCust?.interestedModels[0] ?? 'iPhone 15');
    setFBudget(String(firstCust?.estimatedBudget ?? 30000));
    setFNote('');
    setModalOpen(true);
  };

  const openEditModal = (item: FollowUpItem) => {
    setEditing(item);
    setCustMode('existing');
    setFCustomerId(item.customerId);
    setFBranchId(item.branchId);
    setFStaffId(item.assignedStaffId);
    setFType(item.type);
    setFPriority(item.priority);
    setFDueDate(item.dueDate);
    setFDueTime(item.dueTime);
    setFModel(item.modelInterest);
    setFBudget(String(item.estimatedBudget));
    setFNote(item.note);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === fCustomerId);
    const custName = custMode === 'new' ? fNewName.trim() : cust?.name ?? 'Walk-in Customer';
    const custPhone = custMode === 'new' ? fNewPhone.trim() : cust?.phone ?? '';
    if (!custName) return;

    const payload = {
      customerId: custMode === 'new' ? `CUST-QUICK-${Date.now()}` : cust?.id ?? 'CUST-001',
      customerName: custName,
      customerPhone: custPhone,
      branchId: fBranchId,
      assignedStaffId: fStaffId,
      type: fType,
      priority: fPriority,
      dueDate: fDueDate,
      dueTime: fDueTime,
      modelInterest: fModel.trim(),
      estimatedBudget: Number(fBudget) || 20000,
      note: fNote.trim() || 'Follow up with customer on offer and stock.',
      status: editing ? editing.status : ('Pending' as const),
    };

    if (editing) {
      updateFollowUp(editing.id, payload);
      toast.success('Follow-up updated');
    } else {
      addFollowUp(payload);
      toast.success(`Follow-up scheduled for ${custName}`);
    }
    setModalOpen(false);
  };

  const handleShiftDate = (item: FollowUpItem, days: number) => {
    const d = new Date(item.dueDate + 'T00:00:00');
    d.setDate(d.getDate() + days);
    const nextDate = d.toISOString().slice(0, 10);
    updateFollowUp(item.id, { dueDate: nextDate });
    toast.success(`Rescheduled to ${nextDate}`);
  };

  const handleSendWhatsAppReminder = (item: FollowUpItem) => {
    const conv = conversations.find(
      (c) => c.customerId === item.customerId || c.customerPhone === item.customerPhone
    );
    if (conv) {
      sendMessage(
        conv.id,
        `Hi ${item.customerName}, following up from LEO Mobile Shop regarding ${item.modelInterest}. ${item.note}`,
        'admin'
      );
      toast.success('Follow-up sent in WhatsApp Inbox');
      navigate(`/inbox?conv=${conv.id}`);
    } else {
      toast('Opening WhatsApp Inbox');
      navigate('/inbox');
    }
  };

  const branchStaffOptions = staffMembers.filter((s) => s.branchId === fBranchId);

  const typeIcon = (t: FollowUpItem['type']) => {
    if (t === 'Call') return <Phone className="h-3.5 w-3.5 text-indigo-600" />;
    if (t === 'Store Visit') return <Store className="h-3.5 w-3.5 text-emerald-600" />;
    if (t === 'Repair Update') return <Wrench className="h-3.5 w-3.5 text-amber-600" />;
    return <MessageSquare className="h-3.5 w-3.5 text-blue-600" />;
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        title="Customer Follow-ups"
        subtitle="Schedule, assign across branches & staff, and complete sales or repair callbacks"
        actions={
          <button
            onClick={openCreateModal}
            className="px-3.5 py-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Follow-up
          </button>
        }
      />

      {/* Colorful Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setStatusTab('overdue')}
          className={`text-left p-3.5 rounded-lg border transition-all ${
            statusTab === 'overdue'
              ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-600 dark:text-rose-400">Overdue</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.overdue}</p>
        </button>

        <button
          onClick={() => setStatusTab('today')}
          className={`text-left p-3.5 rounded-lg border transition-all ${
            statusTab === 'today'
              ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Due Today</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.today}</p>
        </button>

        <button
          onClick={() => setStatusTab('upcoming')}
          className={`text-left p-3.5 rounded-lg border transition-all ${
            statusTab === 'upcoming'
              ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Upcoming</span>
            <CalendarClock className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.upcoming}</p>
        </button>

        <button
          onClick={() => setStatusTab('completed')}
          className={`text-left p-3.5 rounded-lg border transition-all ${
            statusTab === 'completed'
              ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.completed}</p>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
        <div className="inline-flex w-full sm:w-auto overflow-x-auto no-scrollbar rounded-md border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
          {(
            [
              ['pending', 'All Pending'],
              ['overdue', 'Overdue'],
              ['today', 'Today'],
              ['upcoming', 'Upcoming'],
              ['completed', 'Completed'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setStatusTab(id)}
              className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                statusTab === id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer, phone, model..."
          className="w-full sm:w-56 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
        />

        {!isStaff && (
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="ALL">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}

        <select
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="ALL">All Staff</option>
          {staffMembers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="ALL">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      {/* Follow-ups Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No follow-ups match these filters"
          description="Add a new follow-up reminder or adjust your branch/status filters."
          action={
            <button
              onClick={openCreateModal}
              className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium"
            >
              + Add Follow-up
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((item) => {
            const branch = branches.find((b) => b.id === item.branchId);
            const staff = staffMembers.find((s) => s.id === item.assignedStaffId);
            const isOverdue = item.status === 'Pending' && item.dueDate < TODAY_STR;
            const isToday = item.status === 'Pending' && item.dueDate === TODAY_STR;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-lg border bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 transition-shadow hover:shadow-md ${
                  isOverdue
                    ? 'border-l-4 border-l-rose-500 border-slate-200 dark:border-slate-800'
                    : isToday
                      ? 'border-l-4 border-l-amber-500 border-slate-200 dark:border-slate-800'
                      : item.status === 'Completed'
                        ? 'border-l-4 border-l-emerald-500 border-slate-200 dark:border-slate-800'
                        : 'border-l-4 border-l-blue-500 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {typeIcon(item.type)}
                        <span className="text-[13px] font-bold truncate">{item.customerName}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{item.customerPhone}</p>
                    </div>
                    <Badge
                      tone={
                        item.priority === 'High'
                          ? 'red'
                          : item.priority === 'Medium'
                            ? 'amber'
                            : 'blue'
                      }
                    >
                      {item.priority}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium">
                      {item.modelInterest} • {formatINR(item.estimatedBudget)}
                    </span>
                    {branch && (
                      <span
                        className="px-2 py-0.5 rounded text-white font-medium"
                        style={{ backgroundColor: branch.accentColor }}
                      >
                        {branch.code}
                      </span>
                    )}
                    <span className="text-slate-500">Staff: {staff?.name ?? 'Unassigned'}</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-md border border-slate-100 dark:border-slate-800">
                    {item.note}
                  </p>

                  {item.outcome && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                      Outcome: {item.outcome}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-semibold tabular-nums ${
                        isOverdue
                          ? 'text-rose-600'
                          : isToday
                            ? 'text-amber-600'
                            : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.dueDate} • {item.dueTime}
                    </span>
                    {item.status === 'Pending' && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleShiftDate(item, 1)}
                          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px]"
                          title="Postpone 1 day"
                        >
                          +1d
                        </button>
                        <button
                          onClick={() => handleShiftDate(item, 3)}
                          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px]"
                          title="Postpone 3 days"
                        >
                          +3d
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleSendWhatsAppReminder(item)}
                      className="px-2 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium flex items-center gap-1"
                      title="Send WhatsApp Follow-up"
                    >
                      <MessageSquare className="h-3 w-3" /> Chat
                    </button>
                    {item.status === 'Pending' && (
                      <button
                        onClick={() => {
                          setCompleteTarget(item);
                          setOutcomeNote('Customer confirmed interest / completed call');
                        }}
                        className="px-2 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium"
                      >
                        Done
                      </button>
                    )}
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(item.id)}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Follow-up Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Follow-up' : 'Schedule New Follow-up'}
        subtitle="Assign customer callback to a branch and staff member"
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          {!editing && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCustMode('existing')}
                className={`flex-1 py-1.5 rounded-md border font-medium ${
                  custMode === 'existing'
                    ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                Existing Customer
              </button>
              <button
                type="button"
                onClick={() => setCustMode('new')}
                className={`flex-1 py-1.5 rounded-md border font-medium ${
                  custMode === 'new'
                    ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                Quick New Customer
              </button>
            </div>
          )}

          {custMode === 'existing' ? (
            <div>
              <label className="block font-semibold mb-1">Customer</label>
              <select
                value={fCustomerId}
                onChange={(e) => {
                  const cid = e.target.value;
                  setFCustomerId(cid);
                  const c = customers.find((x) => x.id === cid);
                  if (c) {
                    setFModel(c.interestedModels[0] ?? fModel);
                    setFBudget(String(c.estimatedBudget));
                  }
                }}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold mb-1">Customer Name</label>
                <input
                  required
                  value={fNewName}
                  onChange={(e) => setFNewName(e.target.value)}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">WhatsApp Phone</label>
                <input
                  required
                  value={fNewPhone}
                  onChange={(e) => setFNewPhone(e.target.value)}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Branch</label>
              <select
                value={fBranchId}
                onChange={(e) => {
                  const bid = e.target.value;
                  setFBranchId(bid);
                  const firstSt = staffMembers.find((s) => s.branchId === bid);
                  if (firstSt) setFStaffId(firstSt.id);
                }}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Assign to Staff</label>
              <select
                value={fStaffId}
                onChange={(e) => setFStaffId(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {(branchStaffOptions.length ? branchStaffOptions : staffMembers).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="block font-semibold mb-1">Type</label>
              <select
                value={fType}
                onChange={(e) => setFType(e.target.value as FollowUpItem['type'])}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Call">Call</option>
                <option value="Store Visit">Store Visit</option>
                <option value="Repair Update">Repair Update</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Priority</label>
              <select
                value={fPriority}
                onChange={(e) => setFPriority(e.target.value as FollowUpItem['priority'])}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Due Date</label>
              <input
                type="date"
                required
                value={fDueDate}
                onChange={(e) => setFDueDate(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Time</label>
              <input
                type="time"
                required
                value={fDueTime}
                onChange={(e) => setFDueTime(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Interested Model / Service</label>
              <input
                value={fModel}
                onChange={(e) => setFModel(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Budget (₹)</label>
              <input
                type="number"
                value={fBudget}
                onChange={(e) => setFBudget(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Follow-up Note</label>
            <textarea
              required
              rows={2}
              value={fNote}
              onChange={(e) => setFNote(e.target.value)}
              placeholder="What should staff discuss or confirm?"
              className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              {editing ? 'Update Follow-up' : 'Save Follow-up'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Outcome Modal */}
      <Modal
        open={Boolean(completeTarget)}
        onClose={() => setCompleteTarget(null)}
        title="Complete Follow-up"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              onClick={() => setCompleteTarget(null)}
              className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (completeTarget) {
                  completeFollowUp(completeTarget.id, outcomeNote);
                  toast.success('Follow-up marked completed');
                  setCompleteTarget(null);
                }
              }}
              className="px-3 py-1.5 text-xs rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              Confirm Complete
            </button>
          </>
        }
      >
        <div className="space-y-2 text-xs">
          <p>
            Recording completion for <strong>{completeTarget?.customerName}</strong>:
          </p>
          <textarea
            rows={3}
            value={outcomeNote}
            onChange={(e) => setOutcomeNote(e.target.value)}
            className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            placeholder="Outcome summary..."
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteFollowUp(deleteId);
            toast.success('Follow-up removed');
          }
        }}
        title="Delete Follow-up"
        message="Remove this follow-up item?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
