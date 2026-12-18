import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ActivityLog,
  AccessoryProduct,
  AIConfig,
  AppNotification,
  AutomationLog,
  AutomationRule,
  Brand,
  BusinessSettings,
  Conversation,
  ConversationMessage,
  Customer,
  DemoSession,
  IntegrationConfig,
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
  INITIAL_ACTIVITY_LOGS,
  INITIAL_AI_CONFIG,
  INITIAL_AUTOMATION_LOGS,
  INITIAL_AUTOMATION_RULES,
  INITIAL_BUSINESS_SETTINGS,
  INITIAL_CONVERSATIONS,
  INITIAL_INTEGRATION_CONFIG,
  INITIAL_KNOWLEDGE_BASE,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUICK_REPLIES,
  INITIAL_TEMPLATES,
} from '../data/communicationDemo';
import { generateAIReply } from '../utils/aiEngine';
import { formatINR } from '../utils/formatters';

interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  session: DemoSession;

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
  integrationConfig: IntegrationConfig;
  businessSettings: BusinessSettings;
  notifications: AppNotification[];
  activityLogs: ActivityLog[];

  // UI/Auth Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  loginDemo: (email: string, password: string) => { ok: boolean; error?: string };
  logoutDemo: () => void;

  // Notifications & Logs
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  addActivityLog: (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => void;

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

  // Service & Repairs (interconnected with WhatsApp Inbox!)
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

  // AI, Rules, KB, Templates, Settings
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

  updateIntegrationConfig: (patch: Partial<IntegrationConfig>) => void;
  syncIntegrationsSim: () => void;
  updateBusinessSettings: (patch: Partial<BusinessSettings>) => void;

  resetDemoData: () => void;
}

const nowIso = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;

