"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Home,
  Menu,
  Package,
  Truck,
  Warehouse,
  Route,
  MapPin,
  Users,
  Building2,
  ShoppingCart,
  Landmark,
  FileText,
  Receipt,
  UserCheck,
  BarChart3,
  FolderOpen,
  ShieldCheck,
  Settings,
  LayoutDashboard,
  ClipboardList,
  Navigation,
  Search,
  Globe,
  Check,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { useErpStore } from "@/store/useErpStore";
import { cn, setCurrencyLocale } from "@/lib/utils";
import { LANGUAGES, useT, type LocaleCode } from "@/lib/i18n";
import { ROLE_PANELS } from "@/lib/panels";
import { ToastContainer } from "@/components/ui/Toast";
import type { UserRole } from "@/types/erp";

interface NavItem {
  labelKey: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_MENU: NavItem[] = [
  { labelKey: "navOverview", href: "/erp", icon: LayoutDashboard },
  { labelKey: "navTracking", href: "/erp/tracking", icon: MapPin },
  { labelKey: "navShipments", href: "/erp/shipments", icon: Package },
  { labelKey: "navOrders", href: "/erp/orders", icon: ClipboardList },
  { labelKey: "navFleet", href: "/erp/fleet", icon: Truck },
  { labelKey: "navDrivers", href: "/erp/drivers", icon: UserCheck },
  { labelKey: "navTransport", href: "/erp/transport", icon: Navigation },
  { labelKey: "navWarehouses", href: "/erp/warehouses", icon: Warehouse },
  { labelKey: "navInventory", href: "/erp/inventory", icon: Package },
  { labelKey: "navRoutes", href: "/erp/routes", icon: Route },
  { labelKey: "navCustomers", href: "/erp/customers", icon: Users },
  { labelKey: "navVendors", href: "/erp/vendors", icon: Building2 },
  { labelKey: "navProcurement", href: "/erp/procurement", icon: ShoppingCart },
  { labelKey: "navFinance", href: "/erp/finance", icon: Landmark },
  { labelKey: "navInvoicing", href: "/erp/invoicing", icon: FileText },
  { labelKey: "navExpenses", href: "/erp/expenses", icon: Receipt },
  { labelKey: "navHr", href: "/erp/hr", icon: Users },
  { labelKey: "navReports", href: "/erp/reports", icon: BarChart3 },
];

const MANAGEMENT_MENU: NavItem[] = [
  { labelKey: "navDocuments", href: "/erp/documents", icon: FolderOpen },
  { labelKey: "navNotifications", href: "/erp/notifications", icon: Bell },
  { labelKey: "navAuditLogs", href: "/erp/audit-logs", icon: ShieldCheck },
  { labelKey: "navSettings", href: "/erp/settings", icon: Settings },
];

const ROLES: UserRole[] = [
  "Super Admin",
  "Operations Manager",
  "Fleet Manager",
  "Warehouse Manager",
  "Finance Manager",
  "HR Manager",
  "Dispatcher",
  "Customer Service",
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mainOpen, setMainOpen] = useState(true);
  const [mgmtOpen, setMgmtOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const notifications = useErpStore((s) => s.notifications);
  const settings = useErpStore((s) => s.settings);
  const setActiveRole = useErpStore((s) => s.setActiveRole);
  const setLanguage = useErpStore((s) => s.setLanguage);
  const setTheme = useErpStore((s) => s.setTheme);
  const addToast = useErpStore((s) => s.addToast);
  const shipments = useErpStore((s) => s.shipments);
  const customers = useErpStore((s) => s.customers);
  const vehicles = useErpStore((s) => s.vehicles);
  const invoices = useErpStore((s) => s.invoices);
  const orders = useErpStore((s) => s.orders);

  const locale: LocaleCode = mounted ? (settings.language ?? "en") : "en";
  setCurrencyLocale(locale);
  const theme = mounted ? (settings.theme ?? "light") : "light";
  const activeRole: UserRole = mounted ? (settings.activeRole ?? "Super Admin") : "Super Admin";
  const t = useT(locale);
  const dir = LANGUAGES.find((l) => l.code === locale)?.dir ?? "ltr";

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
      document.documentElement.dataset.theme = theme;
    }
  }, [theme]);

  const allowedRoutes = ROLE_PANELS[activeRole]?.allowedRoutes ?? ROLE_PANELS["Super Admin"].allowedRoutes;
  const visibleMainMenu = MAIN_MENU.filter((item) => allowedRoutes.includes(item.href));
  const visibleMgmtMenu = MANAGEMENT_MENU.filter((item) => allowedRoutes.includes(item.href));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const unreadCount = mounted
    ? notifications.filter((n) => !n.read).length
    : 0;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; id: string; label: string; href: string }[] = [];

    shipments
      .filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.origin.toLowerCase().includes(q) ||
          s.destination.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .forEach((s) =>
        results.push({
          type: "Shipment",
          id: s.id,
          label: `${s.customerName} (${s.origin} → ${s.destination})`,
          href: `/erp/shipments/${s.id}`,
        })
      );

    customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((c) =>
        results.push({
          type: "Customer",
          id: c.id,
          label: `${c.name} — ${c.city}`,
          href: "/erp/customers",
        })
      );

    vehicles
      .filter((v) => v.registrationNumber.toLowerCase().includes(q) || v.id.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((v) =>
        results.push({
          type: "Vehicle",
          id: v.registrationNumber,
          label: `${v.manufacturer} ${v.model} (${v.status})`,
          href: "/erp/fleet",
        })
      );

    invoices
      .filter((i) => i.id.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((i) =>
        results.push({
          type: "Invoice",
          id: i.id,
          label: `${i.customerName} — ${i.status}`,
          href: "/erp/invoicing",
        })
      );

    orders
      .filter((o) => o.id.toLowerCase().includes(q) || o.partyName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((o) =>
        results.push({
          type: "Order",
          id: o.id,
          label: `${o.orderType} — ${o.partyName}`,
          href: "/erp/orders",
        })
      );

    return results;
  }, [searchQuery, shipments, customers, vehicles, invoices, orders]);

  const isNavActive = (href: string) => {
    if (href === "/erp") return pathname === "/erp";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#141518] text-[#9CA3AF] select-none">
      {/* Brand Header */}
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-[#23252A]">
        <Link href="/erp" className="flex items-center min-w-0">
          {!collapsed ? (
            <div className="bg-white rounded-lg px-2.5 py-1 flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/dmart-logo.png"
                alt="DMart"
                className="h-6 w-auto object-contain"
              />
            </div>
          ) : (
            <div className="bg-white rounded-lg h-8 w-8 flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/dmart-logo.png"
                alt="DMart"
                className="h-4 w-6 object-contain object-left"
              />
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:inline-flex p-1 rounded text-[#6B7280] hover:text-white cursor-pointer"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-[#9CA3AF] hover:text-white p-1"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto no-scrollbar px-2.5 py-3 space-y-4">
        <div>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setMainOpen(!mainOpen)}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] hover:text-[#D1D5DB] cursor-pointer"
            >
              <span>{t("operations")}</span>
              <ChevronDown
                className={cn(
                  "w-3 h-3 transition-transform",
                  !mainOpen && "-rotate-90"
                )}
              />
            </button>
          )}
          {(mainOpen || collapsed) && (
            <ul className="mt-1 space-y-0.5">
              {visibleMainMenu.map((item) => {
                const active = isNavActive(item.href);
                const Icon = item.icon;
                const label = t(item.labelKey);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors",
                        active
                          ? "bg-[#23252A] text-white font-medium"
                          : "text-[#9CA3AF] hover:bg-[#1C1D22] hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "w-4 h-4 shrink-0",
                          active ? "text-[#FACC15]" : "text-[#6B7280]"
                        )}
                      />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="pt-2 border-t border-[#23252A]">
          {!collapsed && (
            <button
              type="button"
              onClick={() => setMgmtOpen(!mgmtOpen)}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] hover:text-[#D1D5DB] cursor-pointer"
            >
              <span>{t("management")}</span>
              <ChevronDown
                className={cn(
                  "w-3 h-3 transition-transform",
                  !mgmtOpen && "-rotate-90"
                )}
              />
            </button>
          )}
          {(mgmtOpen || collapsed) && (
            <ul className="mt-1 space-y-0.5">
              {visibleMgmtMenu.map((item) => {
                const active = isNavActive(item.href);
                const Icon = item.icon;
                const label = t(item.labelKey);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors",
                        active
                          ? "bg-[#23252A] text-white font-medium"
                          : "text-[#9CA3AF] hover:bg-[#1C1D22] hover:text-white"
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={cn(
                            "w-4 h-4 shrink-0",
                            active ? "text-[#FACC15]" : "text-[#6B7280]"
                          )}
                        />
                        {!collapsed && <span className="truncate">{label}</span>}
                      </span>
                      {!collapsed && item.href === "/erp/notifications" && unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#FACC15] text-[#141518] rounded tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </nav>

      {/* Bottom User Card with Solid Custom Role Switcher + Home */}
      <div className="p-3 border-t border-[#23252A] relative space-y-2">
        <button
          type="button"
          onClick={() => setRoleMenuOpen((o) => !o)}
          className="w-full flex items-center gap-2.5 text-left rounded-lg p-1 hover:bg-[#1C1D22] transition-colors cursor-pointer"
        >
          <div className="h-8 w-8 shrink-0 rounded-full bg-[#23252A] border border-[#32353D] text-white flex items-center justify-center text-xs font-semibold">
            TA
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-xs font-medium text-white truncate">
                {mounted ? settings.activeUserName : "Tariq Al-Mansoor"}
              </div>
              <div className="text-[11px] text-[#9CA3AF] truncate flex items-center justify-between gap-1">
                <span className="truncate">{mounted ? settings.activeRole : "Super Admin"}</span>
                <ChevronDown className="w-3 h-3 shrink-0" />
              </div>
            </div>
          )}
        </button>

        {roleMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setRoleMenuOpen(false)}
            />
            <div className="absolute bottom-14 left-3 right-3 z-50 bg-[#1C1D22] border border-[#32353D] rounded-lg py-1 shadow-md">
              {ROLES.map((role) => {
                const isSelected = (mounted ? settings.activeRole : "Super Admin") === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setActiveRole(role);
                      setRoleMenuOpen(false);
                      addToast({
                        title: `${role} Panel`,
                        description: `Switched workspace to ${role}.`,
                        variant: "info",
                      });
                      const nextAllowed = ROLE_PANELS[role].allowedRoutes;
                      const isAllowed = nextAllowed.some(
                        (r) => pathname === r || (r !== "/erp" && pathname.startsWith(`${r}/`))
                      );
                      if (!isAllowed) {
                        router.push("/erp");
                      }
                    }}
                    className={cn(
                      "w-full px-3 py-1.5 text-left text-xs flex items-center justify-between cursor-pointer transition-colors",
                      isSelected
                        ? "bg-[#23252A] text-[#FACC15] font-medium"
                        : "text-[#D1D5DB] hover:bg-[#23252A] hover:text-white"
                    )}
                  >
                    <span className="truncate">{role}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <Link
          href="/"
          title="Home"
          className={cn(
            "flex items-center gap-2.5 rounded-lg text-xs text-[#9CA3AF] hover:bg-[#1C1D22] hover:text-white transition-colors",
            collapsed ? "h-9 w-9 mx-auto justify-center" : "px-2 py-1.5"
          )}
        >
          <Home className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Home</span>}
        </Link>
      </div>
    </div>
  );

  const isFullBleedPage = pathname === "/erp/tracking";

  return (
    <div dir="ltr" className="min-h-screen flex bg-[#F7F8FA] text-[#172B4D]">
      {/* Desktop Sidebar — always stays on the left */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen no-print transition-all duration-150",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer — always opens from the left */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#141518]/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col bg-white">
        {/* Top Bar */}
        <header className="h-12 bg-white border-b border-[#E5E7EB] px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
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
              className="flex items-center gap-2 h-8 px-2.5 sm:px-3 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] text-xs text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#172B4D] min-w-0 flex-1 max-w-[200px] sm:max-w-xs justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t("globalSearch")}</span>
              </span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white border border-[#E5E7EB] rounded shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                const nextTheme = theme === "dark" ? "light" : "dark";
                if (typeof document !== "undefined") {
                  document.documentElement.classList.toggle("dark", nextTheme === "dark");
                  document.documentElement.dataset.theme = nextTheme;
                }
                setTheme(nextTheme);
              }}
              className="h-8 w-8 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F7F8FA] flex items-center justify-center text-[#4B5563] hover:text-[#172B4D] cursor-pointer transition-colors"
              aria-label="Toggle dark or light theme"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? (
                <Sun className="w-3.5 h-3.5 text-[#FACC15]" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((o) => !o)}
                className="flex items-center gap-1 sm:gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F7F8FA] text-xs text-[#172B4D] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                <span className="hidden sm:inline">{LANGUAGES.find((l) => l.code === locale)?.nativeLabel ?? "English"}</span>
                <span className="sm:hidden uppercase text-[11px] font-medium">{locale}</span>
                <ChevronDown className="w-3 h-3 text-[#6B7280] shrink-0" />
              </button>
              {langMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setLangMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-1 w-36 z-50 bg-white border border-[#E5E7EB] rounded-lg py-1 shadow-md">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={cn(
                          "w-full px-3 py-1.5 text-left text-xs flex items-center justify-between cursor-pointer",
                          locale === lang.code
                            ? "bg-[#EFF6FF] text-[#2563EB] font-medium"
                            : "text-[#172B4D] hover:bg-[#F7F8FA]"
                        )}
                      >
                        <span>{lang.nativeLabel}</span>
                        {locale === lang.code && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <span className="hidden md:inline-block text-xs text-[#6B7280] tabular-nums">
              30 Dec 2026
            </span>
            <Link
              href="/erp/notifications"
              className="relative p-1.5 rounded-lg text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#172B4D]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-[#FACC15]" />
              )}
            </Link>
          </div>
        </header>

        {/* Page Content — RTL applies only to content, never shifting sidebar */}
        <main
          dir={dir}
          className={cn(
            "flex-1 w-full mx-auto min-w-0",
            isFullBleedPage
              ? "p-0 max-w-none"
              : "p-3 sm:p-6 max-w-[1600px] bg-[#F7F8FA]"
          )}
        >
          {children}
        </main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-[#141518]/50 p-4 no-print"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white border border-[#E5E7EB] rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#E5E7EB]">
              <Search className="w-4 h-4 text-[#6B7280]" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Shipment ID, Customer, Vehicle Reg, Invoice, or Order..."
                className="flex-1 text-sm text-[#172B4D] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-[#6B7280] hover:text-[#172B4D]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E7EB]">
              {searchQuery.trim() === "" ? (
                <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                  Type to search across 500 shipments, 100 customers, 50 vehicles, 100 invoices, and orders.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                  No matching records found for &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                searchResults.map((res, idx) => (
                  <button
                    key={`${res.type}-${res.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(res.href);
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-[#F7F8FA] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#172B4D] font-mono">
                        {res.id}
                      </div>
                      <div className="text-xs text-[#4B5563] truncate">
                        {res.label}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB] rounded shrink-0">
                      {res.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
