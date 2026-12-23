export type ThemeMode = 'light' | 'dark';

export type LanguageOption = 'Tamil' | 'Tanglish' | 'English';

export type LeadStage =
  | 'New Enquiry'
  | 'Contacted'
  | 'Interested'
  | 'Product Suggested'
  | 'Awaiting Confirmation'
  | 'Follow-up Required'
  | 'Converted'
  | 'Closed';

export type AvailabilityStatus =
  | 'In Stock'
  | 'Limited Stock'
  | 'Out of Stock'
  | 'Pre-Order';

export type RepairStage =
  | 'Service Requested'
  | 'Device Received'
  | 'Under Inspection'
  | 'Estimate Prepared'
  | 'Awaiting Customer Approval'
  | 'Repair in Progress'
  | 'Quality Testing'
  | 'Ready for Collection'
  | 'Completed';

export interface Brand {
  id: string;
  name: string;
  country: string;
  segment: 'Flagship' | 'Mid-Range & Flagship' | 'Value & Mid-Range' | 'Budget & Mid-Range';
  warrantyCenter: string;
  active: boolean;
  accentColor: string;
}

export interface MobileVariant {
  id: string;
  ram: string;
  storage: string;
  color: string;
  sellingPrice: number;
  offerPrice: number;
  stockQty: number;
}

export interface MobileProduct {
  id: string;
  brand: string;
  model: string;
  category: 'Flagship 5G' | 'Mid-Range 5G' | 'Camera Phone' | 'Gaming 5G' | 'Budget 5G' | 'Value 4G';
  image: string;
  description: string;
  colors: string[];
  ramVariants: string[];
  storageVariants: string[];
  variants: MobileVariant[];
  processor: string;
  displaySize: string;
  displayTech: string;
  refreshRate: string;
  rearCamera: string;
  frontCamera: string;
  battery: string;
  chargingSpeed: string;
  os: string;
  connectivity: string;
  supports4G: boolean;
  supports5G: boolean;
  simConfig: string;
  warranty: string;
  sellingPrice: number;
  offerPrice: number;
  availability: AvailabilityStatus;
  highlights: string[];
  enquiryCount: number;
  updatedAt: string;
}

export type AccessoryCategory =
  | 'Chargers'
  | 'Charging Cables'
  | 'Earphones'
  | 'Headphones'
  | 'Bluetooth Accessories'
  | 'Power Banks'
  | 'Mobile Cases'
  | 'Tempered Glass'
  | 'Smartwatches'
  | 'Other Mobile Accessories';

export interface AccessoryProduct {
  id: string;
  name: string;
  category: AccessoryCategory;
  brand: string;
  image: string;
  compatibleModels: string[];
  description: string;
  sellingPrice: number;
  offerPrice: number;
  availability: AvailabilityStatus;
  warranty: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
  phone: string;
  managerName: string;
  openingHours: string;
  status: 'Active' | 'Inactive';
  accentColor: string;
  createdAt: string;
}

export type StaffRole =
  | 'Branch Manager'
  | 'Sales Executive'
  | 'Service Technician'
  | 'WhatsApp Coordinator';

export interface StaffMember {
  id: string;
  branchId: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: StaffRole;
  status: 'Active' | 'Inactive';
  avatarColor: string;
  createdAt: string;
}

export type AttendanceStatus = 'Present' | 'Late' | 'Half Day' | 'Absent' | 'On Leave';

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  role: StaffRole;
  branchId: string;
  date: string; // YYYY-MM-DD
  punchInTime?: string; // HH:mm
  punchOutTime?: string; // HH:mm
  totalHours?: string;
  status: AttendanceStatus;
  note?: string;
  updatedAt: string;
}

