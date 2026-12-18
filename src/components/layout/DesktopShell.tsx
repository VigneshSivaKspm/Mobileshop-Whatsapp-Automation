import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  ChevronDown,
  ChevronRight,
  GitCompare,
  Info,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Shield,
  Smartphone,
  Sun,
  User,
  Users,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { getBreadcrumbForPath, SIDEBAR_NAVIGATION } from '../../config/navigation';
import { LegendaryOneLogo, LeoAppIcon } from '../common/BrandLogo';
import { Badge, ConfirmDialog, Modal } from '../common/UIPrimitives';
import { formatDateTime, formatINR } from '../../utils/formatters';

export const DesktopShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    theme,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    session,
    logoutDemo,
    conversations,
    serviceRequests,
    customers,
    mobiles,
    accessories,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    aiConfig,
    integrationConfig,
    businessSettings,
    resetDemoData,
  } = useAppStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [collapsedCats, setCollapsedCats] = useState<Record<string, boolean>>({});
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Sync theme class on html root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Global keyboard shortcuts (Ctrl+K search, Ctrl+B toggle sidebar, Escape close popovers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleSidebar]);

  const unreadNotifs = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const unreadChats = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount > 0 ? 1 : 0), 0),
    [conversations]
  );
  const activeRepairs = useMemo(
    () => serviceRequests.filter((r) => r.status !== 'Completed').length,
    [serviceRequests]
  );
  const followUpCount = useMemo(
    () => customers.filter((c) => c.leadStage === 'Follow-up Required').length,
    [customers]
  );

  const breadcrumb = getBreadcrumbForPath(location.pathname);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], mobiles: [], customers: [], repairs: [], conversations: [], accessories: [] };

    const pages = SIDEBAR_NAVIGATION.flatMap((g) =>
      g.items
        .filter((i) => i.label.toLowerCase().includes(q) || g.category.toLowerCase().includes(q))
        .map((i) => ({ ...i, category: g.category }))
    ).slice(0, 5);

    const matchedMobiles = mobiles
      .filter((m) => `${m.brand} ${m.model} ${m.processor}`.toLowerCase().includes(q))
      .slice(0, 5);

    const matchedCustomers = customers
      .filter((c) => `${c.name} ${c.phone} ${c.location}`.toLowerCase().includes(q))
      .slice(0, 5);

    const matchedRepairs = serviceRequests
      .filter((r) => `${r.id} ${r.customerName} ${r.model} ${r.reportedProblem}`.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedConvs = conversations
      .filter((c) => `${c.customerName} ${c.lastMessagePreview}`.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedAcc = accessories
      .filter((a) => `${a.name} ${a.category} ${a.brand}`.toLowerCase().includes(q))
      .slice(0, 3);

    return {
      pages,
      mobiles: matchedMobiles,
      customers: matchedCustomers,
      repairs: matchedRepairs,
      conversations: matchedConvs,
      accessories: matchedAcc,
    };
  }, [searchQuery, mobiles, customers, serviceRequests, conversations, accessories]);

  const toggleCat = (cat: string) => {
    setCollapsedCats((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const getBadgeValue = (key?: 'unread' | 'repairs' | 'followups') => {
    if (key === 'unread' && unreadChats > 0) return unreadChats;
    if (key === 'repairs' && activeRepairs > 0) return activeRepairs;
    if (key === 'followups' && followUpCount > 0) return followUpCount;
    return null;
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#f3f5f8] dark:bg-[#0b111e] text-slate-900 dark:text-slate-100 select-none">
      {/* Compact Windows 11 Desktop Title Bar */}
      <header className="h-10 shrink-0 flex items-center justify-between px-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Toggle Navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
            title="Toggle Sidebar (Ctrl+B)"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-2 pr-2 border-r border-slate-200 dark:border-slate-800">
            <LeoAppIcon size="sm" />
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold tracking-tight text-slate-900 dark:text-white">
                  {businessSettings.shopName}
                </span>
                <span className="hidden sm:inline-flex text-[10px] px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 font-medium">
                  DEMO MODE
                </span>
              </div>
            </div>
          </div>

          {/* Breadcrumb */}
          <nav className="hidden md:flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            <span>{breadcrumb.category}</span>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{breadcrumb.label}</span>
          </nav>
        </div>

        {/* Center Global Search Trigger */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center justify-between gap-3 w-48 sm:w-72 md:w-88 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 dark:hover:border-blue-600 text-[11px] text-slate-500 dark:text-slate-400 transition-colors"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">Search mobiles, customers, chats, SRV...</span>
          </span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500">
            Ctrl+K
          </kbd>
        </button>

        {/* Right Titlebar Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate('/compare')}
            className="hidden xl:flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Mobile Comparison Engine"
          >
            <GitCompare className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Compare</span>
          </button>

          <button
            onClick={() => navigate('/ai-assistant')}
            className={`hidden sm:flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
              aiConfig.enabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
            }`}
            title="AI Automation Status"
          >
            <Bot className="h-3.5 w-3.5" />
            <span className="hidden md:inline">AI {aiConfig.enabled ? aiConfig.mode.toUpperCase() : 'PAUSED'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Theme`}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Notification Center Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              className="relative p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Notification Center"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifs > 9 ? '9+' : unreadNotifs}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-1.5 w-88 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                  <span className="text-xs font-semibold">Notifications ({unreadNotifs} unread)</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markAllNotificationsRead()}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Mark all read
                    </button>
                    <button
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/notifications');
                      }}
                      className="text-[11px] text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      View All
                    </button>
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.slice(0, 8).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        navigate(n.route);
                      }}
                      className={`px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        !n.read ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                          {n.title}
                        </span>
                        {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {n.message}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        {formatDateTime(n.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <div className="h-6 w-6 rounded-full bg-blue-800 text-white text-[10px] font-bold flex items-center justify-center">
                VO
              </div>
              <span className="hidden md:inline text-[11px] font-medium text-slate-700 dark:text-slate-200 max-w-28 truncate">
                {businessSettings.adminName}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-1.5 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-50 py-1">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold">{businessSettings.adminName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{session.email || 'admin@legendaryone.in'}</p>
                </div>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/system/profile');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <User className="h-3.5 w-3.5 text-slate-500" /> Admin Profile
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setAboutOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <Info className="h-3.5 w-3.5 text-slate-500" /> About LEO Mobile Shop
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setResetConfirmOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-amber-600 dark:text-amber-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    logoutDemo();
                    toast.success('Signed out of demo session');
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 text-left"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Area: Left Sidebar + Right Content */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Mobile Backdrop */}
        {mobileNavOpen && (
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-slate-950/40 z-30 lg:hidden"
          />
        )}

        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`${
            mobileNavOpen ? 'translate-x-0 fixed inset-y-10 left-0 z-40' : '-translate-x-full lg:translate-x-0'
          } ${
            sidebarCollapsed ? 'lg:w-14' : 'w-60'
          } shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-150 overflow-hidden`}
        >
          <div className="flex-1 overflow-y-auto py-2 px-1.5 space-y-2">
            {SIDEBAR_NAVIGATION.map((group) => {
              const isCatCollapsed = collapsedCats[group.category];
              return (
                <div key={group.category}>
                  {!sidebarCollapsed && (
                    <button
                      onClick={() => toggleCat(group.category)}
                      className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      <span>{group.category}</span>
                      <ChevronDown
                        className={`h-3 w-3 transition-transform ${isCatCollapsed ? '-rotate-90' : ''}`}
                      />
                    </button>
                  )}
                  {(!isCatCollapsed || sidebarCollapsed) && (
                    <div className="space-y-0.5 mt-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const badgeVal = getBadgeValue(item.badgeKey);
                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setMobileNavOpen(false)}
                            title={sidebarCollapsed ? `${group.category} — ${item.label}` : undefined}
                            className={({ isActive }) =>
                              `group flex items-center justify-between px-2 py-1.5 rounded text-[12px] font-medium transition-colors ${
                                isActive
                                  ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200 border-l-2 border-blue-700'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                              }`
                            }
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Icon className="h-3.5 w-3.5 shrink-0 opacity-85" />
                              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                            </span>
                            {!sidebarCollapsed && badgeVal !== null && (
                              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                {badgeVal}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sidebar Footer: Legendary One Branding */}
          <div className="shrink-0 p-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80">
            <div className="flex items-center gap-2">
              <LegendaryOneLogo className="h-6 w-6 shrink-0" />
              {!sidebarCollapsed && (
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                    Legendary One
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Where Innovation Meets Excellence
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Active Module Viewport */}
        <main className="flex-1 min-w-0 overflow-y-auto p-3 md:p-4 select-text">
          <Outlet />
        </main>
      </div>

      {/* Bottom Desktop Application Status Bar */}
      <footer className="h-6.5 shrink-0 px-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <Wifi className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate font-medium text-slate-700 dark:text-slate-300">
              {integrationConfig.whatsapp.apiStatus}
            </span>
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
          <span className="hidden sm:flex items-center gap-1">
            <Bot className="h-3 w-3 text-blue-600 dark:text-blue-400" />
            AI Engine: {aiConfig.enabled ? `Active (${aiConfig.mode})` : 'Disabled'}
          </span>
          <span className="hidden md:inline text-slate-300 dark:text-slate-700">|</span>
          <span className="hidden md:inline tabular-nums">
            {unreadChats} Unread Chats • {activeRepairs} Active Repairs • {mobiles.length} Models
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden lg:inline text-amber-600 dark:text-amber-400 font-medium">
            Demo Simulation Data Only (LocalStorage)
          </span>
          <span className="hidden sm:inline text-slate-400">
            Last Sync: {formatDateTime(integrationConfig.whatsapp.lastSyncAt)}
          </span>
          <span className="text-[10px] font-mono text-slate-400">Ctrl+K Search</span>
        </div>
      </footer>

      {/* Global Search Modal (Ctrl+K) */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Global Workspace Search"
        subtitle="Search across mobiles, accessories, customers, WhatsApp threads, repairs, or modules"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded border border-blue-500 bg-slate-50 dark:bg-slate-800">
            <Search className="h-4 w-4 text-blue-600" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type e.g. 'iPhone 15', 'Karthik', 'SRV-3001', 'Nord', 'Inbox'..."
              className="w-full bg-transparent text-xs outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {!searchQuery.trim() ? (
            <div className="text-xs text-slate-500 py-4 text-center">
              Quick tip: Jump directly to any screen, customer, phone model, or service ticket ID.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {searchResults.pages.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Modules</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {searchResults.pages.map((p) => (
                      <button
                        key={p.path}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(p.path);
                        }}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-xs"
                      >
                        <span className="font-medium">{p.label}</span>
                        <span className="text-[10px] text-slate-400">{p.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.mobiles.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Mobile Models</p>
                  <div className="space-y-1">
                    {searchResults.mobiles.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/products/catalogue');
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
                      >
                        <span className="flex items-center gap-2">
                          <Smartphone className="h-3.5 w-3.5 text-blue-600" />
                          <span className="font-medium">
                            {m.brand} {m.model}
                          </span>
                          <Badge tone={m.availability === 'In Stock' ? 'green' : 'amber'}>{m.availability}</Badge>
                        </span>
                        <span className="tabular-nums font-semibold text-blue-700 dark:text-blue-300">
                          {formatINR(m.offerPrice)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.customers.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Customers</p>
                  <div className="space-y-1">
                    {searchResults.customers.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/customers');
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
                      >
                        <span className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="font-medium">{c.name}</span>
                          <span className="text-slate-400">{c.phone}</span>
                        </span>
                        <Badge tone="blue">{c.leadStage}</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.conversations.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">WhatsApp Threads</p>
                  <div className="space-y-1">
                    {searchResults.conversations.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/inbox?conv=${c.id}`);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <MessageSquare className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span className="font-medium shrink-0">{c.customerName}</span>
                          <span className="text-slate-400 truncate">{c.lastMessagePreview}</span>
                        </span>
                        <Badge tone={c.handler === 'ai' ? 'blue' : 'purple'}>{c.handler.toUpperCase()}</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.repairs.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Service & Repairs</p>
                  <div className="space-y-1">
                    {searchResults.repairs.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/service/repairs');
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
                      >
                        <span className="flex items-center gap-2">
                          <Wrench className="h-3.5 w-3.5 text-amber-600" />
                          <span className="font-mono font-semibold">{r.id}</span>
                          <span>
                            {r.customerName} — {r.brand} {r.model}
                          </span>
                        </span>
                        <Badge tone="amber">{r.status}</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* About Application Information Dialog */}
      <Modal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="About LEO Mobile Shop Software"
        maxWidth="max-w-md"
        footer={
          <button
            onClick={() => setAboutOpen(false)}
            className="px-3 py-1.5 text-xs font-medium rounded bg-blue-700 text-white hover:bg-blue-800"
          >
            Close
          </button>
        }
      >
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-3 p-3 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <LeoAppIcon size="lg" />
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">LEO Mobile Shop</h4>
              <p className="text-[11px] text-slate-500">AI-Powered WhatsApp Business Automation</p>
              <p className="text-[10px] text-blue-700 dark:text-blue-400 mt-0.5 font-medium">
                Desktop Edition v2.4 (Frontend Simulation)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded border border-slate-200 dark:border-slate-800">
            <LegendaryOneLogo className="h-9 w-9" />
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">Developed by Legendary One</p>
              <p className="text-[11px] text-slate-500">Where Innovation Meets Excellence</p>
              <a
                href="https://www.legendaryone.in"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
              >
                www.legendaryone.in
              </a>
            </div>
          </div>
          <div className="p-2.5 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200 flex items-start gap-2">
            <Shield className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              All WhatsApp messaging, AI responses, product prices, customer records, and repair workflows operate in local frontend simulation mode using browser LocalStorage.
            </span>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          toast.success('All demo data restored to initial state');
        }}
        title="Reset Demonstration Data"
        message="This will restore all products, accessories, customers, WhatsApp conversations, repair tickets, AI settings, and automation rules back to the initial demonstration dataset. Continue?"
        confirmLabel="Restore Demo Data"
        danger
      />
    </div>
  );
};