function getInitialData() {
  return {
    theme: 'light' as ThemeMode,
    sidebarCollapsed: false,
    session: {
      isAuthenticated: false,
      email: '',
      name: 'Vetrivelan (Owner)',
      role: 'Store Owner & Administrator',
      loginTime: '',
    },
    brands: INITIAL_BRANDS,
    mobiles: INITIAL_MOBILES,
    accessories: INITIAL_ACCESSORIES,
    customers: INITIAL_CUSTOMERS,
    conversations: INITIAL_CONVERSATIONS,
    quickReplies: INITIAL_QUICK_REPLIES,
    salesEnquiries: INITIAL_SALES_ENQUIRIES,
    serviceCategories: INITIAL_SERVICE_CATEGORIES,
    serviceRequests: INITIAL_SERVICE_REQUESTS,
    templates: INITIAL_TEMPLATES,
    knowledgeBase: INITIAL_KNOWLEDGE_BASE,
    automationRules: INITIAL_AUTOMATION_RULES,
    automationLogs: INITIAL_AUTOMATION_LOGS,
    aiConfig: INITIAL_AI_CONFIG,
    integrationConfig: INITIAL_INTEGRATION_CONFIG,
    businessSettings: INITIAL_BUSINESS_SETTINGS,
    notifications: INITIAL_NOTIFICATIONS,
    activityLogs: INITIAL_ACTIVITY_LOGS,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...getInitialData(),

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      loginDemo: (email, password) => {
        if (email.trim().toLowerCase() === 'admin@legendaryone.in' && password === 'Demo@123') {
          const ts = nowIso();
          set((s) => ({
            session: {
              isAuthenticated: true,
              email: 'admin@legendaryone.in',
              name: s.businessSettings.adminName,
              role: s.businessSettings.adminRole,
              loginTime: ts,
            },
            activityLogs: [
              {
                id: uid('ACT'),
                actor: 'admin@legendaryone.in',
                action: 'Demo Session Sign-In',
                module: 'System',
                details: 'Administrator signed in via demo login screen.',
                timestamp: ts,
                level: 'info',
              },
              ...s.activityLogs,
            ],
          }));
          return { ok: true };
        }
        return { ok: false, error: 'Invalid demo credentials. Use admin@legendaryone.in / Demo@123' };
      },

      logoutDemo: () =>
        set((s) => ({
          session: { ...s.session, isAuthenticated: false },
        })),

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

      addActivityLog: (entry) =>
        set((s) => ({
          activityLogs: [
            { ...entry, id: uid('ACT'), timestamp: nowIso() },
            ...s.activityLogs.slice(0, 149),
          ],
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
                  aiPausedReason: handler === 'human' ? reason ?? 'Manual staff takeover' : undefined,
                  messages: [
                    ...c.messages,
                    {
                      id: uid('MSG'),
                      conversationId: convId,
                      sender: 'system',
                      text:
                        handler === 'human'
                          ? `Switched to Human Staff handling (${reason ?? 'Admin takeover'})`
                          : 'AI Automation resumed for this conversation',
                      timestamp: nowIso(),
                      status: 'read',
                    },
                  ],
                }
              : c
          ),
          activityLogs: [
            {
              id: uid('ACT'),
              actor: s.session.email || 'Admin',
              action: `Conversation set to ${handler.toUpperCase()}`,
              module: 'WhatsApp Inbox',
              details: `Updated handler for ${convId} to ${handler}.`,
              timestamp: nowIso(),
              level: 'info',
            },
            ...s.activityLogs,
          ],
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
            aiPausedReason = 'Customer requested human assistance';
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
              action: shouldAutoAI ? 'Simulated AI Reply Sent' : 'Queued for Human Reply',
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
                  message: `${conv.customerName} requested live staff assistance in ${conv.id}.`,
                  timestamp: ts,
                  read: false,
                  route: '/inbox',
                },
                ...s.notifications,
              ]
            : s.notifications,
          integrationConfig: shouldAutoAI
            ? {
                ...s.integrationConfig,
                ai: { ...s.integrationConfig.ai, simulatedUsed: s.integrationConfig.ai.simulatedUsed + 1 },
              }
            : s.integrationConfig,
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
        set((s) => {
          const ts = nowIso();
          const created: MobileProduct = {
            ...mobile,
            id: uid('MOB'),
            enquiryCount: 0,
            updatedAt: ts,
          };
          return {
            mobiles: [created, ...s.mobiles],
            activityLogs: [
              {
                id: uid('ACT'),
                actor: s.session.email || 'Admin',
                action: 'Added Mobile Product',
                module: 'Mobile Catalogue',
                details: `Added ${created.brand} ${created.model} (${formatINR(created.offerPrice)}).`,
                timestamp: ts,
                level: 'success',
              },
              ...s.activityLogs,
            ],
          };
        }),

      updateMobile: (id, patch) =>
        set((s) => {
          const ts = nowIso();
          const prev = s.mobiles.find((m) => m.id === id);
          const stockChanged = prev && patch.availability && prev.availability !== patch.availability;
          return {
            mobiles: s.mobiles.map((m) => (m.id === id ? { ...m, ...patch, updatedAt: ts } : m)),
            notifications: stockChanged
              ? [
                  {
                    id: uid('NTF'),
                    type: 'stock_change',
                    title: 'Product Availability Updated',
                    message: `${prev.brand} ${prev.model} is now marked ${patch.availability}.`,
                    timestamp: ts,
                    read: false,
                    route: '/products/catalogue',
                  },
                  ...s.notifications,
                ]
              : s.notifications,
            activityLogs: [
              {
                id: uid('ACT'),
                actor: s.session.email || 'Admin',
                action: 'Updated Mobile Product',
                module: 'Mobile Catalogue',
                details: `Updated ${prev?.brand ?? ''} ${prev?.model ?? id}; AI catalogue synced.`,
                timestamp: ts,
                level: 'info',
              },
              ...s.activityLogs,
            ],
          };
        }),

      duplicateMobile: (id) =>
        set((s) => {
          const src = s.mobiles.find((m) => m.id === id);
          if (!src) return s;
          const copy: MobileProduct = {
            ...src,
            id: uid('MOB'),
            model: `${src.model} (Copy)`,
            enquiryCount: 0,
            updatedAt: nowIso(),
          };
          return { mobiles: [copy, ...s.mobiles] };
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
              const sellingPrice = Math.round((m.sellingPrice * factor) / 10) * 10;
              const offerPrice = Math.round((m.offerPrice * factor) / 10) * 10;
              return { ...m, sellingPrice, offerPrice, updatedAt: ts };
            }),
            activityLogs: [
              {
                id: uid('ACT'),
                actor: s.session.email || 'Admin',
                action: 'Bulk Price Update',
                module: 'Pricing & Offers',
                details: `Adjusted prices by ${percentChange > 0 ? '+' : ''}${percentChange}% for ${ids.length} mobile models.`,
                timestamp: ts,
                level: 'info',
              },
              ...s.activityLogs,
            ],
          };
        }),

      importMobiles: (items) =>
        set((s) => ({
          mobiles: [...items, ...s.mobiles],
        })),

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
            customers: [{ ...cust, id: uid('CUST'), createdAt: ts, lastActiveAt: ts }, ...s.customers],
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
          salesEnquiries: [{ ...enq, id: uid('ENQ'), createdAt: nowIso() }, ...s.salesEnquiries],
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
            id,
            timeline: [
              {
                stage: req.status,
                timestamp: ts.slice(0, 16).replace('T', ' '),
                note: 'Service booking created in LEO Repair Desk',
                actor: s.session.email || 'Admin',
              },
            ],
          };

          const waText = `🔧 Service Booking Confirmed (${id}): Your ${req.brand} ${req.model} (${req.serviceCategory}) has been logged at LEO Mobile Shop. Estimated cost: ${formatINR(req.estimatedCost)} (Demo Estimate). Current status: ${req.status}.`;
          const targetConv = s.conversations.find((c) => c.customerId === req.customerId || c.customerPhone === req.phone);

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
                          attachment: {
                            type: 'repair' as const,
                            title: `Service Booking ${id}`,
                            subtitle: `${req.brand} ${req.model} • ${req.serviceCategory}`,
                            serviceId: id,
                            meta: [
                              { label: 'Status', value: req.status },
                              { label: 'Est. Cost', value: formatINR(req.estimatedCost) },
                            ],
                          },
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
                title: 'New Service Request Created',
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
              ? `✅ Good news ${ticket.customerName}! Your ${ticket.brand} ${ticket.model} (${ticket.id}) is Ready for Collection at LEO Mobile Shop. ${costDisplay}.`
              : newStatus === 'Awaiting Customer Approval'
                ? `🔧 Inspection Update (${ticket.id}): Your ${ticket.brand} ${ticket.model} needs ${ticket.serviceCategory}. ${costDisplay}. Reply YES to approve repair.`
                : `🔔 Repair Update (${ticket.id}): Your ${ticket.brand} ${ticket.model} is now "${newStatus}". ${note ? `Note: ${note}. ` : ''}${costDisplay}.`;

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
                          attachment: {
                            type: newStatus === 'Ready for Collection' || newStatus === 'Estimate Prepared' ? ('quotation' as const) : ('repair' as const),
                            title: `Repair Update • ${ticket.id}`,
                            subtitle: `${ticket.brand} ${ticket.model} — ${newStatus}`,
                            serviceId: ticket.id,
                            meta: [
                              { label: 'Stage', value: newStatus },
                              { label: 'Amount', value: formatINR(resolvedFinalCost ?? ticket.estimatedCost) },
                            ],
                          },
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
                        note: note || `Status updated to ${newStatus} & WhatsApp notification sent`,
                        actor: s.session.email || 'Admin',
                      },
                    ],
                  }
                : r
            ),
            conversations: updatedConvs,
            automationLogs: [
              {
                id: uid('ALOG'),
                ruleId: 'RULE-07',
                ruleName: 'Live Repair Status Notifier',
                trigger: 'Repair status updated',
                action: 'Generate status update message',
                customerName: ticket.customerName,
                timestamp: ts,
                result: 'Executed (Demo)',
                details: `${ticket.id} moved to "${newStatus}"; simulated WhatsApp update posted.`,
              },
              ...s.automationLogs.slice(0, 99),
            ],
            notifications: [
              {
                id: uid('NTF'),
                type: newStatus === 'Ready for Collection' || newStatus === 'Completed' ? 'completed_repair' : 'repair_approval',
                title: `Repair ${newStatus}`,
                message: `${ticket.id} (${ticket.brand} ${ticket.model}) updated & customer notified on WhatsApp.`,
                timestamp: ts,
                read: false,
                route: newStatus === 'Completed' ? '/service/completed' : '/service/repairs',
              },
              ...s.notifications,
            ],
          };
        }),

      // AI & Automation Config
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

      // KB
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

      // Templates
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

      // Settings
      updateIntegrationConfig: (patch) =>
        set((s) => ({ integrationConfig: { ...s.integrationConfig, ...patch } })),
      syncIntegrationsSim: () =>
        set((s) => {
          const ts = nowIso();
          return {
            integrationConfig: {
              whatsapp: { ...s.integrationConfig.whatsapp, lastSyncAt: ts, apiStatus: 'Simulated Connected' },
              ai: { ...s.integrationConfig.ai, kbSyncStatus: 'Synchronized', kbLastSyncedAt: ts },
            },
            activityLogs: [
              {
                id: uid('ACT'),
                actor: s.session.email || 'Admin',
                action: 'Simulated API & KB Sync',
                module: 'Integration Settings',
                details: `Synced ${s.mobiles.length} products and ${s.knowledgeBase.length} KB entries in simulation mode.`,
                timestamp: ts,
                level: 'success',
              },
              ...s.activityLogs,
            ],
          };
        }),
      updateBusinessSettings: (patch) =>
        set((s) => ({ businessSettings: { ...s.businessSettings, ...patch } })),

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
      name: 'leo-mobile-shop-v1',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        session: state.session,
        brands: state.brands,
        mobiles: state.mobiles,
        accessories: state.accessories,
        customers: state.customers,
        conversations: state.conversations,
        quickReplies: state.quickReplies,
        salesEnquiries: state.salesEnquiries,
        serviceCategories: state.serviceCategories,
        serviceRequests: state.serviceRequests,
        templates: state.templates,
        knowledgeBase: state.knowledgeBase,
        automationRules: state.automationRules,
        automationLogs: state.automationLogs,
        aiConfig: state.aiConfig,
        integrationConfig: state.integrationConfig,
        businessSettings: state.businessSettings,
        notifications: state.notifications,
        activityLogs: state.activityLogs,
      }),
    }
  )
);
