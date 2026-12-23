import { AttendanceRecord, Branch, FollowUpItem, StaffMember } from '../types';
import { INITIAL_CUSTOMERS } from './crmServiceDemo';

export const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'BR-01',
    name: 'LEO Gandhipuram (HQ)',
    code: 'CBE-01',
    city: 'Coimbatore',
    address: '#42 Cross Cut Road, Gandhipuram, Coimbatore 641012',
    phone: '+91 98400 12345',
    managerName: 'Karthik Selvam',
    openingHours: '9:30 AM – 9:30 PM',
    status: 'Active',
    accentColor: '#2563eb',
    createdAt: '2025-01-10T09:00:00Z',
  },
  {
    id: 'BR-02',
    name: 'LEO T. Nagar Flagship',
    code: 'CHN-02',
    city: 'Chennai',
    address: '#18 Usman Road, T. Nagar, Chennai 600017',
    phone: '+91 98401 23456',
    managerName: 'Priya Dharshini',
    openingHours: '10:00 AM – 9:30 PM',
    status: 'Active',
    accentColor: '#059669',
    createdAt: '2025-04-15T09:00:00Z',
  },
  {
    id: 'BR-03',
    name: 'LEO Anna Nagar',
    code: 'MDU-03',
    city: 'Madurai',
    address: '#85 80 Feet Road, Anna Nagar, Madurai 625020',
    phone: '+91 98402 34567',
    managerName: 'Arun Prakash',
    openingHours: '9:30 AM – 9:00 PM',
    status: 'Active',
    accentColor: '#7c3aed',
    createdAt: '2025-08-01T09:00:00Z',
  },
  {
    id: 'BR-04',
    name: 'LEO Fairlands',
    code: 'SLM-04',
    city: 'Salem',
    address: '#12 Saradha College Road, Fairlands, Salem 636016',
    phone: '+91 98403 45678',
    managerName: 'Divya Bharathi',
    openingHours: '9:30 AM – 9:00 PM',
    status: 'Active',
    accentColor: '#d97706',
    createdAt: '2026-01-20T09:00:00Z',
  },
];

export const INITIAL_STAFF: StaffMember[] = [
  // BR-01 Coimbatore
  {
    id: 'STF-101',
    branchId: 'BR-01',
    name: 'Karthik Selvam',
    email: 'karthik.cbe@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98422 11001',
    role: 'Branch Manager',
    status: 'Active',
    avatarColor: '#2563eb',
    createdAt: '2025-01-12T09:00:00Z',
  },
  {
    id: 'STF-102',
    branchId: 'BR-01',
    name: 'Suresh Babu',
    email: 'suresh.cbe@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98422 11002',
    role: 'Sales Executive',
    status: 'Active',
    avatarColor: '#0284c7',
    createdAt: '2025-02-01T09:00:00Z',
  },
  {
    id: 'STF-103',
    branchId: 'BR-01',
    name: 'Arun Kumar',
    email: 'arunkumar.cbe@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98422 11003',
    role: 'Service Technician',
    status: 'Active',
    avatarColor: '#0d9488',
    createdAt: '2025-02-10T09:00:00Z',
  },

  // BR-02 Chennai
  {
    id: 'STF-201',
    branchId: 'BR-02',
    name: 'Priya Dharshini',
    email: 'priya.chn@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98401 22001',
    role: 'Branch Manager',
    status: 'Active',
    avatarColor: '#059669',
    createdAt: '2025-04-16T09:00:00Z',
  },
  {
    id: 'STF-202',
    branchId: 'BR-02',
    name: 'Vignesh R',
    email: 'vignesh.chn@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98401 22002',
    role: 'WhatsApp Coordinator',
    status: 'Active',
    avatarColor: '#16a34a',
    createdAt: '2025-04-20T09:00:00Z',
  },
  {
    id: 'STF-203',
    branchId: 'BR-02',
    name: 'Vijay Anand',
    email: 'vijay.chn@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98401 22003',
    role: 'Service Technician',
    status: 'Active',
    avatarColor: '#0f766e',
    createdAt: '2025-05-01T09:00:00Z',
  },

  // BR-03 Madurai
  {
    id: 'STF-301',
    branchId: 'BR-03',
    name: 'Arun Prakash',
    email: 'arun.mdu@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98402 33001',
    role: 'Branch Manager',
    status: 'Active',
    avatarColor: '#7c3aed',
    createdAt: '2025-08-02T09:00:00Z',
  },
  {
    id: 'STF-302',
    branchId: 'BR-03',
    name: 'Meenakshi S',
    email: 'meenakshi.mdu@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98402 33002',
    role: 'Sales Executive',
    status: 'Active',
    avatarColor: '#9333ea',
    createdAt: '2025-08-12T09:00:00Z',
  },
  {
    id: 'STF-303',
    branchId: 'BR-03',
    name: 'Prakash M',
    email: 'prakash.mdu@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98402 33003',
    role: 'Service Technician',
    status: 'Active',
    avatarColor: '#6d28d9',
    createdAt: '2025-09-01T09:00:00Z',
  },

  // BR-04 Salem
  {
    id: 'STF-401',
    branchId: 'BR-04',
    name: 'Divya Bharathi',
    email: 'divya.slm@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98403 44001',
    role: 'Branch Manager',
    status: 'Active',
    avatarColor: '#d97706',
    createdAt: '2026-01-21T09:00:00Z',
  },
  {
    id: 'STF-402',
    branchId: 'BR-04',
    name: 'Deepak S',
    email: 'deepak.slm@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98403 44002',
    role: 'WhatsApp Coordinator',
    status: 'Active',
    avatarColor: '#ea580c',
    createdAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'STF-403',
    branchId: 'BR-04',
    name: 'Nandhini K',
    email: 'nandhini.slm@leomobile.in',
    password: 'Staff@123',
    phone: '+91 98403 44003',
    role: 'Sales Executive',
    status: 'Active',
    avatarColor: '#b45309',
    createdAt: '2026-02-15T09:00:00Z',
  },
];

