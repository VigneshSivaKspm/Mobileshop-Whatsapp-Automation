import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Grid,
  Info,
  LayoutDashboard,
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
  Wrench,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { getBreadcrumbForPath, SIDEBAR_NAVIGATION } from '../../config/navigation';
import { LegendaryOneLogo, LeoAppIcon } from '../common/BrandLogo';
import { Badge, ConfirmDialog, Modal } from '../common/UIPrimitives';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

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
    branches,
    activeBranchId,
    setActiveBranchId,
    followUps,
    conversations,
    serviceRequests,
    customers,
    mobiles,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    aiConfig,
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

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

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

  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);
  const isStaff = session.userType === 'staff';

  const unreadNotifs = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const unreadChats = useMemo(
    () =>
      filterByBranch(conversations, effectiveBranchId).reduce(
        (sum, c) => sum + (c.unreadCount > 0 ? 1 : 0),
        0
      ),
    [conversations, effectiveBranchId]
  );
  const activeRepairs = useMemo(
    () =>
      filterByBranch(serviceRequests, effectiveBranchId).filter((r) => r.status !== 'Completed')
        .length,
    [serviceRequests, effectiveBranchId]
  );
  const pendingFollowUpsCount = useMemo(
    () =>
      filterByBranch(followUps, effectiveBranchId).filter((f) => f.status === 'Pending').length,
    [followUps, effectiveBranchId]
  );

  const activeBranch = useMemo(
    () => branches.find((b) => b.id === effectiveBranchId),
    [branches, effectiveBranchId]
  );

  const breadcrumb = getBreadcrumbForPath(location.pathname);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], mobiles: [], customers: [], repairs: [], conversations: [] };

    const pages = SIDEBAR_NAVIGATION.flatMap((g) =>
      g.items
        .filter((i) => i.label.toLowerCase().includes(q) || g.category.toLowerCase().includes(q))
        .map((i) => ({ ...i, category: g.category }))
    ).slice(0, 5);

    const matchedMobiles = mobiles
      .filter((m) => `${m.brand} ${m.model} ${m.processor}`.toLowerCase().includes(q))
      .slice(0, 5);

    const matchedCustomers = filterByBranch(customers, effectiveBranchId)
      .filter((c) => `${c.name} ${c.phone} ${c.location}`.toLowerCase().includes(q))
      .slice(0, 5);

    const matchedRepairs = filterByBranch(serviceRequests, effectiveBranchId)
      .filter((r) => `${r.id} ${r.customerName} ${r.model}`.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedConvs = filterByBranch(conversations, effectiveBranchId)
      .filter((c) => `${c.customerName} ${c.lastMessagePreview}`.toLowerCase().includes(q))
      .slice(0, 4);

    return { pages, mobiles: matchedMobiles, customers: matchedCustomers, repairs: matchedRepairs, conversations: matchedConvs };
  }, [searchQuery, mobiles, customers, serviceRequests, conversations, effectiveBranchId]);

  const toggleCat = (cat: string) => {
    setCollapsedCats((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const getBadgeValue = (key?: 'unread' | 'repairs' | 'followups') => {
    if (key === 'unread' && unreadChats > 0) return unreadChats;
    if (key === 'repairs' && activeRepairs > 0) return activeRepairs;
    if (key === 'followups' && pendingFollowUpsCount > 0) return pendingFollowUpsCount;
    return null;
  };

  const initials = (session.name || 'VO')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#f4f6fb] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 select-none">
      {/* Mobile Android App Top Bar */}
      <header className="lg:hidden h-14 shrink-0 flex items-center justify-between px-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="p-2 -ml-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <LeoAppIcon size="sm" />
          <div className="min-w-0 leading-tight">
            <p className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
              {breadcrumb.label}
            </p>
            <p
              className="text-[11px] font-medium truncate"
              style={{ color: activeBranch?.accentColor ?? '#2563eb' }}
            >
              {activeBranch ? activeBranch.name : `All ${branches.length} Branches`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            onClick={() => navigate('/notifications')}
            className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifs > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotifs > 9 ? '9+' : unreadNotifs}
              </span>
            )}
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="h-4.5 w-4.5 text-indigo-600" /> : <Sun className="h-4.5 w-4.5 text-amber-400" />}
          </button>
        </div>
      </header>

      {/* Clean Colorful Windows Desktop Title Bar */}
      <header className="hidden lg:flex h-11 shrink-0 items-center justify-between px-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={toggleSidebar}
            className="flex p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
            title="Toggle Sidebar (Ctrl+B)"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-2 pr-3 border-r border-slate-200 dark:border-slate-800">
            <LeoAppIcon size="sm" />
            <span className="text-[13px] font-bold tracking-tight bg-gradient-to-r from-blue-700 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
              LEO Mobile Shop
            </span>
          </div>

          <nav className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            <span>{breadcrumb.category}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{breadcrumb.label}</span>
          </nav>
        </div>

        {/* Center Search + Active Branch Context */}
        <div className="flex items-center gap-2">
          {isStaff && activeBranch ? (
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-white shadow-2xs"
              style={{ backgroundColor: activeBranch.accentColor }}
              title={`Locked to your branch: ${activeBranch.name}`}
            >
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate max-w-44">{activeBranch.name}</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
              <Building2
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: activeBranch?.accentColor ?? '#2563eb' }}
              />
              <select
                value={effectiveBranchId}
                onChange={(e) => {
                  setActiveBranchId(e.target.value);
                  const br = branches.find((b) => b.id === e.target.value);
                  toast.success(br ? `Switched to ${br.name}` : 'Viewing All Branches');
                }}
                className="bg-transparent text-xs font-medium outline-none cursor-pointer pr-1"
                title="Switch Active Branch"
              >
                <option value="ALL" className="dark:bg-slate-900">
                  All Branches ({branches.length})
                </option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id} className="dark:bg-slate-900">
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center justify-between gap-3 w-40 sm:w-64 md:w-72 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 text-xs text-slate-500 dark:text-slate-400 transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="truncate">Search...</span>
            </span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Titlebar Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Theme`}
          >
            {theme === 'light' ? <Moon className="h-4 w-4 text-indigo-600" /> : <Sun className="h-4 w-4 text-amber-400" />}
          </button>

          {/* Notification Center Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              className="relative p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifs > 9 ? '9+' : unreadNotifs}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-1.5 w-88 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                  <span className="text-xs font-semibold">Notifications ({unreadNotifs} unread)</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markAllNotificationsRead()}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Mark all read
                    </button>
                    <button
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/notifications');
                      }}
                      className="text-xs text-slate-600 dark:text-slate-300 hover:underline"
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
                      className={`px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        !n.read ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {n.title}
                        </span>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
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

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <div
                className="h-6 w-6 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
                style={{ backgroundColor: activeBranch?.accentColor ?? '#1d4ed8' }}
              >
                {initials}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 block max-w-28 truncate">
                  {session.name}
                </span>
                {session.userType === 'staff' && session.branchName && (
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 block max-w-28 truncate">
                    {session.branchName}
                  </span>
                )}
              </div>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl z-50 py-1">
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold">{session.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{session.role}</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400 truncate mt-0.5">
                    {session.branchName ?? 'All Branches Access'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/system/profile');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <User className="h-3.5 w-3.5 text-slate-500" /> My Profile
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/system/branches');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <Building2 className="h-3.5 w-3.5 text-blue-600" /> Manage Branches & Staff
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setAboutOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <Info className="h-3.5 w-3.5 text-slate-500" /> About LEO Mobile Shop
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setResetConfirmOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-amber-600 dark:text-amber-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    logoutDemo();
                    toast.success('Signed out');
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 text-left"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out / Switch Account
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {mobileNavOpen && (
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-slate-950/40 z-30 lg:hidden"
          />
        )}

        {/* Colorful Clean Desktop Sidebar & Mobile Slide Drawer */}
        <aside
          className={`${
            mobileNavOpen ? 'translate-x-0 fixed inset-y-0 left-0 z-50 w-72 shadow-2xl' : '-translate-x-full fixed inset-y-0 left-0 z-50 w-72 lg:static lg:translate-x-0 lg:shadow-none'
          } ${
            sidebarCollapsed ? 'lg:w-14' : 'lg:w-60'
          } shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-200 overflow-hidden`}
        >
          {/* Mobile Drawer Header with Profile & Branch Selector */}
          <div className="lg:hidden p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-600 to-indigo-600 text-white space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-sm font-bold truncate">{session.name}</p>
                  <p className="text-[11px] text-blue-100 truncate">{session.role}</p>
                </div>
              </div>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {!isStaff && (
              <select
                value={effectiveBranchId}
                onChange={(e) => {
                  setActiveBranchId(e.target.value);
                  const br = branches.find((b) => b.id === e.target.value);
                  toast.success(br ? `Switched to ${br.name}` : 'All Branches');
                }}
                className="w-full px-2.5 py-1.5 rounded-md bg-white/20 text-white text-xs font-medium outline-none border border-white/25"
              >
                <option value="ALL" className="text-slate-900">All Branches ({branches.length})</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id} className="text-slate-900">{b.name}</option>
                ))}
              </select>
            )}
          </div>
          <div className="flex-1 overflow-y-auto py-2.5 px-2 space-y-3">
            {SIDEBAR_NAVIGATION.map((group) => {
              const isCatCollapsed = collapsedCats[group.category];
              return (
                <div key={group.category}>
                  {!sidebarCollapsed && (
                    <button
                      onClick={() => toggleCat(group.category)}
                      className="w-full flex items-center justify-between px-2 py-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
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
                              `group flex items-center justify-between px-2.5 py-1.5 rounded-md text-[12.5px] font-medium transition-all ${
                                isActive
                                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <Icon
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      isActive ? 'text-white' : group.accent
                                    }`}
                                  />
                                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                                </span>
                                {!sidebarCollapsed && badgeVal !== null && (
                                  <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                                      isActive
                                        ? 'bg-white/20 text-white'
                                        : 'bg-blue-50 text-blue-700 dark:bg-blue-900/60 dark:text-blue-200'
                                    }`}
                                  >
                                    {badgeVal}
                                  </span>
                                )}
                              </>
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

          <div className="shrink-0 p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 space-y-2">
            <div className="lg:hidden flex items-center gap-2">
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  navigate('/system/profile');
                }}
                className="flex-1 py-1.5 px-2.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-center"
              >
                Profile
              </button>
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  logoutDemo();
                  toast.success('Signed out');
                  navigate('/login');
                }}
                className="flex-1 py-1.5 px-2.5 rounded-md bg-rose-600 text-white text-xs font-medium flex items-center justify-center gap-1"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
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
        <main className="flex-1 min-w-0 overflow-y-auto p-3 pb-24 lg:p-4 lg:pb-4 select-text">
          <Outlet />
        </main>
      </div>

      {/* Android-Style Fixed Bottom Navigation Bar (Mobile Only) */}
      <nav className="mobile-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-5 h-16 px-1">
          {[
            { label: 'Home', path: '/dashboard', icon: LayoutDashboard, badge: 0 },
            { label: 'Inbox', path: '/inbox', icon: MessageSquare, badge: unreadChats },
            { label: 'Follow-ups', path: '/customers/follow-ups', icon: CalendarClock, badge: pendingFollowUpsCount },
            { label: 'Repairs', path: '/service/repairs', icon: Wrench, badge: activeRepairs },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className="flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium"
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`relative px-4 py-1 rounded-full transition-colors ${
                        isActive
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/70 dark:text-blue-200'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {tab.badge > 0 && (
                        <span className="absolute -top-0.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                          {tab.badge > 99 ? '99+' : tab.badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={
                        isActive
                          ? 'text-blue-700 dark:text-blue-300 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }
                    >
                      {tab.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}

          <button
            onClick={() => setMobileNavOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400"
          >
            <div
              className={`px-4 py-1 rounded-full transition-colors ${
                mobileNavOpen ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/70 dark:text-blue-200' : ''
              }`}
            >
              <Grid className="h-5 w-5" />
            </div>
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Clean Desktop Status Bar */}
      <footer className="hidden lg:flex h-7 shrink-0 px-3.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {activeBranch ? activeBranch.name : `All ${branches.length} Branches`}
            </span>
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
          <span className="hidden sm:inline">
            AI Assistant: {aiConfig.enabled ? 'Active' : 'Paused'}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline">
            Signed in as <strong>{session.name}</strong>
          </span>
          <span className="text-slate-400 font-mono text-[10px]">Ctrl+K Search</span>
        </div>
      </footer>

      {/* Global Search Modal (Ctrl+K) */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Quick Search"
        subtitle="Jump to modules, mobile models, customers, chats, or service tickets"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-blue-500 bg-slate-50 dark:bg-slate-800">
            <Search className="h-4 w-4 text-blue-600" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type e.g. 'iPhone 15', 'Karthik', 'SRV-3001', 'Follow-ups'..."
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
              Search across all branches, customers, products, and pages.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {searchResults.pages.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Pages</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {searchResults.pages.map((p) => (
                      <button
                        key={p.path}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(p.path);
                        }}
                        className="flex items-center justify-between px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left text-xs"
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
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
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
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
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
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">WhatsApp Chats</p>
                  <div className="space-y-1">
                    {searchResults.conversations.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/inbox?conv=${c.id}`);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <MessageSquare className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span className="font-medium shrink-0">{c.customerName}</span>
                          <span className="text-slate-400 truncate">{c.lastMessagePreview}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.repairs.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Repairs</p>
                  <div className="space-y-1">
                    {searchResults.repairs.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/service/repairs');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left text-xs"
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

      {/* About Dialog */}
      <Modal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="About LEO Mobile Shop"
        maxWidth="max-w-md"
        footer={
          <button
            onClick={() => setAboutOpen(false)}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-blue-700 text-white hover:bg-blue-800"
          >
            Close
          </button>
        }
      >
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <LeoAppIcon size="lg" />
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">LEO Mobile Shop</h4>
              <p className="text-xs text-slate-500">Multi-Branch AI & WhatsApp Business Software</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
            <LegendaryOneLogo className="h-9 w-9" />
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">Developed by Legendary One</p>
              <p className="text-xs text-slate-500">Where Innovation Meets Excellence</p>
              <a
                href="https://www.legendaryone.in"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                www.legendaryone.in
              </a>
            </div>
          </div>
          <div className="p-2.5 rounded-md bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200 flex items-start gap-2">
            <Shield className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Runs locally in your browser using LocalStorage for multi-branch management, staff logins, follow-ups, repairs, and WhatsApp AI.
            </span>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          toast.success('Demo data restored');
        }}
        title="Reset Demo Data"
        message="Restore all branches, staff logins, follow-ups, products, customers, chats, and repairs to the default demo dataset?"
        confirmLabel="Reset"
        danger
      />
    </div>
  );
};
