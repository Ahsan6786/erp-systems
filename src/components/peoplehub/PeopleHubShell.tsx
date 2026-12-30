"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  FolderOpen,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/storage/notifications";
import { updateSettings } from "@/lib/storage/organization";
import { subscribeToasts, type ToastItem } from "@/lib/peoplehub-utils";
import type { PeopleHubRole } from "@/types/peoplehub";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<PeopleHubRole, NavItem[]> = {
  "Super Admin": [
    { label: "Dashboard", href: "/peoplehub", icon: LayoutDashboard },
    { label: "Employees", href: "/peoplehub/employees", icon: Users },
    { label: "Attendance", href: "/peoplehub/attendance", icon: Clock },
    { label: "Leave Management", href: "/peoplehub/leaves", icon: CalendarDays },
    { label: "Payroll", href: "/peoplehub/payroll", icon: CreditCard },
    { label: "Documents", href: "/peoplehub/documents", icon: FolderOpen },
    { label: "HR Requests", href: "/peoplehub/requests", icon: MessageSquare },
    { label: "Announcements", href: "/peoplehub/announcements", icon: Megaphone },
    { label: "Holidays", href: "/peoplehub/holidays", icon: CalendarDays },
    { label: "Departments", href: "/peoplehub/departments", icon: Building2 },
    { label: "Designations", href: "/peoplehub/designations", icon: Award },
    { label: "Reports", href: "/peoplehub/reports", icon: BarChart3 },
    { label: "Settings", href: "/peoplehub/settings", icon: Settings },
  ],
  "HR Manager": [
    { label: "Dashboard", href: "/peoplehub", icon: LayoutDashboard },
    { label: "Employees", href: "/peoplehub/employees", icon: Users },
    { label: "Attendance", href: "/peoplehub/attendance", icon: Clock },
    { label: "Leave Approvals", href: "/peoplehub/leaves", icon: CalendarDays },
    { label: "Payroll", href: "/peoplehub/payroll", icon: CreditCard },
    { label: "Documents", href: "/peoplehub/documents", icon: FolderOpen },
    { label: "HR Requests", href: "/peoplehub/requests", icon: MessageSquare },
    { label: "Announcements", href: "/peoplehub/announcements", icon: Megaphone },
    { label: "Holidays", href: "/peoplehub/holidays", icon: CalendarDays },
    { label: "Reports", href: "/peoplehub/reports", icon: BarChart3 },
  ],
  Employee: [
    { label: "My Dashboard", href: "/peoplehub", icon: LayoutDashboard },
    { label: "My Profile", href: "/peoplehub/profile", icon: UserCheck },
    { label: "My Attendance", href: "/peoplehub/attendance", icon: Clock },
    { label: "My Leaves", href: "/peoplehub/leaves", icon: CalendarDays },
    { label: "My Payslips", href: "/peoplehub/payroll", icon: CreditCard },
    { label: "My Documents", href: "/peoplehub/documents", icon: FolderOpen },
    { label: "HR Requests", href: "/peoplehub/requests", icon: MessageSquare },
    { label: "Employee Directory", href: "/peoplehub/directory", icon: Users },
    { label: "Announcements", href: "/peoplehub/announcements", icon: Megaphone },
    { label: "Holiday Calendar", href: "/peoplehub/holidays", icon: CalendarDays },
  ],
};

function PeopleHubLogo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="h-9 w-9 shrink-0 rounded-xl bg-[#FFFFFF] flex items-center justify-center">
        <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
          <circle cx="15" cy="12" r="4.5" stroke="#0D1B3E" strokeWidth="2.4" />
          <path d="M7.5 26C7.5 21.8 10.8 19 15 19" stroke="#0D1B3E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="14" r="3.5" stroke="#2563EB" strokeWidth="2.2" />
          <path d="M13 27.5C18.5 24 24.5 21.5 29.5 23.5" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] rounded-lg px-2.5 py-1 flex items-center gap-2">
      <svg viewBox="0 0 36 36" className="w-6 h-6 shrink-0" fill="none">
        <circle cx="15" cy="12" r="4.5" stroke="#0D1B3E" strokeWidth="2.5" />
        <path d="M7.5 26C7.5 21.8 10.8 19 15 19" stroke="#0D1B3E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="14" r="3.5" stroke="#2563EB" strokeWidth="2.2" />
        <path d="M11.5 28C17.5 23.5 24.5 21.5 30 23" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="text-[14px] font-bold tracking-tight leading-none">
        <span className="text-[#0D1B3E]">People</span>
        <span className="text-[#2563EB]">Hub</span>
      </span>
    </div>
  );
}