const FOLLOWUP_DATES = [
  '2026-12-21', '2026-12-22', // Overdue
  '2026-12-23', '2026-12-23', '2026-12-23', '2026-12-23', '2026-12-23', // Today
  '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', // Upcoming
];
const FOLLOWUP_TYPES: FollowUpItem['type'][] = ['WhatsApp', 'Call', 'Store Visit', 'Repair Update'];
const PRIORITIES: FollowUpItem['priority'][] = ['High', 'Medium', 'Low'];
const TIMES = ['10:30', '11:45', '14:00', '16:30', '18:00', '19:15'];

const FOLLOWUP_NOTES = [
  'Confirm Dark Chrome color hold & tempered glass combo offer.',
  'Customer asked for old Samsung exchange bonus valuation before visiting.',
  'Call after 6 PM to confirm Bajaj EMI approval documents.',
  'Notify customer once OLED display spare arrives at branch.',
  'Send comparison PDF/summary between Vivo V40 and Galaxy A55.',
  'Follow up on corporate 5-unit Galaxy A35 quote.',
];

export const INITIAL_FOLLOWUPS: FollowUpItem[] = Array.from({ length: 18 }, (_, idx) => {
  const cust = INITIAL_CUSTOMERS[idx];
  const branch = INITIAL_BRANCHES[idx % INITIAL_BRANCHES.length];
  const branchStaff = INITIAL_STAFF.filter((s) => s.branchId === branch.id);
  const staff = branchStaff[idx % branchStaff.length] ?? INITIAL_STAFF[0];
  const isCompleted = idx >= 15;

  return {
    id: `FUP-${String(701 + idx)}`,
    customerId: cust.id,
    customerName: cust.name,
    customerPhone: cust.phone,
    branchId: branch.id,
    assignedStaffId: staff.id,
    type: FOLLOWUP_TYPES[idx % FOLLOWUP_TYPES.length],
    priority: PRIORITIES[idx % PRIORITIES.length],
    dueDate: FOLLOWUP_DATES[idx % FOLLOWUP_DATES.length],
    dueTime: TIMES[idx % TIMES.length],
    modelInterest: cust.interestedModels[0],
    estimatedBudget: cust.estimatedBudget,
    note: FOLLOWUP_NOTES[idx % FOLLOWUP_NOTES.length],
    status: isCompleted ? 'Completed' : 'Pending',
    outcome: isCompleted ? 'Customer confirmed store pickup for weekend' : undefined,
    createdAt: '2026-12-20T10:00:00Z',
  };
});

const ATT_DATES = ['2026-12-23', '2026-12-22', '2026-12-21'];
const ATT_NOTES = [
  'Opening shift on time. Showroom display ready.',
  'Handling customer enquiries & WhatsApp chats.',
  'Delayed slightly due to morning traffic.',
  'Covering express repair bench & QC testing.',
  'Approved personal half-day leave in afternoon.',
  'Sick leave informed via WhatsApp to manager.',
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = ATT_DATES.flatMap((date, dIdx) =>
  INITIAL_STAFF.map((st, sIdx) => {
    const isToday = dIdx === 0;
    const mod = (sIdx + dIdx * 3) % 10;
    const status: AttendanceRecord['status'] =
      mod === 9 ? 'On Leave' : mod === 8 ? 'Half Day' : mod === 7 ? 'Late' : 'Present';
    const punchInTime =
      status === 'On Leave' ? undefined : status === 'Late' ? '10:22' : `09:${String(18 + (sIdx % 25)).padStart(2, '0')}`;
    const punchOutTime =
      status === 'On Leave'
        ? undefined
        : isToday && sIdx % 3 !== 0
          ? undefined
          : status === 'Half Day'
            ? '14:15'
            : `19:${String(10 + (sIdx % 35)).padStart(2, '0')}`;
    const totalHours =
      punchInTime && punchOutTime
        ? status === 'Half Day'
          ? '4h 50m'
          : '9h 42m'
        : undefined;

    return {
      id: `ATT-${date.replace(/-/g, '')}-${st.id}`,
      staffId: st.id,
      staffName: st.name,
      role: st.role,
      branchId: st.branchId,
      date,
      punchInTime,
      punchOutTime,
      totalHours,
      status,
      note:
        status === 'On Leave'
          ? ATT_NOTES[5]
          : status === 'Half Day'
            ? ATT_NOTES[4]
            : status === 'Late'
              ? ATT_NOTES[2]
              : ATT_NOTES[sIdx % 2 === 0 ? 0 : sIdx % 3 === 0 ? 3 : 1],
      updatedAt: `${date}T10:00:00Z`,
    };
  })
);
