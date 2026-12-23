import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Copy,
  Edit2,
  Eye,
  EyeOff,
  LogIn,
  Plus,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { StaffMember, StaffRole } from '../../types';
import { Badge, ConfirmDialog, Modal, PageToolbar } from '../../components/common/UIPrimitives';

const ROLES: StaffRole[] = [
  'Branch Manager',
  'Sales Executive',
  'Service Technician',
  'WhatsApp Coordinator',
];

const ROLE_TONES: Record<StaffRole, 'blue' | 'green' | 'amber' | 'purple'> = {
  'Branch Manager': 'purple',
  'Sales Executive': 'blue',
  'Service Technician': 'amber',
  'WhatsApp Coordinator': 'green',
};

export const StaffManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    session,
    staffMembers,
    branches,
    activeBranchId,
    addStaff,
    updateStaff,
    deleteStaff,
    loginDemo,
  } = useAppStore();

  const isStaff = session.userType === 'staff';
  const [branchFilter, setBranchFilter] = useState(
    isStaff && session.branchId ? session.branchId : searchParams.get('branch') ?? activeBranchId
  );
  const activeBranchFilter = isStaff && session.branchId ? session.branchId : branchFilter;
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [fBranchId, setFBranchId] = useState(branches[0]?.id ?? 'BR-01');
  const [fName, setFName] = useState('');
  const [fRole, setFRole] = useState<StaffRole>('Sales Executive');
  const [fPhone, setFPhone] = useState('+91 ');
  const [fEmail, setFEmail] = useState('');
  const [fPassword, setFPassword] = useState('Staff@123');
  const [fStatus, setFStatus] = useState<StaffMember['status']>('Active');

  useEffect(() => {
    const b = searchParams.get('branch');
    if (b) setBranchFilter(b);
  }, [searchParams]);

  const filtered = useMemo(
    () =>
      staffMembers.filter((st) => {
        if (activeBranchFilter !== 'ALL' && st.branchId !== activeBranchFilter) return false;
        if (roleFilter !== 'ALL' && st.role !== roleFilter) return false;
        if (
          search.trim() &&
          !`${st.name} ${st.email} ${st.phone} ${st.role}`.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [staffMembers, activeBranchFilter, roleFilter, search]
  );

  const openCreate = () => {
    setEditing(null);
    const defBr = activeBranchFilter !== 'ALL' ? activeBranchFilter : branches[0]?.id ?? 'BR-01';
    setFBranchId(defBr);
    setFName('');
    setFRole('Sales Executive');
    setFPhone('+91 9840');
    setFEmail('');
    setFPassword('Staff@123');
    setFStatus('Active');
    setModalOpen(true);
  };

  const openEdit = (st: StaffMember) => {
    setEditing(st);
    setFBranchId(st.branchId);
    setFName(st.name);
    setFRole(st.role);
    setFPhone(st.phone);
    setFEmail(st.email);
    setFPassword(st.password);
    setFStatus(st.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const branch = branches.find((b) => b.id === fBranchId);
    const payload = {
      branchId: fBranchId,
      name: fName.trim(),
      role: fRole,
      phone: fPhone.trim(),
      email: fEmail.trim().toLowerCase(),
      password: fPassword,
      status: fStatus,
      avatarColor: branch?.accentColor ?? '#2563eb',
    };
    if (editing) {
      updateStaff(editing.id, payload);
      toast.success(`Updated ${payload.name}`);
    } else {
      addStaff(payload);
      toast.success(`Created staff login for ${payload.name}`);
    }
    setModalOpen(false);
  };

  const handleSwitchToStaffLogin = (st: StaffMember) => {
    const res = loginDemo(st.email, st.password);
    if (res.ok) {
      toast.success(`Signed in as ${st.name} (${st.role})`);
      navigate('/dashboard');
    } else {
      toast.error(res.error ?? 'Unable to sign in');
    }
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        title="Branch Staff & Login Credentials"
        subtitle={`Create and manage staff accounts across all ${branches.length} branches — each staff member can sign in using their email & password`}
        actions={
          <button
            onClick={openCreate}
            className="px-3.5 py-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> Add Staff Login
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search staff name, email, phone..."
          className="w-full sm:w-64 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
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
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="ALL">All Roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Card List (Android App View) */}
      <div className="md:hidden space-y-2.5">
        {filtered.map((st) => {
          const branch = branches.find((b) => b.id === st.branchId);
          const showPw = Boolean(revealedIds[st.id]);
          return (
            <div
              key={st.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="h-9 w-9 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: branch?.accentColor ?? st.avatarColor }}
                  >
                    {st.name
                      .split(' ')
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold truncate">{st.name}</p>
                    <p className="text-[11px] text-slate-500">{st.phone}</p>
                  </div>
                </div>
                <Badge tone={ROLE_TONES[st.role]}>{st.role}</Badge>
              </div>
              <div className="text-[11px] font-mono bg-slate-50 dark:bg-slate-800/60 p-2 rounded-md space-y-0.5">
                <p className="truncate">{st.email}</p>
                <div className="flex items-center justify-between">
                  <span>Pass: {showPw ? st.password : '••••••••'}</span>
                  <button
                    onClick={() => setRevealedIds((p) => ({ ...p, [st.id]: !showPw }))}
                    className="text-blue-600 text-[10.5px] font-sans font-medium"
                  >
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                {branch && (
                  <span
                    className="px-2 py-0.5 rounded-md text-[10.5px] font-medium text-white truncate max-w-[45%]"
                    style={{ backgroundColor: branch.accentColor }}
                  >
                    {branch.name}
                  </span>
                )}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleSwitchToStaffLogin(st)}
                    className="px-2.5 py-1.5 rounded-md bg-emerald-600 text-white text-[11px] font-medium flex items-center gap-1"
                  >
                    <LogIn className="h-3 w-3" /> Login
                  </button>
                  <button
                    onClick={() => openEdit(st)}
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteId(st.id)}
                    className="p-1.5 rounded-md border border-rose-200 dark:border-rose-800 text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Data Table */}
      <div className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Staff Member</th>
              <th className="px-4 py-2.5">Branch</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Login Email</th>
              <th className="px-4 py-2.5">Password</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((st) => {
              const branch = branches.find((b) => b.id === st.branchId);
              const showPw = Boolean(revealedIds[st.id]);
              return (
                <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-8 w-8 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: branch?.accentColor ?? st.avatarColor }}
                      >
                        {st.name
                          .split(' ')
                          .slice(0, 2)
                          .map((p) => p[0])
                          .join('')}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{st.name}</p>
                        <p className="text-[11px] text-slate-500">{st.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {branch ? (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-white"
                        style={{ backgroundColor: branch.accentColor }}
                      >
                        {branch.name}
                      </span>
                    ) : (
                      'Unassigned'
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone={ROLE_TONES[st.role]}>{st.role}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">{st.email}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      <span>{showPw ? st.password : '••••••••'}</span>
                      <button
                        onClick={() => setRevealedIds((p) => ({ ...p, [st.id]: !showPw }))}
                        className="p-1 text-slate-400 hover:text-slate-600"
                        title={showPw ? 'Hide password' : 'Show password'}
                      >
                        {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => {
                        const next = st.status === 'Active' ? 'Inactive' : 'Active';
                        updateStaff(st.id, { status: next });
                        toast.success(`${st.name} marked ${next}`);
                      }}
                    >
                      <Badge tone={st.status === 'Active' ? 'green' : 'neutral'}>{st.status}</Badge>
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(`Email: ${st.email} | Password: ${st.password}`);
                        toast.success('Login credentials copied');
                      }}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Copy Login Credentials"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleSwitchToStaffLogin(st)}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium inline-flex items-center gap-1 mx-1"
                      title="Sign in as this staff member"
                    >
                      <LogIn className="h-3 w-3" /> Login
                    </button>
                    <button
                      onClick={() => openEdit(st)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit Staff"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(st.id)}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete Staff"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Staff Member' : 'Create Branch Staff Login'}>
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Assign Branch</label>
              <select
                value={fBranchId}
                disabled={isStaff}
                onChange={(e) => setFBranchId(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Role</label>
              <select
                value={fRole}
                onChange={(e) => setFRole(e.target.value as StaffRole)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Staff Full Name</label>
              <input
                required
                value={fName}
                onChange={(e) => {
                  const val = e.target.value;
                  setFName(val);
                  if (!editing && !fEmail) {
                    const brCode = branches.find((b) => b.id === fBranchId)?.city.slice(0, 3).toLowerCase() ?? 'leo';
                    const slug = val.toLowerCase().replace(/[^a-z]/g, '');
                    if (slug) setFEmail(`${slug}.${brCode}@leomobile.in`);
                  }
                }}
                placeholder="e.g. Ramesh Kumar"
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Phone Number</label>
              <input
                required
                value={fPhone}
                onChange={(e) => setFPhone(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Login Email</label>
              <input
                type="email"
                required
                value={fEmail}
                onChange={(e) => setFEmail(e.target.value)}
                placeholder="staff.branch@leomobile.in"
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Login Password</label>
              <input
                required
                value={fPassword}
                onChange={(e) => setFPassword(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Account Status</label>
            <select
              value={fStatus}
              onChange={(e) => setFStatus(e.target.value as StaffMember['status'])}
              className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="Active">Active (Can Sign In)</option>
              <option value="Inactive">Inactive (Login Blocked)</option>
            </select>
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
              {editing ? 'Save Changes' : 'Create Staff Login'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteStaff(deleteId);
            toast.success('Staff member removed');
          }
        }}
        title="Remove Staff Member"
        message="Remove this staff account and revoke their branch login?"
        confirmLabel="Remove"
        danger
      />
    </div>
  );
};