export interface FollowUpItem {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  branchId: string;
  assignedStaffId: string;
  type: 'WhatsApp' | 'Call' | 'Store Visit' | 'Repair Update';
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  dueTime: string;
  modelInterest: string;
  estimatedBudget: number;
  note: string;
  status: 'Pending' | 'Completed' | 'Missed';
  outcome?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  branchId?: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  preferredLanguage: LanguageOption;
  interestedBrands: string[];
  interestedModels: string[];
  estimatedBudget: number;
  classification: 'VIP' | 'Repeat' | 'New' | 'Online Lead' | 'Service Client';
  leadStage: LeadStage;
  tags: string[];
  previousEnquiries: string[];
  serviceHistoryIds: string[];
  notes: string;
  followUpDate: string;
  followUpNote: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface MessageAttachment {
  type: 'image' | 'product' | 'comparison' | 'quotation' | 'repair';
  title: string;
  subtitle?: string;
  imageUrl?: string;
  productId?: string;
  comparisonIds?: string[];
  serviceId?: string;
  meta?: Array<{ label: string; value: string }>;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  sender: 'customer' | 'ai' | 'admin' | 'system';
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  language?: LanguageOption;
  attachment?: MessageAttachment;
}

export type ConversationFilter =
  | 'All'
  | 'Unread'
  | 'AI Handling'
  | 'Human Handling'
  | 'Sales Enquiries'
  | 'Service Enquiries'
  | 'Pending Reply'
  | 'Follow-up Required'
  | 'Resolved';

export interface Conversation {
  id: string;
  branchId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  avatarColor: string;
  lastMessagePreview: string;
  lastMessageTime: string;
  unreadCount: number;
  handler: 'ai' | 'human';
  tags: string[];
  category: 'Sales Enquiry' | 'Service Enquiry' | 'General' | 'Follow-up';
  status: 'Active' | 'Pending Reply' | 'Follow-up Required' | 'Resolved';
  aiPausedReason?: string;
  messages: ConversationMessage[];
}

export interface QuickReply {
  id: string;
  title: string;
  shortcut: string;
  category: string;
  language: LanguageOption;
  content: string;
}

export interface SalesEnquiry {
  id: string;
  branchId?: string;
  customerId: string;
  customerName: string;
  phone: string;
  interestedBrand: string;
  interestedModel: string;
  budget: number;
  source: 'WhatsApp AI' | 'WhatsApp Direct' | 'Walk-in Follow-up';
  stage: LeadStage;
  assignedTo: string;
  createdAt: string;
  followUpDate: string;
  notes: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  estimatedMinCost: number;
  estimatedMaxCost: number;
  estimatedDuration: string;
  warrantyDays: number;
  active: boolean;
}

export interface RepairTimelineEvent {
  stage: string;
  timestamp: string;
  note: string;
  actor: string;
}

export interface ServiceRequest {
  id: string;
  branchId?: string;
  customerId: string;
  customerName: string;
  phone: string;
  brand: string;
  model: string;
  reportedProblem: string;
  serviceCategory: string;
  deviceCondition: string;
  inspectionNotes: string;
  estimatedCost: number;
  finalCost: number | null;
  approvalStatus: 'Pending' | 'Approved' | 'Declined' | 'Not Required';
  receivedDate: string;
  estimatedCompletionDate: string;
  assignedTechnician: string;
  status: RepairStage;
  internalNotes: string;
  timeline: RepairTimelineEvent[];
}

export type TemplateCategory =
  | 'Welcome messages'
  | 'Product information'
  | 'Mobile recommendations'
  | 'Price enquiries'
  | 'Promotional offers'
  | 'Follow-up messages'
  | 'Service booking confirmations'
  | 'Repair estimates'
  | 'Repair status notifications'
  | 'Ready-for-collection messages'
  | 'Customer feedback requests';

export interface MessageTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  language: LanguageOption;
  content: string;
  variables: string[];
  demoApprovalStatus: 'Demo Approved' | 'Demo Pending Review' | 'Demo Draft';
  usageCount: number;
}

export type KnowledgeCategory =
  | 'Mobile Specifications'
  | 'Product Pricing'
  | 'Product Availability'
  | 'Accessories Information'
  | 'Repair & Service Pricing'
  | 'Shop Address & Hours'
  | 'Warranty & Returns'
  | 'FAQs'
  | 'Custom AI Instructions';

export interface KnowledgeEntry {
  id: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  tags: string[];
  active: boolean;
  updatedAt: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  triggerKeywords: string[];
  condition: string;
  action: string;
  actionDescription: string;
  enabled: boolean;
  priority: number;
  executionCount: number;
  lastTriggeredAt: string;
}

export interface AutomationLog {
  id: string;
  ruleId: string;
  ruleName: string;
  trigger: string;
  action: string;
  customerName: string;
  timestamp: string;
  result: 'Executed (Demo)' | 'Handover Triggered' | 'Condition Skipped';
  details: string;
}

export interface AIConfig {
  enabled: boolean;
  mode: 'auto' | 'suggestion' | 'manual' | 'human_takeover';
  businessHoursAutomation: boolean;
  afterHoursAutomation: boolean;
  languages: {
    tamil: boolean;
    english: boolean;
    tanglish: boolean;
  };
  businessIntro: string;
  greetingMessage: string;
  tone: 'Professional' | 'Friendly' | 'Consultative' | 'Concise';
  preferredLanguage: LanguageOption;
  responseLength: 'Short' | 'Balanced' | 'Detailed';
  fallbackMessage: string;
  handoverConditions: string[];
  productRecommendationRules: string;
  serviceEnquiryRules: string;
  faqs: Array<{ id: string; question: string; answer: string }>;
}

export interface IntegrationConfig {
  whatsapp: {
    businessName: string;
    wabaId: string;
    phoneNumberId: string;
    phoneNumber: string;
    accessTokenMasked: string;
    webhookUrl: string;
    webhookVerified: boolean;
    apiStatus: 'Simulated Connected' | 'Simulated Latency Warning';
    templateStatus: string;
    lastSyncAt: string;
  };
  ai: {
    provider: string;
    model: string;
    apiKeyMasked: string;
    monthlyLimit: number;
    simulatedUsed: number;
    responseLimitPerConv: number;
    kbSyncStatus: 'Synchronized' | 'Pending Sync';
    kbLastSyncedAt: string;
  };
}

export interface BusinessSettings {
  shopName: string;
  subtitle: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  currency: string;
  gstNote: string;
  adminName: string;
  adminRole: string;
  adminEmail: string;
}

export interface AppNotification {
  id: string;
  type:
    | 'new_message'
    | 'handover'
    | 'pending_reply'
    | 'followup'
    | 'service_booking'
    | 'repair_approval'
    | 'completed_repair'
    | 'stock_change'
    | 'integration_error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  route: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  module: string;
  details: string;
  timestamp: string;
  level: 'info' | 'success' | 'warning';
}

export interface DemoSession {
  isAuthenticated: boolean;
  userType: 'owner' | 'staff';
  staffId?: string;
  branchId?: string;
  branchName?: string;
  email: string;
  name: string;
  role: string;
  loginTime: string;
}
