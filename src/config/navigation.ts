import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Boxes,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Headphones,
  Layers,
  LayoutDashboard,
  MessageSquare,
  MessagesSquare,
  Package,
  Plug,
  Radio,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  TrendingUp,
  UserCheck,
  Users,
  Workflow,
  Wrench,
  Zap,
  CalendarClock,
  ClipboardList,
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
  items: NavItem[];
}

export const SIDEBAR_NAVIGATION: NavCategory[] = [
  {
    category: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Business Analytics', path: '/analytics', icon: TrendingUp },
    ],
  },
  {
    category: 'Communication',
    items: [
      { label: 'WhatsApp Inbox', path: '/inbox', icon: MessageSquare, badgeKey: 'unread' },
      { label: 'Live Conversations', path: '/live-conversations', icon: Radio },
      { label: 'Quick Replies', path: '/quick-replies', icon: Zap },
    ],
  },
  {
    category: 'AI Automation',
    items: [
      { label: 'AI Assistant', path: '/ai-assistant', icon: Bot },
      { label: 'Automation Rules', path: '/automation-rules', icon: Workflow },
      { label: 'AI Knowledge Base', path: '/knowledge-base', icon: BookOpen },
      { label: 'Message Templates', path: '/message-templates', icon: FileText },
    ],
  },
  {
    category: 'Mobile Products',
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
    items: [
      { label: 'Categories', path: '/accessories/categories', icon: Boxes },
      { label: 'Products', path: '/accessories/products', icon: Headphones },
      { label: 'Pricing & Availability', path: '/accessories/pricing', icon: Package },
    ],
  },
  {
    category: 'Customers',
    items: [
      { label: 'Customer Database', path: '/customers', icon: Users },
      { label: 'Sales Enquiries', path: '/customers/enquiries', icon: ClipboardList },
      { label: 'Follow-ups', path: '/customers/follow-ups', icon: CalendarClock, badgeKey: 'followups' },
    ],
  },
  {
    category: 'Service & Repairs',
    items: [
      { label: 'Service Categories', path: '/service/categories', icon: Settings },
      { label: 'Service Bookings', path: '/service/bookings', icon: MessagesSquare },
      { label: 'Repair Management', path: '/service/repairs', icon: Wrench, badgeKey: 'repairs' },
      { label: 'Completed Repairs', path: '/service/completed', icon: CheckCircle2 },
    ],
  },
  {
    category: 'Reports',
    items: [
      { label: 'Enquiry Reports', path: '/reports/enquiries', icon: BarChart3 },
      { label: 'AI Reports', path: '/reports/ai', icon: Sparkles },
      { label: 'Service Reports', path: '/reports/service', icon: FileSpreadsheet },
    ],
  },
  {
    category: 'System',
    items: [
      { label: 'Integration Settings', path: '/system/integrations', icon: Plug },
      { label: 'Business Settings', path: '/system/business', icon: Building2 },
      { label: 'Activity Logs', path: '/system/logs', icon: Activity },
      { label: 'Admin Profile', path: '/system/profile', icon: UserCheck },
    ],
  },
];

export const EXTRA_ROUTE_TITLES: Record<string, { category: string; label: string }> = {
  '/compare': { category: 'Mobile Products', label: 'Comparison & Recommendation Engine' },
  '/notifications': { category: 'System', label: 'Notification Center' },
};

export function getBreadcrumbForPath(pathname: string): { category: string; label: string } {
  for (const group of SIDEBAR_NAVIGATION) {
    const match = group.items.find((i) => i.path === pathname);
    if (match) return { category: group.category, label: match.label };
  }
  return EXTRA_ROUTE_TITLES[pathname] ?? { category: 'Overview', label: 'Dashboard' };
}

export { Search, Bell, Database, GitCompare };
