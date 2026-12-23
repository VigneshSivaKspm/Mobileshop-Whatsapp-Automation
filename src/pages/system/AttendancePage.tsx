import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Clock,
  Copy,
  Download,
  Edit2,
  LogIn,
  LogOut,
  Plus,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AttendanceRecord, AttendanceStatus } from '../../types';
import { Badge, Modal, PageToolbar } from '../../components/common/UIPrimitives';
import { exportToCSV } from '../../utils/formatters';
import { getEffectiveBranchId } from '../../utils/branchScope';

const TODAY_DEFAULT = '2026-12-23';

const STATUS_TONE: Record<AttendanceStatus, 'green' | 'amber' | 'blue' | 'red' | 'purple'> = {
  Present: 'green',
  Late: 'amber',
  'Half Day': 'blue',
  Absent: 'red',
  'On Leave': 'purple',
};

export const AttendancePage: React.FC = () => {
  const {
    session,
    activeBranchId,
    branches,
    staffMembers,
    attendanceRecords,
    punchIn,
    punchOut,
    upsertAttendance,
  } = useAppStore();

  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);
  const isStaff = session.userType === 'staff';

  const [selectedDate, setSelectedDate] = useState(TODAY_DEFAULT);
  const [branchFilter, setBranchFilter] = useState(effectiveBranchId);
  const activeBranchFilter = isStaff ? effectiveBranchId : branchFilter;
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [clockText, setClockText] = useState('');

  // Quick Punch In/Out Panel State
  const defaultPunchStaffId = isStaff && session.staffId ? session.staffId : staffMembers[0]?.id ?? '';
  const [punchStaffId, setPunchStaffId] = useState(defaultPunchStaffId);
  const [punchNote, setPunchNote] = useState('');

  // Edit / Manual Attendance Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [fStaffId, setFStaffId] = useState(defaultPunchStaffId);
  const [fDate, setFDate] = useState(TODAY_DEFAULT);
  const [fStatus, setFStatus] = useState<AttendanceStatus>('Present');
  const [fIn, setFIn] = useState('09:30');
  const [fOut, setFOut] = useState('');
  const [fNote, setFNote] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (isStaff && session.staffId) {
      setPunchStaffId(session.staffId);
    }
  }, [isStaff, session.staffId]);

  // Scoped employees (Owner sees filtered branch or all; Staff sees only their branch!)
  const scopedEmployees = useMemo(
    () =>
      staffMembers.filter((st) => {
        if (activeBranchFilter !== 'ALL' && st.branchId !== activeBranchFilter) return false;
        return true;
      }),
    [staffMembers, activeBranchFilter]
  );

  // Merge each employee with their attendance record for selectedDate
  const dailyRows = useMemo(() => {
    return scopedEmployees
      .map((st) => {
        const rec = attendanceRecords.find((r) => r.staffId === st.id && r.date === selectedDate);
        return { staff: st, record: rec };
      })
      .filter(({ staff, record }) => {
        if (statusFilter !== 'ALL') {
          const stStatus = record?.status ?? 'Not Marked';
          if (stStatus !== statusFilter) return false;
        }
        if (
          search.trim() &&
          !`${staff.name} ${staff.role} ${record?.note ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
  }, [scopedEmployees, attendanceRecords, selectedDate, statusFilter, search]);

  const summary = useMemo(() => {
    const allForDate = scopedEmployees.map((st) =>
      attendanceRecords.find((r) => r.staffId === st.id && r.date === selectedDate)
    );
    return {
      total: scopedEmployees.length,
      present: allForDate.filter((r) => r?.status === 'Present').length,
      lateOrHalf: allForDate.filter((r) => r?.status === 'Late' || r?.status === 'Half Day').length,
      absentOrLeave: allForDate.filter((r) => r?.status === 'Absent' || r?.status === 'On Leave').length,
    };
  }, [scopedEmployees, attendanceRecords, selectedDate]);

  const selectedPunchStaff = staffMembers.find((s) => s.id === punchStaffId);
  const selectedPunchRecord = attendanceRecords.find(
    (r) => r.staffId === punchStaffId && r.date === selectedDate
  );

  const handleQuickPunchIn = () => {
    if (!punchStaffId) return;
    punchIn(punchStaffId, selectedDate, punchNote);
    toast.success(`${selectedPunchStaff?.name ?? 'Employee'} punched IN`);
    setPunchNote('');
  };

  const handleQuickPunchOut = () => {
    if (!punchStaffId) return;
    punchOut(punchStaffId, selectedDate, punchNote);
    toast.success(`${selectedPunchStaff?.name ?? 'Employee'} punched OUT`);
    setPunchNote('');
  };

  const openEditModal = (staffId: string, existing?: AttendanceRecord) => {
    setFStaffId(staffId);
    setFDate(selectedDate);
    setFStatus(existing?.status ?? 'Present');
    setFIn(existing?.punchInTime ?? '09:30');
    setFOut(existing?.punchOutTime ?? '');
    setFNote(existing?.note ?? '');
    setModalOpen(true);
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const st = staffMembers.find((s) => s.id === fStaffId);
    if (!st) return;
    upsertAttendance({
      staffId: st.id,
      staffName: st.name,
      role: st.role,
      branchId: st.branchId,
      date: fDate,
      status: fStatus,
      punchInTime: fStatus === 'Absent' || fStatus === 'On Leave' ? undefined : fIn || undefined,
      punchOutTime: fStatus === 'Absent' || fStatus === 'On Leave' ? undefined : fOut || undefined,
      note: fNote.trim() || undefined,
    });
    toast.success(`Attendance saved for ${st.name}`);
    setModalOpen(false);
  };

  // Ready-to-share plain-text attendance report
  const textReport = useMemo(() => {
    const branchLabel =
      activeBranchFilter === 'ALL'
        ? `All Branches (${branches.length})`
        : branches.find((b) => b.id === activeBranchFilter)?.name ?? 'Branch';

    const lines = [
      `LEO Mobile Shop — Attendance Report (${selectedDate})`,
      `Branch: ${branchLabel}`,
      `Total: ${summary.total} | Present: ${summary.present} | Late/Half: ${summary.lateOrHalf} | Absent/Leave: ${summary.absentOrLeave}`,
      `----------------------------------------`,
      ...dailyRows.map(({ staff, record }) => {
        const brCode = branches.find((b) => b.id === staff.branchId)?.code ?? '';
        const stLabel = record?.status ?? 'Not Marked';
        const inT = record?.punchInTime ?? '—';
        const outT = record?.punchOutTime ?? '—';
        const hrs = record?.totalHours ? ` (${record.totalHours})` : '';
        const noteStr = record?.note ? ` — ${record.note}` : '';
        return `• ${staff.name} [${brCode}]: ${stLabel} | In: ${inT} | Out: ${outT}${hrs}${noteStr}`;
      }),
    ];
    return lines.join('\n');
  }, [dailyRows, activeBranchFilter, branches, selectedDate, summary]);

  const handleExportCSV = () => {
    exportToCSV(
      `leo-attendance-${selectedDate}.csv`,
      dailyRows.map(({ staff, record }) => ({
        Date: selectedDate,
        Branch: branches.find((b) => b.id === staff.branchId)?.name ?? '',
        Employee: staff.name,
        Role: staff.role,
        Status: record?.status ?? 'Not Marked',
        PunchIn: record?.punchInTime ?? '',
        PunchOut: record?.punchOutTime ?? '',
        Hours: record?.totalHours ?? '',
        Note: record?.note ?? '',
      }))
    );
    toast.success('Attendance CSV downloaded');
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        title="Employee Attendance"
        subtitle="Track branch staff attendance, remarks, and daily Punch In / Punch Out logs"
        actions={
          <>
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              onClick={() => openEditModal(defaultPunchStaffId)}
              className="px-3.5 py-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" /> Log Attendance
            </button>
          </>
        }
      />

      {/* Live Punch In / Punch Out Card */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-100 text-xs font-medium">
              <Clock className="h-4 w-4" />
              <span>Live Punch Clock • {selectedDate}</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums tracking-tight">{clockText}</p>
            <p className="text-xs text-blue-100">
              {selectedPunchStaff?.name ?? 'Select employee'}:{' '}
              {selectedPunchRecord?.punchInTime ? (
                <>
                  In <strong>{selectedPunchRecord.punchInTime}</strong>
                  {selectedPunchRecord.punchOutTime ? (
                    <>
                      {' '}• Out <strong>{selectedPunchRecord.punchOutTime}</strong> ({selectedPunchRecord.totalHours})
                    </>
                  ) : (
                    ' • Currently Punched In'
                  )}
                </>
              ) : (
                'Not punched in yet today'
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:max-w-xl w-full">
            {!isStaff && (
              <select
                value={punchStaffId}
                onChange={(e) => setPunchStaffId(e.target.value)}
                className="px-2.5 py-2 rounded-md bg-white/15 border border-white/25 text-white text-xs font-medium outline-none"
              >
                {scopedEmployees.map((st) => (
                  <option key={st.id} value={st.id} className="text-slate-900">
                    {st.name}
                  </option>
                ))}
              </select>
            )}
            <input
              value={punchNote}
              onChange={(e) => setPunchNote(e.target.value)}
              placeholder="Optional note (e.g. Opening shift...)"
              className="flex-1 px-3 py-2 rounded-md bg-white/15 placeholder:text-blue-100/80 border border-white/25 text-white text-xs outline-none"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleQuickPunchIn}
                className="flex-1 sm:flex-none px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <LogIn className="h-4 w-4" /> Punch In
              </button>
              <button
                onClick={handleQuickPunchOut}
                className="flex-1 sm:flex-none px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <LogOut className="h-4 w-4" /> Punch Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 border-t-2 border-t-blue-600 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Staff</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.total}</p>
        </div>
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 border-t-2 border-t-emerald-600 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Present</span>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.present}</p>
        </div>
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 border-t-2 border-t-amber-500 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Late / Half Day</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.lateOrHalf}</p>
        </div>
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 border-t-2 border-t-rose-500 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Absent / Leave</span>
            <LogOut className="h-4 w-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold tabular-nums mt-1.5">{summary.absentOrLeave}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
          <button
            onClick={() => setSelectedDate('2026-12-23')}
            className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Today
          </button>
          <button
            onClick={() => setSelectedDate('2026-12-22')}
            className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Yesterday
          </button>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search employee or remark..."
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
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="ALL">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Late">Late</option>
          <option value="Half Day">Half Day</option>
          <option value="On Leave">On Leave</option>
          <option value="Absent">Absent</option>
          <option value="Not Marked">Not Marked</option>
        </select>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-2.5">
        {dailyRows.map(({ staff, record }) => {
          const branch = branches.find((b) => b.id === staff.branchId);
          return (
            <div
              key={staff.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold truncate">{staff.name}</p>
                  <p className="text-xs text-slate-500">
                    {staff.role} • {branch?.code ?? ''}
                  </p>
                </div>
                {record ? (
                  <Badge tone={STATUS_TONE[record.status]}>{record.status}</Badge>
                ) : (
                  <Badge tone="neutral">Not Marked</Badge>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 dark:bg-slate-800/60 p-2 rounded-md text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">Punch In</span>
                  <span className="font-semibold tabular-nums">{record?.punchInTime ?? '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Punch Out</span>
                  <span className="font-semibold tabular-nums">{record?.punchOutTime ?? '—'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Hours</span>
                  <span className="font-semibold tabular-nums">{record?.totalHours ?? '—'}</span>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">
                {record?.note || 'No attendance remark logged yet.'}
              </p>

              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    punchIn(staff.id, selectedDate);
                    toast.success(`${staff.name} punched IN`);
                  }}
                  className="px-2.5 py-1.5 rounded-md bg-emerald-600 text-white text-[11px] font-medium flex items-center gap-1"
                >
                  <LogIn className="h-3 w-3" /> In
                </button>
                <button
                  onClick={() => {
                    punchOut(staff.id, selectedDate);
                    toast.success(`${staff.name} punched OUT`);
                  }}
                  className="px-2.5 py-1.5 rounded-md bg-rose-600 text-white text-[11px] font-medium flex items-center gap-1"
                >
                  <LogOut className="h-3 w-3" /> Out
                </button>
                <button
                  onClick={() => openEditModal(staff.id, record)}
                  className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Attendance Table */}
      <div className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Employee</th>
              <th className="px-4 py-2.5">Branch</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Punch In</th>
              <th className="px-4 py-2.5">Punch Out</th>
              <th className="px-4 py-2.5">Hours</th>
              <th className="px-4 py-2.5">Attendance Text / Remark</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {dailyRows.map(({ staff, record }) => {
              const branch = branches.find((b) => b.id === staff.branchId);
              return (
                <tr key={staff.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5">
                    <p className="font-semibold text-slate-900 dark:text-white">{staff.name}</p>
                    <p className="text-[11px] text-slate-500">{staff.role}</p>
                  </td>
                  <td className="px-4 py-2.5">
                    {branch && (
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-medium text-white"
                        style={{ backgroundColor: branch.accentColor }}
                      >
                        {branch.code}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {record ? (
                      <Badge tone={STATUS_TONE[record.status]}>{record.status}</Badge>
                    ) : (
                      <Badge tone="neutral">Not Marked</Badge>
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                    {record?.punchInTime ?? '—'}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums font-medium text-rose-600 dark:text-rose-400">
                    {record?.punchOutTime ?? '—'}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums font-semibold">
                    {record?.totalHours ?? '—'}
                  </td>
                  <td className="px-4 py-2.5 max-w-64 text-slate-600 dark:text-slate-300">
                    {record?.note || '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        punchIn(staff.id, selectedDate);
                        toast.success(`${staff.name} punched IN`);
                      }}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium inline-flex items-center gap-1 mr-1"
                    >
                      <LogIn className="h-3 w-3" /> In
                    </button>
                    <button
                      onClick={() => {
                        punchOut(staff.id, selectedDate);
                        toast.success(`${staff.name} punched OUT`);
                      }}
                      className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-medium inline-flex items-center gap-1 mr-1"
                    >
                      <LogOut className="h-3 w-3" /> Out
                    </button>
                    <button
                      onClick={() => openEditModal(staff.id, record)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit Status & Remark"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Shareable Attendance Text Summary */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Attendance Text Report (WhatsApp Ready)
            </h3>
            <p className="text-xs text-slate-500">
              Plain-text daily attendance log ready to copy & share with management
            </p>
          </div>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(textReport);
              toast.success('Attendance text report copied');
            }}
            className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <Copy className="h-3.5 w-3.5" /> Copy Text Report
          </button>
        </div>
        <pre className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
          {textReport}
        </pre>
      </div>

      {/* Log / Edit Attendance Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log / Update Attendance"
        subtitle="Set status, punch timings, and employee remark"
      >
        <form onSubmit={handleSaveManual} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Employee</label>
              <select
                value={fStaffId}
                onChange={(e) => setFStaffId(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {scopedEmployees.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Date</label>
              <input
                type="date"
                required
                value={fDate}
                onChange={(e) => setFDate(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Status</label>
              <select
                value={fStatus}
                onChange={(e) => setFStatus(e.target.value as AttendanceStatus)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Half Day">Half Day</option>
                <option value="On Leave">On Leave</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Punch In</label>
              <input
                type="time"
                value={fIn}
                onChange={(e) => setFIn(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Punch Out</label>
              <input
                type="time"
                value={fOut}
                onChange={(e) => setFOut(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Attendance Note / Remark</label>
            <textarea
              rows={3}
              value={fNote}
              onChange={(e) => setFNote(e.target.value)}
              placeholder="e.g. Arrived on time, Half-day doctor visit, Approved leave..."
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
              Save Attendance
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
