import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Boxes,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Cpu,
  FileSpreadsheet,
  FileText,
  Headphones,
  Layers,
  LayoutDashboard,
  MessageSquare,
  MessagesSquare,
  Package,
  Radio,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badgeKey?: 'unread' | 'repairs' | 'followups';
}

export interface NavCategory {
  category: string;
  accent: string;
  items: NavItem[];
}

export const SIDEBAR_NAVIGATION: NavCategory[] = [
  {
    category: 'Overview',
    accent: 'text-blue-600 dark:text-blue-400',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Business Analytics', path: '/analytics', icon: TrendingUp },
    ],
  },
  {
    category: 'Communication',
    accent: 'text-emerald-600 dark:text-emerald-400',
    items: [
      { label: 'WhatsApp Inbox', path: '/inbox', icon: MessageSquare, badgeKey: 'unread' },
      { label: 'Live Conversations', path: '/live-conversations', icon: Radio },
      { label: 'Quick Replies', path: '/quick-replies', icon: Zap },
    ],
  },
  {
    category: 'AI Automation',
    accent: 'text-violet-600 dark:text-violet-400',
    items: [
      { label: 'AI Assistant', path: '/ai-assistant', icon: Bot },
      { label: 'Automation Rules', path: '/automation-rules', icon: Workflow },
      { label: 'AI Knowledge Base', path: '/knowledge-base', icon: BookOpen },
      { label: 'Message Templates', path: '/message-templates', icon: FileText },
    ],
  },
  {
    category: 'Mobile Products',
    accent: 'text-sky-600 dark:text-sky-400',
    items: [
      { label: 'Brands', path: '/products/brands', icon: ShieldCheck },
      { label: 'Mobile Catalogue', path: '/products/catalogue', icon: Smartphone },
      { label: 'Model Variants', path: '/products/variants', icon: Layers },
      { label: 'Specifications', path: '/products/specifications', icon: Cpu },
      { label: 'Pricing & Offers', path: '/products/pricing', icon: Tag },
    ],
  },
  {
    category: 'Accessories',
    accent: 'text-teal-600 dark:text-teal-400',
    items: [
      { label: 'Categories', path: '/accessories/categories', icon: Boxes },
      { label: 'Products', path: '/accessories/products', icon: Headphones },
      { label: 'Pricing & Availability', path: '/accessories/pricing', icon: Package },
    ],
  },
  {
    category: 'Customers',
    accent: 'text-indigo-600 dark:text-indigo-400',
    items: [
      { label: 'Customer Database', path: '/customers', icon: Users },
      { label: 'Sales Enquiries', path: '/customers/enquiries', icon: ClipboardList },
      { label: 'Follow-ups', path: '/customers/follow-ups', icon: CalendarClock, badgeKey: 'followups' },
    ],
  },
  {
    category: 'Service & Repairs',
    accent: 'text-amber-600 dark:text-amber-400',
    items: [
      { label: 'Service Categories', path: '/service/categories', icon: Settings },
      { label: 'Service Bookings', path: '/service/bookings', icon: MessagesSquare },
      { label: 'Repair Management', path: '/service/repairs', icon: Wrench, badgeKey: 'repairs' },
      { label: 'Completed Repairs', path: '/service/completed', icon: CheckCircle2 },
    ],
  },
  {
    category: 'Reports',
    accent: 'text-rose-600 dark:text-rose-400',
    items: [
      { label: 'Enquiry Reports', path: '/reports/enquiries', icon: BarChart3 },
      { label: 'AI Reports', path: '/reports/ai', icon: Sparkles },
      { label: 'Service Reports', path: '/reports/service', icon: FileSpreadsheet },
    ],
  },
  {
    category: 'Branches & Team',
    accent: 'text-cyan-600 dark:text-cyan-400',
    items: [
      { label: 'Branches', path: '/system/branches', icon: Building2 },
      { label: 'Staff & Logins', path: '/system/staff', icon: UserCog },
      { label: 'Attendance', path: '/system/attendance', icon: CalendarCheck },
      { label: 'Notifications', path: '/notifications', icon: Bell },
      { label: 'My Profile', path: '/system/profile', icon: UserCheck },
    ],
  },
];

export const EXTRA_ROUTE_TITLES: Record<string, { category: string; label: string }> = {
  '/compare': { category: 'Mobile Products', label: 'Comparison Engine' },
};

export function getBreadcrumbForPath(pathname: string): { category: string; label: string } {
  for (const group of SIDEBAR_NAVIGATION) {
    const match = group.items.find((i) => i.path === pathname);
    if (match) return { category: group.category, label: match.label };
  }
  return EXTRA_ROUTE_TITLES[pathname] ?? { category: 'Overview', label: 'Dashboard' };
}
