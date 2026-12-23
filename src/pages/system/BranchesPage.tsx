import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Clock,
  Edit2,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { Branch } from '../../types';
import { Badge, ConfirmDialog, Modal, PageToolbar } from '../../components/common/UIPrimitives';

const BRANCH_COLORS = ['#2563eb', '#059669', '#7c3aed', '#d97706', '#e11d48', '#0891b2'];

export const BranchesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    session,
    branches,
    staffMembers,
    conversations,
    serviceRequests,
    activeBranchId,
    setActiveBranchId,
    addBranch,
    updateBranch,
    deleteBranch,
  } = useAppStore();

  const isStaff = session.userType === 'staff';
  const visibleBranches = isStaff && session.branchId ? branches.filter((b) => b.id === session.branchId) : branches;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [fName, setFName] = useState('');
  const [fCode, setFCode] = useState('');
  const [fCity, setFCity] = useState('');
  const [fAddress, setFAddress] = useState('');
  const [fPhone, setFPhone] = useState('+91 ');
  const [fManager, setFManager] = useState('');
  const [fHours, setFHours] = useState('9:30 AM – 9:30 PM');
  const [fColor, setFColor] = useState('#2563eb');
  const [fStatus, setFStatus] = useState<Branch['status']>('Active');

  const openCreate = () => {
    setEditing(null);
    setFName('');
    setFCode(`BR-0${branches.length + 1}`);
    setFCity('');
    setFAddress('');
    setFPhone('+91 9840');
    setFManager('');
    setFHours('9:30 AM – 9:30 PM');
    setFColor(BRANCH_COLORS[branches.length % BRANCH_COLORS.length]);
    setFStatus('Active');
    setModalOpen(true);
  };

  const openEdit = (b: Branch) => {
    setEditing(b);
    setFName(b.name);
    setFCode(b.code);
    setFCity(b.city);
    setFAddress(b.address);
    setFPhone(b.phone);
    setFManager(b.managerName);
    setFHours(b.openingHours);
    setFColor(b.accentColor);
    setFStatus(b.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: fName.trim(),
      code: fCode.trim().toUpperCase(),
      city: fCity.trim(),
      address: fAddress.trim(),
      phone: fPhone.trim(),
      managerName: fManager.trim() || 'Branch Manager',
      openingHours: fHours.trim(),
      accentColor: fColor,
      status: fStatus,
    };
    if (editing) {
      updateBranch(editing.id, payload);
      toast.success('Branch updated');
    } else {
      addBranch(payload);
      toast.success(`${payload.name} branch added`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        title="Branches Management"
        subtitle={`Manage ${branches.length} store locations, staff teams, and branch operations`}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/system/staff')}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-50"
            >
              <Users className="h-3.5 w-3.5 text-indigo-600" /> Staff & Logins
            </button>
            {!isStaff && (
              <button
                onClick={openCreate}
                className="px-3.5 py-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Add Branch
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleBranches.map((b) => {
          const staffCount = staffMembers.filter((s) => s.branchId === b.id).length;
          const convCount = conversations.filter((c) => c.branchId === b.id).length;
          const repairCount = serviceRequests.filter((r) => r.branchId === b.id && r.status !== 'Completed').length;
          const isCurrent = activeBranchId === b.id;

          return (
            <div
              key={b.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs hover:shadow-md transition-shadow"
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: b.accentColor }} />
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="h-10 w-10 rounded-lg text-white flex items-center justify-center font-bold text-xs shrink-0"
                      style={{ backgroundColor: b.accentColor }}
                    >
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{b.name}</h3>
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {b.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">Manager: {b.managerName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isCurrent && <Badge tone="blue">Selected</Badge>}
                    <Badge tone={b.status === 'Active' ? 'green' : 'neutral'}>{b.status}</Badge>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span>{b.address}</span>
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" /> {b.phone}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" /> {b.openingHours}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-800/60 text-center">
                    <span className="text-base font-bold tabular-nums block">{staffCount}</span>
                    <span className="text-[11px] text-slate-500">Staff Members</span>
                  </div>
                  <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-800/60 text-center">
                    <span className="text-base font-bold tabular-nums block">{convCount}</span>
                    <span className="text-[11px] text-slate-500">WhatsApp Chats</span>
                  </div>
                  <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-800/60 text-center">
                    <span className="text-base font-bold tabular-nums block">{repairCount}</span>
                    <span className="text-[11px] text-slate-500">Active Repairs</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setActiveBranchId(b.id);
                        toast.success(`Switched workspace to ${b.name}`);
                      }}
                      className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                    >
                      Switch Here
                    </button>
                    <button
                      onClick={() => navigate(`/system/staff?branch=${b.id}`)}
                      className="px-2.5 py-1.5 rounded-md text-white font-medium flex items-center gap-1"
                      style={{ backgroundColor: b.accentColor }}
                    >
                      <Users className="h-3.5 w-3.5" /> Manage Staff
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(b)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit Branch"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    {!isStaff && branches.length > 1 && (
                      <button
                        onClick={() => setDeleteId(b.id)}
                        className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Delete Branch"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Branch' : 'Add New Branch'}>
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block font-semibold mb-1">Branch Name</label>
              <input
                required
                value={fName}
                onChange={(e) => setFName(e.target.value)}
                placeholder="e.g. LEO Velachery"
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Branch Code</label>
              <input
                required
                value={fCode}
                onChange={(e) => setFCode(e.target.value)}
                placeholder="CHN-05"
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">City</label>
              <input
                required
                value={fCity}
                onChange={(e) => setFCity(e.target.value)}
                placeholder="Chennai"
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Branch Manager</label>
              <input
                value={fManager}
                onChange={(e) => setFManager(e.target.value)}
                placeholder="Manager name"
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Full Address</label>
            <input
              required
              value={fAddress}
              onChange={(e) => setFAddress(e.target.value)}
              className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Phone</label>
              <input
                required
                value={fPhone}
                onChange={(e) => setFPhone(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Opening Hours</label>
              <input
                value={fHours}
                onChange={(e) => setFHours(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Status</label>
              <select
                value={fStatus}
                onChange={(e) => setFStatus(e.target.value as Branch['status'])}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1.5">Branch Accent Color</label>
            <div className="flex items-center gap-2">
              {BRANCH_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setFColor(col)}
                  className={`h-7 w-7 rounded-full border-2 ${
                    fColor === col ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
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
              {editing ? 'Update Branch' : 'Create Branch'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteBranch(deleteId);
            toast.success('Branch deleted');
          }
        }}
        title="Delete Branch"
        message="Remove this branch from the store directory?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