export function PeopleHubShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mounted, session, employees, notifications, settings, loginAsRole, logout } = usePeopleHub();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const unsub = subscribeToasts((toast) => {
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 3600);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!mounted || !settings) return;
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
    document.documentElement.dataset.theme = settings.theme;
  }, [mounted, settings]);

  const role: PeopleHubRole = session?.role ?? "Super Admin";
  const navItems = NAV_BY_ROLE[role];
  const isDark = settings?.theme === "dark";

  const roleNotifications = useMemo(() => {
    if (!mounted) return [];
    return notifications.filter(
      (n) =>
        n.targetRole === "All" ||
        n.targetRole === role ||
        (n.targetEmployeeId && n.targetEmployeeId === session?.employeeId)
    );
  }, [mounted, notifications, role, session?.employeeId]);

  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; href: string }[] = [];

    navItems
      .filter((n) => n.label.toLowerCase().includes(q))
      .forEach((n) => results.push({ label: n.label, sub: "Module", href: n.href }));

    employees
      .filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .forEach((e) =>
        results.push({
          label: e.fullName,
          sub: `${e.id} · ${e.department}`,
          href: role === "Employee" ? "/peoplehub/directory" : `/peoplehub/employees/${e.id}`,
        })
      );

    return results.slice(0, 8);
  }, [searchQuery, navItems, employees, role]);

  if (pathname === "/peoplehub/login") {
    return <>{children}</>;
  }

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    updateSettings({ theme: next });
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.dataset.theme = next;
    }
  };

  const sidebarInner = (isDrawer: boolean) => {
    const showText = isDrawer || !collapsed;
    return (
      <div className="flex flex-col h-full bg-[#0D0E12] text-[#9CA3AF] select-none">
        {/* Top Brand Logo */}
        <div className="h-16 px-3.5 flex items-center justify-between border-b border-[#1D1F27]">
          <Link href="/peoplehub" className="flex items-center min-w-0">
            <PeopleHubLogo compact={!showText} />
          </Link>
          {!isDrawer ? (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="text-[#6B7280] hover:text-white p-1 cursor-pointer"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronRight className={cn("w-4 h-4 transition-transform", showText && "rotate-180")} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="text-[#9CA3AF] hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-2.5 py-3 space-y-1">
          {navItems.map((item) => {
            const active =
              item.href === "/peoplehub"
                ? pathname === "/peoplehub"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={!showText ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl transition-colors text-[12.5px]",
                  showText ? "px-3 py-2" : "h-10 w-10 mx-auto justify-center",
                  active
                    ? "bg-[#FFFFFF] text-[#0D0E12] dark:bg-[#2563EB] dark:text-white font-semibold"
                    : "text-[#9CA3AF] hover:bg-[#191B22] hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {showText && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Panel Toggle (Admin / HR / Employee) */}
        <div className="p-2.5 border-t border-[#1D1F27] space-y-2">
          {showText ? (
            <div className="grid grid-cols-3 gap-1 bg-[#16181F] p-1 rounded-xl border border-[#232630]">
              {(["Super Admin", "HR Manager", "Employee"] as PeopleHubRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    loginAsRole(r);
                    router.push("/peoplehub");
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "py-1.5 px-1.5 rounded-lg text-[10.5px] font-medium transition-colors cursor-pointer truncate",
                    role === r
                      ? "bg-[#FFFFFF] text-[#0D0E12] dark:bg-[#2563EB] dark:text-white font-semibold"
                      : "text-[#9CA3AF] hover:text-white"
                  )}
                >
                  {r === "Super Admin" ? "Admin" : r === "HR Manager" ? "HR" : "Employee"}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                const roles: PeopleHubRole[] = ["Super Admin", "HR Manager", "Employee"];
                const next = roles[(roles.indexOf(role) + 1) % roles.length];
                loginAsRole(next);
              }}
              title={`Role: ${role}`}
              className="h-9 w-10 mx-auto rounded-xl bg-[#191B22] border border-[#2A2D38] text-white text-[10px] font-semibold flex items-center justify-center hover:border-white cursor-pointer"
            >
              {role === "Super Admin" ? "ADM" : role === "HR Manager" ? "HR" : "EMP"}
            </button>
          )}
          <Link
            href="/"
            title="Home"
            className={cn(
              "flex items-center gap-2 rounded-xl text-xs text-[#9CA3AF] hover:text-white hover:bg-[#191B22] transition-colors",
              showText ? "px-2.5 py-2" : "h-9 w-10 mx-auto justify-center"
            )}
          >
            <Home className="w-4 h-4 shrink-0" />
            {showText && <span>Home</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F5F6FA] text-[#172B4D]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen no-print transition-all duration-150",
          collapsed ? "w-[68px]" : "w-60"
        )}
      >
        {sidebarInner(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-[#0D0E12]/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[84vw] h-full z-10">{sidebarInner(true)}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 flex items-center justify-between gap-3 bg-[#F5F6FA]/95 backdrop-blur-xs no-print">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-[#4B5563] hover:text-[#172B4D] p-1 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 h-9 sm:h-10 px-3 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#172B4D] min-w-0 flex-1 max-w-[200px] sm:max-w-xs justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Search PeopleHub...</span>
              </span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-[#F7F8FA] border border-[#E5E7EB] rounded">
                ⌘K
              </kbd>
            </button>

            {/* Quick Role Pill Switcher */}
            <div className="hidden md:flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-xl p-1">
              {(["Super Admin", "HR Manager", "Employee"] as PeopleHubRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    loginAsRole(r);
                    router.push("/peoplehub");
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer",
                    role === r
                      ? "bg-[#0D0E12] text-white dark:bg-[#2563EB] dark:text-white"
                      : "text-[#6B7280] hover:text-[#172B4D]"
                  )}
                >
                  {r === "Super Admin" ? "Admin" : r === "HR Manager" ? "HR" : "Employee"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Sun / Pill / Moon Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-1.5 cursor-pointer"
              aria-label="Toggle Light/Dark Mode"
            >
              <Sun className={cn("w-4 h-4 hidden sm:block", !isDark ? "text-[#172B4D]" : "text-[#9CA3AF]")} />
              <div className="w-10 h-5 rounded-full bg-[#E9D5FF] dark:bg-[#2563EB] p-0.5 flex items-center transition-colors">
                <div
                  className={cn(
                    "h-4 w-4 rounded-full bg-[#FFFFFF] shadow-xs transition-transform",
                    isDark ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </div>
              <Moon className={cn("w-4 h-4 hidden sm:block", isDark ? "text-[#172B4D]" : "text-[#9CA3AF]")} />
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative h-9 w-9 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#172B4D] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-semibold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-50 bg-white border border-[#E5E7EB] rounded-xl shadow-lg overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-[#E5E7EB] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#172B4D]">Notifications</span>
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead()}
                        className="text-[11px] text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
                      {roleNotifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.href) router.push(n.href);
                          }}
                          className={cn(
                            "w-full text-left px-3.5 py-2.5 hover:bg-[#F7F8FA] transition-colors cursor-pointer",
                            !n.read && "bg-[#EFF6FF]/60"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#172B4D] truncate">{n.title}</span>
                            {!n.read && <span className="h-2 w-2 rounded-full bg-[#2563EB] shrink-0" />}
                          </div>
                          <p className="text-[11px] text-[#6B7280] mt-0.5 line-clamp-2">{n.message}</p>
                        </button>
                      ))}
                    </div>
                    <Link
                      href="/peoplehub/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="block text-center py-2 text-xs font-medium text-[#2563EB] border-t border-[#E5E7EB] hover:bg-[#F7F8FA]"
                    >
                      View all notifications
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F7F8FA] cursor-pointer"
              >
                <span className="h-6 w-6 rounded-lg bg-[#0D0E12] text-white text-[10px] font-semibold flex items-center justify-center">
                  {session?.name
                    ?.split(" ")
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join("") ?? "PH"}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-[#172B4D]">
                  {session?.name ?? "Demo User"}
                </span>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-50 bg-white border border-[#E5E7EB] rounded-xl shadow-lg py-1.5 text-xs">
                    <div className="px-3 py-2 border-b border-[#E5E7EB]">
                      <div className="font-semibold text-[#172B4D]">{session?.name}</div>
                      <div className="text-[11px] text-[#6B7280]">{session?.email}</div>
                    </div>
                    <Link
                      href="/peoplehub/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-[#F7F8FA] text-[#4B5563]"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      My Profile
                    </Link>
                    <Link
                      href="/peoplehub/login"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-[#F7F8FA] text-[#4B5563]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Switch Demo Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        router.push("/peoplehub/login");
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-red-50 text-[#DC2626] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 lg:px-6 pb-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0E12]/50 flex items-start justify-center pt-20 px-4 no-print"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#E5E7EB] rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-[#E5E7EB]">
              <Search className="w-4 h-4 text-[#9CA3AF]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search modules, employees, IDs..."
                className="flex-1 text-sm text-[#172B4D] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-[#9CA3AF] hover:text-[#172B4D]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
              {searchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6B7280]">
                  {searchQuery ? "No matching results." : "Type to search employees or modules..."}
                </div>
              ) : (
                searchResults.map((item, idx) => (
                  <button
                    key={`${item.href}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(item.href);
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#F7F8FA] flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#172B4D]">{item.label}</div>
                      <div className="text-[11px] text-[#6B7280]">{item.sub}</div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs w-full no-print">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E5E7EB] border-l-4 border-l-[#2563EB] rounded-xl shadow-md px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[#172B4D]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span className="flex-1">{t.title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
