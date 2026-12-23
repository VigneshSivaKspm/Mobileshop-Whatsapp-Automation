import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AccessoryProduct,
  AIConfig,
  AppNotification,
  AttendanceRecord,
  AutomationLog,
  AutomationRule,
  Branch,
  Brand,
  Conversation,
  ConversationMessage,
  Customer,
  DemoSession,
  FollowUpItem,
  KnowledgeEntry,
  LeadStage,
  MessageAttachment,
  MessageTemplate,
  MobileProduct,
  QuickReply,
  RepairStage,
  SalesEnquiry,
  ServiceCategory,
  ServiceRequest,
  StaffMember,
  ThemeMode,
} from '../types';
import { INITIAL_ACCESSORIES, INITIAL_BRANDS, INITIAL_MOBILES } from '../data/catalogDemo';
import {
  INITIAL_CUSTOMERS,
  INITIAL_SALES_ENQUIRIES,
  INITIAL_SERVICE_CATEGORIES,
  INITIAL_SERVICE_REQUESTS,
} from '../data/crmServiceDemo';
import {
  INITIAL_AI_CONFIG,
  INITIAL_AUTOMATION_LOGS,
  INITIAL_AUTOMATION_RULES,
  INITIAL_CONVERSATIONS,
  INITIAL_KNOWLEDGE_BASE,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUICK_REPLIES,
  INITIAL_TEMPLATES,
} from '../data/communicationDemo';
import { INITIAL_ATTENDANCE, INITIAL_BRANCHES, INITIAL_FOLLOWUPS, INITIAL_STAFF } from '../data/branchStaffDemo';
import { generateAIReply } from '../utils/aiEngine';
import { formatINR } from '../utils/formatters';

interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  session: DemoSession;
  activeBranchId: string; // 'ALL' or Branch.id

  branches: Branch[];
  staffMembers: StaffMember[];
  attendanceRecords: AttendanceRecord[];
  followUps: FollowUpItem[];

  brands: Brand[];
  mobiles: MobileProduct[];
  accessories: AccessoryProduct[];
  customers: Customer[];
  conversations: Conversation[];
  quickReplies: QuickReply[];
  salesEnquiries: SalesEnquiry[];
  serviceCategories: ServiceCategory[];
  serviceRequests: ServiceRequest[];
  templates: MessageTemplate[];
  knowledgeBase: KnowledgeEntry[];
  automationRules: AutomationRule[];
  automationLogs: AutomationLog[];
  aiConfig: AIConfig;
  notifications: AppNotification[];

  // UI / Auth / Branch Context
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setActiveBranchId: (branchId: string) => void;
  loginDemo: (email: string, password: string) => { ok: boolean; error?: string };
  logoutDemo: () => void;

  // Branches & Staff Management
  addBranch: (branch: Omit<Branch, 'id' | 'createdAt'>) => void;
  updateBranch: (id: string, patch: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;

  addStaff: (staff: Omit<StaffMember, 'id' | 'createdAt'>) => void;
  updateStaff: (id: string, patch: Partial<StaffMember>) => void;
  deleteStaff: (id: string) => void;

  // Attendance & Punch In/Out
  punchIn: (staffId: string, date: string, note?: string) => void;
  punchOut: (staffId: string, date: string, note?: string) => void;
  upsertAttendance: (record: Omit<AttendanceRecord, 'id' | 'updatedAt'>) => void;
  deleteAttendance: (id: string) => void;

  // Follow-ups
  addFollowUp: (item: Omit<FollowUpItem, 'id' | 'createdAt'>) => void;
  updateFollowUp: (id: string, patch: Partial<FollowUpItem>) => void;
  completeFollowUp: (id: string, outcome?: string) => void;
  deleteFollowUp: (id: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;

  // Conversations & WhatsApp Simulation
  markConversationRead: (convId: string) => void;
  toggleConversationHandler: (convId: string, handler: 'ai' | 'human', reason?: string) => void;
  updateConversationStatus: (convId: string, status: Conversation['status']) => void;
  sendMessage: (
    convId: string,
    text: string,
    sender: ConversationMessage['sender'],
    attachment?: MessageAttachment
  ) => void;
  simulateCustomerReply: (convId: string, text: string) => { aiReplied: boolean; intent: string };
  addQuickReply: (qr: Omit<QuickReply, 'id'>) => void;
  deleteQuickReply: (id: string) => void;

  // Brands & Mobiles
  addBrand: (brand: Omit<Brand, 'id'>) => void;
  updateBrand: (id: string, patch: Partial<Brand>) => void;
  deleteBrand: (id: string) => void;

  addMobile: (mobile: Omit<MobileProduct, 'id' | 'updatedAt' | 'enquiryCount'>) => void;
  updateMobile: (id: string, patch: Partial<MobileProduct>) => void;
  duplicateMobile: (id: string) => void;
  deleteMobile: (id: string) => void;
  bulkUpdatePrices: (ids: string[], percentChange: number) => void;
  importMobiles: (items: MobileProduct[]) => void;

  // Accessories
  addAccessory: (acc: Omit<AccessoryProduct, 'id'>) => void;
  updateAccessory: (id: string, patch: Partial<AccessoryProduct>) => void;
  deleteAccessory: (id: string) => void;

  // Customers & Leads
  addCustomer: (cust: Omit<Customer, 'id' | 'createdAt' | 'lastActiveAt'>) => void;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  updateLeadStage: (customerId: string, stage: LeadStage) => void;
  addSalesEnquiry: (enq: Omit<SalesEnquiry, 'id' | 'createdAt'>) => void;
  updateSalesEnquiryStage: (id: string, stage: LeadStage) => void;

  // Service & Repairs
  addServiceCategory: (cat: Omit<ServiceCategory, 'id'>) => void;
  updateServiceCategory: (id: string, patch: Partial<ServiceCategory>) => void;
  addServiceRequest: (req: Omit<ServiceRequest, 'id' | 'timeline'>) => void;
  updateServiceRequest: (id: string, patch: Partial<ServiceRequest>) => void;
  updateRepairStatus: (
    id: string,
    newStatus: RepairStage,
    note?: string,
    finalCost?: number | null,
    approvalStatus?: ServiceRequest['approvalStatus']
  ) => void;

  // AI, Rules, KB, Templates
  updateAIConfig: (patch: Partial<AIConfig>) => void;
  addAutomationRule: (rule: Omit<AutomationRule, 'id' | 'executionCount' | 'lastTriggeredAt'>) => void;
  updateAutomationRule: (id: string, patch: Partial<AutomationRule>) => void;
  duplicateAutomationRule: (id: string) => void;
  deleteAutomationRule: (id: string) => void;

  addKnowledgeEntry: (entry: Omit<KnowledgeEntry, 'id' | 'updatedAt'>) => void;
  updateKnowledgeEntry: (id: string, patch: Partial<KnowledgeEntry>) => void;
  deleteKnowledgeEntry: (id: string) => void;

  addTemplate: (tpl: Omit<MessageTemplate, 'id' | 'usageCount'>) => void;
  updateTemplate: (id: string, patch: Partial<MessageTemplate>) => void;
  deleteTemplate: (id: string) => void;

  resetDemoData: () => void;
}

const nowIso = () => new Date().toISOString();
const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;

const BRANCH_IDS = ['BR-01', 'BR-02', 'BR-03', 'BR-04'];

function getInitialData() {
  return {
    theme: 'light' as ThemeMode,
    sidebarCollapsed: false,
    activeBranchId: 'ALL',
    session: {
      isAuthenticated: false,
      userType: 'owner' as const,
      email: '',
      name: 'Vetrivelan (Owner)',
      role: 'Store Owner & Super Admin',
      loginTime: '',
    },
    branches: INITIAL_BRANCHES,
    staffMembers: INITIAL_STAFF,
    attendanceRecords: INITIAL_ATTENDANCE,
    followUps: INITIAL_FOLLOWUPS,
    brands: INITIAL_BRANDS,
    mobiles: INITIAL_MOBILES,
    accessories: INITIAL_ACCESSORIES,
    customers: INITIAL_CUSTOMERS.map((c, i) => ({ ...c, branchId: BRANCH_IDS[i % BRANCH_IDS.length] })),
    conversations: INITIAL_CONVERSATIONS.map((c, i) => ({ ...c, branchId: BRANCH_IDS[i % BRANCH_IDS.length] })),
    quickReplies: INITIAL_QUICK_REPLIES,
    salesEnquiries: INITIAL_SALES_ENQUIRIES.map((e, i) => ({ ...e, branchId: BRANCH_IDS[i % BRANCH_IDS.length] })),
    serviceCategories: INITIAL_SERVICE_CATEGORIES,
    serviceRequests: INITIAL_SERVICE_REQUESTS.map((r, i) => ({ ...r, branchId: BRANCH_IDS[i % BRANCH_IDS.length] })),
    templates: INITIAL_TEMPLATES,
    knowledgeBase: INITIAL_KNOWLEDGE_BASE,
    automationRules: INITIAL_AUTOMATION_RULES,
    automationLogs: INITIAL_AUTOMATION_LOGS,
    aiConfig: INITIAL_AI_CONFIG,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...getInitialData(),

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setActiveBranchId: (branchId) =>
        set((s) => {
          if (s.session.isAuthenticated && s.session.userType === 'staff' && s.session.branchId) {
            return { activeBranchId: s.session.branchId };
          }
          return { activeBranchId: branchId };
        }),

      loginDemo: (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        const state = get();

        if (cleanEmail === 'admin@legendaryone.in' && password === 'Demo@123') {
          set({
            activeBranchId: 'ALL',
            session: {
              isAuthenticated: true,
              userType: 'owner',
              email: 'admin@legendaryone.in',
              name: 'Vetrivelan (Owner)',
              role: 'Store Owner & Super Admin',
              loginTime: nowIso(),
            },
          });
          return { ok: true };
        }

        const staff = state.staffMembers.find(
          (st) => st.email.toLowerCase() === cleanEmail && st.password === password
        );

        if (staff) {
          if (staff.status !== 'Active') {
            return { ok: false, error: 'This staff account is inactive. Contact the store owner.' };
          }
          const branch = state.branches.find((b) => b.id === staff.branchId);
          set({
            activeBranchId: staff.branchId,
            session: {
              isAuthenticated: true,
              userType: 'staff',
              staffId: staff.id,
              branchId: staff.branchId,
              branchName: branch?.name ?? 'LEO Branch',
              email: staff.email,
              name: staff.name,
              role: staff.role,
              loginTime: nowIso(),
            },
          });
          return { ok: true };
        }

        return { ok: false, error: 'Invalid email or password. Select a quick account below or check Staff Logins.' };
      },

      logoutDemo: () =>
        set((s) => ({
          session: { ...s.session, isAuthenticated: false },
        })),

      // Branches
      addBranch: (branch) =>
        set((s) => ({
          branches: [...s.branches, { ...branch, id: uid('BR'), createdAt: nowIso() }],
        })),
      updateBranch: (id, patch) =>
        set((s) => ({
          branches: s.branches.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),
      deleteBranch: (id) =>
        set((s) => ({
          branches: s.branches.filter((b) => b.id !== id),
          activeBranchId: s.activeBranchId === id ? 'ALL' : s.activeBranchId,
        })),

      // Staff Members
      addStaff: (staff) =>
        set((s) => ({
          staffMembers: [...s.staffMembers, { ...staff, id: uid('STF'), createdAt: nowIso() }],
        })),
      updateStaff: (id, patch) =>
        set((s) => ({
          staffMembers: s.staffMembers.map((st) => (st.id === id ? { ...st, ...patch } : st)),
        })),
      deleteStaff: (id) =>
        set((s) => ({
          staffMembers: s.staffMembers.filter((st) => st.id !== id),
        })),

      // Attendance & Punch In / Punch Out
      punchIn: (staffId, date, note) =>
        set((s) => {
          const staff = s.staffMembers.find((st) => st.id === staffId);
          if (!staff) return s;
          const now = new Date();
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          const timeStr = `${hh}:${mm}`;
          const isLate = now.getHours() > 10 || (now.getHours() === 10 && now.getMinutes() > 0);
          const existing = s.attendanceRecords.find((r) => r.staffId === staffId && r.date === date);
          const updated: AttendanceRecord = existing
            ? {
                ...existing,
                punchInTime: timeStr,
                status: isLate ? 'Late' : 'Present',
                note: note?.trim() ? note.trim() : existing.note,
                updatedAt: nowIso(),
              }
            : {
                id: `ATT-${date.replace(/-/g, '')}-${staffId}`,
                staffId: staff.id,
                staffName: staff.name,
                role: staff.role,
                branchId: staff.branchId,
                date,
                punchInTime: timeStr,
                status: isLate ? 'Late' : 'Present',
                note: note?.trim() || (isLate ? 'Late punch-in recorded' : 'Punched in on time'),
                updatedAt: nowIso(),
              };

          return {
            attendanceRecords: existing
              ? s.attendanceRecords.map((r) => (r.id === existing.id ? updated : r))
              : [updated, ...s.attendanceRecords],
          };
        }),

      punchOut: (staffId, date, note) =>
        set((s) => {
          const staff = s.staffMembers.find((st) => st.id === staffId);
          if (!staff) return s;
          const now = new Date();
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          const outStr = `${hh}:${mm}`;
          const existing = s.attendanceRecords.find((r) => r.staffId === staffId && r.date === date);

          const calcHours = (inTime?: string): string | undefined => {
            if (!inTime || !inTime.includes(':')) return undefined;
            const [ih, im] = inTime.split(':').map(Number);
            const totalMins = Math.max(0, now.getHours() * 60 + now.getMinutes() - (ih * 60 + im));
            return `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`;
          };

          const updated: AttendanceRecord = existing
            ? {
                ...existing,
                punchOutTime: outStr,
                totalHours: calcHours(existing.punchInTime),
                note: note?.trim()
                  ? existing.note
                    ? `${existing.note} | Out: ${note.trim()}`
                    : note.trim()
                  : existing.note,
                updatedAt: nowIso(),
              }
            : {
                id: `ATT-${date.replace(/-/g, '')}-${staffId}`,
                staffId: staff.id,
                staffName: staff.name,
                role: staff.role,
                branchId: staff.branchId,
                date,
                punchOutTime: outStr,
                status: 'Present',
                note: note?.trim() || 'Punched out',
                updatedAt: nowIso(),
              };

          return {
            attendanceRecords: existing
              ? s.attendanceRecords.map((r) => (r.id === existing.id ? updated : r))
              : [updated, ...s.attendanceRecords],
          };
        }),

      upsertAttendance: (record) =>
        set((s) => {
          const existing = s.attendanceRecords.find(
            (r) => r.staffId === record.staffId && r.date === record.date
          );
          const calcHours = (inTime?: string, outTime?: string): string | undefined => {
            if (!inTime || !outTime || !inTime.includes(':') || !outTime.includes(':')) return undefined;
            const [ih, im] = inTime.split(':').map(Number);
            const [oh, om] = outTime.split(':').map(Number);
            const totalMins = Math.max(0, oh * 60 + om - (ih * 60 + im));
            return `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`;
          };

          const nextRec: AttendanceRecord = {
            ...record,
            id: existing?.id ?? `ATT-${record.date.replace(/-/g, '')}-${record.staffId}`,
            totalHours: calcHours(record.punchInTime, record.punchOutTime) ?? record.totalHours,
            updatedAt: nowIso(),
          };
          return {
            attendanceRecords: existing
              ? s.attendanceRecords.map((r) => (r.id === existing.id ? nextRec : r))
              : [nextRec, ...s.attendanceRecords],
          };
        }),

      deleteAttendance: (id) =>
        set((s) => ({
          attendanceRecords: s.attendanceRecords.filter((r) => r.id !== id),
        })),

      // Follow-ups
      addFollowUp: (item) =>
        set((s) => ({
          followUps: [{ ...item, id: uid('FUP'), createdAt: nowIso() }, ...s.followUps],
        })),
      updateFollowUp: (id, patch) =>
        set((s) => ({
          followUps: s.followUps.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        })),
      completeFollowUp: (id, outcome) =>
        set((s) => ({
          followUps: s.followUps.map((f) =>
            f.id === id ? { ...f, status: 'Completed', outcome: outcome ?? 'Completed' } : f
          ),
        })),
      deleteFollowUp: (id) =>
        set((s) => ({
          followUps: s.followUps.filter((f) => f.id !== id),
        })),

      // Notifications
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
      dismissNotification: (id) =>
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== id),
        })),

      markConversationRead: (convId) =>
        set((s) => ({
          conversations: s.conversations.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c)),
        })),

      toggleConversationHandler: (convId, handler, reason) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  handler,
                  aiPausedReason: handler === 'human' ? reason ?? 'Staff takeover' : undefined,
                  messages: [
                    ...c.messages,
                    {
                      id: uid('MSG'),
                      conversationId: convId,
                      sender: 'system',
                      text:
                        handler === 'human'
                          ? `Switched to Staff handling`
                          : 'AI Assistant resumed',
                      timestamp: nowIso(),
                      status: 'read',
                    },
                  ],
                }
              : c
          ),
        })),

      updateConversationStatus: (convId, status) =>
        set((s) => ({
          conversations: s.conversations.map((c) => (c.id === convId ? { ...c, status } : c)),
        })),

      sendMessage: (convId, text, sender, attachment) =>
        set((s) => {
          const ts = nowIso();
          return {
            conversations: s.conversations.map((c) => {
              if (c.id !== convId) return c;
              const newMsg: ConversationMessage = {
                id: uid('MSG'),
                conversationId: convId,
                sender,
                text,
                timestamp: ts,
                status: sender === 'customer' ? 'read' : 'delivered',
                attachment,
              };
              return {
                ...c,
                lastMessagePreview: text.slice(0, 82),
                lastMessageTime: ts,
                unreadCount: sender === 'customer' ? c.unreadCount + 1 : 0,
                status: sender === 'admin' || sender === 'ai' ? 'Active' : 'Pending Reply',
                messages: [...c.messages, newMsg],
              };
            }),
          };
        }),

      simulateCustomerReply: (convId, text) => {
        const state = get();
        const conv = state.conversations.find((c) => c.id === convId);
        if (!conv) return { aiReplied: false, intent: 'Unknown' };

        const ts = nowIso();
        const customer = state.customers.find((cu) => cu.id === conv.customerId);
        const custMsg: ConversationMessage = {
          id: uid('MSG'),
          conversationId: convId,
          sender: 'customer',
          text,
          timestamp: ts,
          status: 'read',
        };

        const shouldAutoAI =
          state.aiConfig.enabled &&
          state.aiConfig.mode === 'auto' &&
          conv.handler === 'ai';

        const aiResult = generateAIReply(text, {
          mobiles: state.mobiles,
          accessories: state.accessories,
          serviceCategories: state.serviceCategories,
          serviceRequests: state.serviceRequests,
          knowledgeBase: state.knowledgeBase,
          aiConfig: state.aiConfig,
          customerLanguage: customer?.preferredLanguage,
        });

        const updatedMessages = [...conv.messages, custMsg];
        let nextHandler = conv.handler;
        let nextStatus: Conversation['status'] = 'Pending Reply';
        let aiPausedReason = conv.aiPausedReason;

        if (shouldAutoAI) {
          const aiMsg: ConversationMessage = {
            id: uid('MSG'),
            conversationId: convId,
            sender: 'ai',
            text: aiResult.replyText,
            timestamp: new Date(Date.now() + 800).toISOString(),
            status: 'delivered',
            language: aiResult.detectedLanguage,
            attachment: aiResult.attachment,
          };
          updatedMessages.push(aiMsg);
          nextStatus = aiResult.shouldFlagFollowUp ? 'Follow-up Required' : 'Active';
          if (aiResult.shouldHandover) {
            nextHandler = 'human';
            aiPausedReason = 'Customer requested staff assistance';
          }
        }

        const last = updatedMessages[updatedMessages.length - 1];

        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  handler: nextHandler,
                  status: nextStatus,
                  aiPausedReason,
                  lastMessagePreview: last.text.slice(0, 82),
                  lastMessageTime: last.timestamp,
                  unreadCount: shouldAutoAI ? 0 : c.unreadCount + 1,
                  messages: updatedMessages,
                }
              : c
          ),
          automationRules: s.automationRules.map((r) =>
            r.name === aiResult.triggeredRuleName
              ? { ...r, executionCount: r.executionCount + 1, lastTriggeredAt: ts }
              : r
          ),
          automationLogs: [
            {
              id: uid('ALOG'),
              ruleId: 'RULE-SIM',
              ruleName: aiResult.triggeredRuleName,
              trigger: aiResult.intent,
              action: shouldAutoAI ? 'AI Reply Sent' : 'Queued for Staff',
              customerName: conv.customerName,
              timestamp: ts,
              result: aiResult.shouldHandover ? 'Handover Triggered' : 'Executed (Demo)',
              details: `Input: "${text.slice(0, 60)}" -> Intent: ${aiResult.intent}`,
            },
            ...s.automationLogs.slice(0, 99),
          ],
          notifications: aiResult.shouldHandover
            ? [
                {
                  id: uid('NTF'),
                  type: 'handover',
                  title: 'AI Handover Requested',
                  message: `${conv.customerName} requested staff assistance.`,
                  timestamp: ts,
                  read: false,
                  route: '/inbox',
                },
                ...s.notifications,
              ]
            : s.notifications,
        }));

        return { aiReplied: shouldAutoAI, intent: aiResult.intent };
      },

      addQuickReply: (qr) =>
        set((s) => ({ quickReplies: [{ ...qr, id: uid('QR') }, ...s.quickReplies] })),
      deleteQuickReply: (id) =>
        set((s) => ({ quickReplies: s.quickReplies.filter((q) => q.id !== id) })),

      // Brands
      addBrand: (brand) =>
        set((s) => ({ brands: [...s.brands, { ...brand, id: uid('BRD') }] })),
      updateBrand: (id, patch) =>
        set((s) => ({ brands: s.brands.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      deleteBrand: (id) =>
        set((s) => ({ brands: s.brands.filter((b) => b.id !== id) })),

      // Mobiles
      addMobile: (mobile) =>
        set((s) => ({
          mobiles: [{ ...mobile, id: uid('MOB'), enquiryCount: 0, updatedAt: nowIso() }, ...s.mobiles],
        })),
      updateMobile: (id, patch) =>
        set((s) => ({
          mobiles: s.mobiles.map((m) => (m.id === id ? { ...m, ...patch, updatedAt: nowIso() } : m)),
        })),
      duplicateMobile: (id) =>
        set((s) => {
          const src = s.mobiles.find((m) => m.id === id);
          if (!src) return s;
          return {
            mobiles: [
              { ...src, id: uid('MOB'), model: `${src.model} (Copy)`, enquiryCount: 0, updatedAt: nowIso() },
              ...s.mobiles,
            ],
          };
        }),
      deleteMobile: (id) =>
        set((s) => ({ mobiles: s.mobiles.filter((m) => m.id !== id) })),
      bulkUpdatePrices: (ids, percentChange) =>
        set((s) => {
          const factor = 1 + percentChange / 100;
          const ts = nowIso();
          return {
            mobiles: s.mobiles.map((m) => {
              if (!ids.includes(m.id)) return m;
              return {
                ...m,
                sellingPrice: Math.round((m.sellingPrice * factor) / 10) * 10,
                offerPrice: Math.round((m.offerPrice * factor) / 10) * 10,
                updatedAt: ts,
              };
            }),
          };
        }),
      importMobiles: (items) =>
        set((s) => ({ mobiles: [...items, ...s.mobiles] })),

      // Accessories
      addAccessory: (acc) =>
        set((s) => ({ accessories: [{ ...acc, id: uid('ACC') }, ...s.accessories] })),
      updateAccessory: (id, patch) =>
        set((s) => ({ accessories: s.accessories.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      deleteAccessory: (id) =>
        set((s) => ({ accessories: s.accessories.filter((a) => a.id !== id) })),

      // Customers & Enquiries
      addCustomer: (cust) =>
        set((s) => {
          const ts = nowIso();
          return {
            customers: [
              {
                ...cust,
                branchId: cust.branchId ?? (s.activeBranchId !== 'ALL' ? s.activeBranchId : 'BR-01'),
                id: uid('CUST'),
                createdAt: ts,
                lastActiveAt: ts,
              },
              ...s.customers,
            ],
          };
        }),
      updateCustomer: (id, patch) =>
        set((s) => ({
          customers: s.customers.map((c) => (c.id === id ? { ...c, ...patch, lastActiveAt: nowIso() } : c)),
        })),
      deleteCustomer: (id) =>
        set((s) => ({ customers: s.customers.filter((c) => c.id !== id) })),

      updateLeadStage: (customerId, stage) =>
        set((s) => ({
          customers: s.customers.map((c) => (c.id === customerId ? { ...c, leadStage: stage } : c)),
          salesEnquiries: s.salesEnquiries.map((e) => (e.customerId === customerId ? { ...e, stage } : e)),
        })),

      addSalesEnquiry: (enq) =>
        set((s) => ({
          salesEnquiries: [
            {
              ...enq,
              branchId: enq.branchId ?? (s.activeBranchId !== 'ALL' ? s.activeBranchId : 'BR-01'),
              id: uid('ENQ'),
              createdAt: nowIso(),
            },
            ...s.salesEnquiries,
          ],
        })),
      updateSalesEnquiryStage: (id, stage) =>
        set((s) => ({
          salesEnquiries: s.salesEnquiries.map((e) => (e.id === id ? { ...e, stage } : e)),
        })),

      // Service & Repairs
      addServiceCategory: (cat) =>
        set((s) => ({ serviceCategories: [...s.serviceCategories, { ...cat, id: uid('CAT') }] })),
      updateServiceCategory: (id, patch) =>
        set((s) => ({
          serviceCategories: s.serviceCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      addServiceRequest: (req) =>
        set((s) => {
          const ts = nowIso();
          const id = `SRV-${3040 + s.serviceRequests.length}`;
          const newReq: ServiceRequest = {
            ...req,
            branchId: req.branchId ?? (s.activeBranchId !== 'ALL' ? s.activeBranchId : 'BR-01'),
            id,
            timeline: [
              {
                stage: req.status,
                timestamp: ts.slice(0, 16).replace('T', ' '),
                note: 'Service booking created',
                actor: s.session.name || 'Staff',
              },
            ],
          };

          const waText = `Service Booking Confirmed (${id}): Your ${req.brand} ${req.model} (${req.serviceCategory}) is logged. Estimated cost: ${formatINR(req.estimatedCost)}. Status: ${req.status}.`;
          const targetConv = s.conversations.find(
            (c) => c.customerId === req.customerId || c.customerPhone === req.phone
          );

          const updatedConvs = targetConv
            ? s.conversations.map((c) =>
                c.id === targetConv.id
                  ? {
                      ...c,
                      lastMessagePreview: waText.slice(0, 82),
                      lastMessageTime: ts,
                      messages: [
                        ...c.messages,
                        {
                          id: uid('MSG'),
                          conversationId: c.id,
                          sender: 'ai' as const,
                          text: waText,
                          timestamp: ts,
                          status: 'delivered' as const,
                        },
                      ],
                    }
                  : c
              )
            : s.conversations;

          return {
            serviceRequests: [newReq, ...s.serviceRequests],
            conversations: updatedConvs,
            notifications: [
              {
                id: uid('NTF'),
                type: 'service_booking',
                title: 'New Service Ticket',
                message: `${id} logged for ${req.customerName} (${req.brand} ${req.model}).`,
                timestamp: ts,
                read: false,
                route: '/service/bookings',
              },
              ...s.notifications,
            ],
          };
        }),

      updateServiceRequest: (id, patch) =>
        set((s) => ({
          serviceRequests: s.serviceRequests.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),

      updateRepairStatus: (id, newStatus, note, finalCost, approvalStatus) =>
        set((s) => {
          const ticket = s.serviceRequests.find((r) => r.id === id);
          if (!ticket) return s;

          const ts = nowIso();
          const resolvedFinalCost = finalCost !== undefined ? finalCost : ticket.finalCost;
          const resolvedApproval = approvalStatus ?? ticket.approvalStatus;
          const costDisplay =
            resolvedFinalCost !== null
              ? `Confirmed Cost: ${formatINR(resolvedFinalCost)}`
              : `Estimated Cost: ${formatINR(ticket.estimatedCost)}`;

          const waText =
            newStatus === 'Ready for Collection'
              ? `Good news ${ticket.customerName}! Your ${ticket.brand} ${ticket.model} (${ticket.id}) is Ready for Collection. ${costDisplay}.`
              : `Repair Update (${ticket.id}): Your ${ticket.brand} ${ticket.model} is now "${newStatus}". ${costDisplay}.`;

          const targetConv = s.conversations.find(
            (c) => c.customerId === ticket.customerId || c.customerPhone === ticket.phone
          );

          const updatedConvs = targetConv
            ? s.conversations.map((c) =>
                c.id === targetConv.id
                  ? {
                      ...c,
                      lastMessagePreview: waText.slice(0, 82),
                      lastMessageTime: ts,
                      messages: [
                        ...c.messages,
                        {
                          id: uid('MSG'),
                          conversationId: c.id,
                          sender: 'ai' as const,
                          text: waText,
                          timestamp: ts,
                          status: 'delivered' as const,
                        },
                      ],
                    }
                  : c
              )
            : s.conversations;

          return {
            serviceRequests: s.serviceRequests.map((r) =>
              r.id === id
                ? {
                    ...r,
                    status: newStatus,
                    finalCost: resolvedFinalCost,
                    approvalStatus: resolvedApproval,
                    timeline: [
                      ...r.timeline,
                      {
                        stage: newStatus,
                        timestamp: ts.slice(0, 16).replace('T', ' '),
                        note: note || `Updated to ${newStatus}`,
                        actor: s.session.name || 'Staff',
                      },
                    ],
                  }
                : r
            ),
            conversations: updatedConvs,
            notifications: [
              {
                id: uid('NTF'),
                type: newStatus === 'Ready for Collection' || newStatus === 'Completed' ? 'completed_repair' : 'repair_approval',
                title: `Repair ${newStatus}`,
                message: `${ticket.id} (${ticket.brand} ${ticket.model}) updated.`,
                timestamp: ts,
                read: false,
                route: newStatus === 'Completed' ? '/service/completed' : '/service/repairs',
              },
              ...s.notifications,
            ],
          };
        }),

      // AI, Rules, KB, Templates
      updateAIConfig: (patch) =>
        set((s) => ({ aiConfig: { ...s.aiConfig, ...patch } })),

      addAutomationRule: (rule) =>
        set((s) => ({
          automationRules: [
            ...s.automationRules,
            { ...rule, id: uid('RULE'), executionCount: 0, lastTriggeredAt: 'Never' },
          ],
        })),
      updateAutomationRule: (id, patch) =>
        set((s) => ({
          automationRules: s.automationRules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),
      duplicateAutomationRule: (id) =>
        set((s) => {
          const src = s.automationRules.find((r) => r.id === id);
          if (!src) return s;
          return {
            automationRules: [
              ...s.automationRules,
              { ...src, id: uid('RULE'), name: `${src.name} (Copy)`, executionCount: 0 },
            ],
          };
        }),
      deleteAutomationRule: (id) =>
        set((s) => ({
          automationRules: s.automationRules.filter((r) => r.id !== id),
        })),

      addKnowledgeEntry: (entry) =>
        set((s) => ({
          knowledgeBase: [{ ...entry, id: uid('KB'), updatedAt: nowIso() }, ...s.knowledgeBase],
        })),
      updateKnowledgeEntry: (id, patch) =>
        set((s) => ({
          knowledgeBase: s.knowledgeBase.map((k) =>
            k.id === id ? { ...k, ...patch, updatedAt: nowIso() } : k
          ),
        })),
      deleteKnowledgeEntry: (id) =>
        set((s) => ({ knowledgeBase: s.knowledgeBase.filter((k) => k.id !== id) })),

      addTemplate: (tpl) =>
        set((s) => ({
          templates: [{ ...tpl, id: uid('TPL'), usageCount: 0 }, ...s.templates],
        })),
      updateTemplate: (id, patch) =>
        set((s) => ({
          templates: s.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      resetDemoData: () => {
        const fresh = getInitialData();
        set((s) => ({
          ...fresh,
          theme: s.theme,
          session: s.session,
        }));
      },
    }),
    {
      name: 'leo-mobile-shop-v2',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<AppState>) ?? {};
        return {
          ...currentState,
          ...persisted,
          attendanceRecords: persisted.attendanceRecords ?? currentState.attendanceRecords,
        };
      },
    }
  )
);
