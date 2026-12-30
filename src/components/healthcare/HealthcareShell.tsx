"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  Ambulance,
  BedDouble,
  Bell,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileBarChart,
  FlaskConical,
  Globe,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Pill,
  Scan,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Sun,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { cn, setCurrencyLocale } from "@/lib/utils";
import { LANGUAGES, useT, type LocaleCode } from "@/lib/i18n";
import type { HospitalRole } from "@/types/healthcare";

interface NavGroup {
  title: string;
  items: { labelKey: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "OVERVIEW",
    items: [{ labelKey: "hcDashboard", href: "/healthcare", icon: LayoutGrid }],
  },
  {
    title: "PATIENT MANAGEMENT",
    items: [
      { labelKey: "hcReg", href: "/healthcare/patients?register=1", icon: Users },
      { labelKey: "hcPatients", href: "/healthcare/patients", icon: Users },
      { labelKey: "hcAppointments", href: "/healthcare/appointments", icon: Calendar },
      { labelKey: "hcOpd", href: "/healthcare/opd", icon: Stethoscope },
      { labelKey: "hcIpd", href: "/healthcare/ipd", icon: ClipboardList },
      { labelKey: "hcEmergency", href: "/healthcare/emergency", icon: Activity },
    ],
  },
  {
    title: "CLINICAL MANAGEMENT",
    items: [
      { labelKey: "hcDoctors", href: "/healthcare/doctors", icon: Stethoscope },
      { labelKey: "hcNursing", href: "/healthcare/nursing", icon: UserCheck },
      { labelKey: "hcDepartments", href: "/healthcare/departments", icon: Building2 },
      { labelKey: "hcDischarge", href: "/healthcare/discharge", icon: ShieldCheck },
    ],
  },
  {
    title: "HOSPITAL OPERATIONS",
    items: [
      { labelKey: "hcBeds", href: "/healthcare/beds", icon: BedDouble },
      { labelKey: "hcOt", href: "/healthcare/ot", icon: Activity },
      { labelKey: "hcAmbulance", href: "/healthcare/ambulance", icon: Ambulance },
    ],
  },
  {
    title: "DIAGNOSTICS & PHARMACY",
    items: [
      { labelKey: "hcLab", href: "/healthcare/laboratory", icon: FlaskConical },
      { labelKey: "hcRadiology", href: "/healthcare/radiology", icon: Scan },
      { labelKey: "hcPharmacy", href: "/healthcare/pharmacy", icon: Pill },
    ],
  },
  {
    title: "FINANCE & ADMIN",
    items: [
      { labelKey: "hcBilling", href: "/healthcare/billing", icon: CreditCard },
      { labelKey: "hcInsurance", href: "/healthcare/insurance", icon: ShieldCheck },
      { labelKey: "hcHr", href: "/healthcare/hr", icon: Users },
      { labelKey: "hcReports", href: "/healthcare/reports", icon: FileBarChart },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { labelKey: "hcSystem", href: "/healthcare/system?tab=settings", icon: Settings },
    ],
  },
];

const PANEL_OPTIONS: { role: HospitalRole; short: string }[] = [
  { role: "Super Administrator", short: "Admin" },
  { role: "Doctor", short: "Doctor" },
  { role: "Receptionist", short: "Reception" },
  { role: "Patient", short: "Patient" },
];

function isRouteAllowedForRole(role: HospitalRole, href: string): boolean {
  if (
    role === "Super Administrator" ||
    role === "Hospital Administrator" ||
    role === "Medical Director"
  ) {
    return true;
  }
  const base = href.split("?")[0];
  if (base === "/healthcare") return true;
  if (role === "Doctor") {
    return ["/healthcare/patients", "/healthcare/appointments", "/healthcare/opd", "/healthcare/ipd", "/healthcare/emergency", "/healthcare/doctors", "/healthcare/ot", "/healthcare/laboratory", "/healthcare/radiology", "/healthcare/discharge", "/healthcare/pharmacy"].some((r) => base.startsWith(r));
  }
  if (role === "Receptionist") {
    return ["/healthcare/patients", "/healthcare/appointments", "/healthcare/opd", "/healthcare/emergency", "/healthcare/billing", "/healthcare/beds"].some((r) => base.startsWith(r));
  }
  if (role === "Patient") {
    return ["/healthcare/appointments", "/healthcare/laboratory", "/healthcare/pharmacy", "/healthcare/billing"].some((r) => base.startsWith(r));
  }
  return true;
}

export function HealthcareShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const settings = useHealthcareStore((s) => s.settings);
  const notifications = useHealthcareStore((s) => s.notifications);
  const patients = useHealthcareStore((s) => s.patients);
  const doctors = useHealthcareStore((s) => s.doctors);
  const admissions = useHealthcareStore((s) => s.admissions);
  const medicines = useHealthcareStore((s) => s.medicines);
  const setActiveRole = useHealthcareStore((s) => s.setActiveRole);
  const setLanguage = useHealthcareStore((s) => s.setLanguage);
  const toasts = useHealthcareStore((s) => s.toasts);
  const dismissToast = useHealthcareStore((s) => s.dismissToast);
  const addToast = useHealthcareStore((s) => s.addToast);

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
    if (!mounted || typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [mounted, darkMode]);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next);
      document.documentElement.dataset.theme = next ? "dark" : "light";
    }
  };

  const locale: LocaleCode = mounted ? (settings.language ?? "en") : "en";
  setCurrencyLocale(locale);
  const t = useT(locale);
  const dir = LANGUAGES.find((l) => l.code === locale)?.dir ?? "ltr";

  const activeRole: HospitalRole = mounted ? settings.activeRole : "Super Administrator";
  const unreadCount = mounted ? notifications.filter((n) => !n.read).length : 0;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const res: { type: string; id: string; label: string; href: string }[] = [];

    if (activeRole !== "Patient") {
      patients
        .filter((p) => p.fullName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
        .slice(0, 5)
        .forEach((p) =>
          res.push({
            type: "Patient",
            id: p.id,
            label: `${p.fullName} · ${p.primaryDepartment}`,
            href: `/healthcare/patients/${p.id}`,
          })
        );
    }

    doctors
      .filter((d) => d.fullName.toLowerCase().includes(q) || d.department.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((d) =>
        res.push({
          type: "Doctor",
          id: d.id,
          label: `${d.fullName} (${d.department})`,
          href: activeRole === "Patient" ? "/healthcare/appointments" : "/healthcare/doctors",
        })
      );

    if (activeRole === "Super Administrator" || activeRole === "Doctor") {
      admissions
        .filter((a) => a.id.toLowerCase().includes(q) || a.patientName.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((a) =>
          res.push({
            type: "Admission",
            id: a.id,
            label: `${a.patientName} — ${a.bedNumber ?? a.ward}`,
            href: "/healthcare/ipd",
          })
        );
    }

    if (activeRole !== "Patient") {
      medicines
        .filter((m) => m.name.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((m) =>
          res.push({
            type: "Medicine",
            id: m.id,
            label: `${m.name} (Stock: ${m.stock})`,
            href: "/healthcare/pharmacy",
          })
        );
    }

    return res;
  }, [searchQuery, activeRole, patients, doctors, admissions, medicines]);

  const handleSelectPanel = (role: HospitalRole) => {
    setActiveRole(role);
    addToast({ title: `${role} Panel`, variant: "info" });
    if (!isRouteAllowedForRole(role, pathname)) {
      router.push("/healthcare");
    }
  };

  const sidebarContent = (isDrawer = false) => {
    const showLabels = isDrawer || expanded;
    return (
      <div className="flex flex-col h-full bg-[#0D0E12] text-[#9CA3AF] select-none">
        {/* Top Brand Logo */}
        <div className="h-16 px-3.5 flex items-center justify-between border-b border-[#1D1F27]">
          <Link href="/healthcare" className="flex items-center min-w-0">
            {showLabels ? (
              <div className="bg-[#FFFFFF] rounded-lg px-2.5 py-1 flex items-center">
                <img
                  src="/images/city-hospital-logo.png"
                  alt="City Hospital"
                  className="h-7 w-auto object-contain"
                />
              </div>
            ) : (
              <span className="h-9 w-9 shrink-0 rounded-xl bg-[#FFFFFF] text-[#0D0E12] flex items-center justify-center font-bold text-sm tracking-tight">
                CH
              </span>
            )}
          </Link>
          {!isDrawer && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-[#6B7280] hover:text-white p-1 cursor-pointer"
              title={expanded ? "Collapse sidebar" : "Expand sidebar"}
            >
              <ChevronRight className={cn("w-4 h-4 transition-transform", expanded && "rotate-180")} />
            </button>
          )}
          {isDrawer && (
            <button type="button" onClick={() => setMobileOpen(false)} className="text-[#9CA3AF] hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-2.5 py-3 space-y-3">
          {NAV_GROUPS.map((group) => {
            const allowedItems = group.items.filter((item) =>
              isRouteAllowedForRole(activeRole, item.href)
            );
            if (allowedItems.length === 0) return null;
            return (
              <div key={group.title}>
                {showLabels && (
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
                    {group.title}
                  </div>
                )}
                <ul className="space-y-1">
                  {allowedItems.map((item) => {
                    const [base, query] = item.href.split("?");
                    let active = false;
                    if (query) {
                      const [qk, qv] = query.split("=");
                      active = pathname === base && searchParams.get(qk) === qv;
                    } else if (base === "/healthcare") {
                      active = pathname === "/healthcare";
                    } else if (base === "/healthcare/patients") {
                      active = pathname === base && searchParams.get("register") !== "1";
                    } else {
                      active = pathname === base;
                    }
                    const Icon = item.icon;
                    const label = t(item.labelKey);
                    return (
                      <li key={item.labelKey}>
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          title={!showLabels ? label : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl transition-colors",
                            showLabels ? "px-2.5 py-2 text-[12.5px]" : "h-10 w-10 mx-auto justify-center",
                            active
                              ? "bg-[#FFFFFF] text-[#0D0E12] dark:bg-[#2563EB] dark:text-white font-semibold"
                              : "text-[#9CA3AF] hover:bg-[#191B22] hover:text-white"
                          )}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          {showLabels && <span className="truncate">{label}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Bottom Panel Toggle (Admin / Doctor / Reception / Patient) */}
        <div className="p-2.5 border-t border-[#1D1F27] space-y-2">
          {showLabels ? (
            <div className="grid grid-cols-2 gap-1 bg-[#16181F] p-1 rounded-xl border border-[#232630]">
              {PANEL_OPTIONS.map((opt) => (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => {
                    handleSelectPanel(opt.role);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors cursor-pointer truncate",
                    activeRole === opt.role
                      ? "bg-[#FFFFFF] text-[#0D0E12] dark:bg-[#2563EB] dark:text-white font-semibold"
                      : "text-[#9CA3AF] hover:text-white"
                  )}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                const idx = PANEL_OPTIONS.findIndex((p) => p.role === activeRole);
                const next = PANEL_OPTIONS[(idx + 1) % PANEL_OPTIONS.length];
                handleSelectPanel(next.role);
              }}
              title={`Panel: ${activeRole} (Click to switch)`}
              className="h-9 w-10 mx-auto rounded-xl bg-[#191B22] border border-[#2A2D38] text-white text-[10px] font-semibold flex items-center justify-center hover:border-white cursor-pointer"
            >
              {PANEL_OPTIONS.find((p) => p.role === activeRole)?.short.slice(0, 3).toUpperCase() ?? "ADM"}
            </button>
          )}

          <Link
            href="/"
            title="Home"
            className={cn(
              "flex items-center gap-2.5 rounded-xl text-[#9CA3AF] hover:bg-[#191B22] hover:text-white transition-colors",
              showLabels ? "px-2.5 py-2 text-xs" : "h-9 w-10 mx-auto justify-center"
            )}
          >
            <Home className="w-4 h-4 shrink-0" />
            {showLabels && <span>Home</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div dir="ltr" className="min-h-screen flex bg-[#F5F6FA] text-[#172B4D]">
      {/* Desktop Dark Icon Rail — always stays on the left */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen no-print transition-all duration-150",
          expanded ? "w-60" : "w-[68px]"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-[#0D0E12]/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] h-full z-10">{sidebarContent(true)}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (No Mail button, No Dr. Siddharth profile button) */}
        <header className="h-16 bg-[#F5F6FA] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30 no-print">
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
              className="flex items-center gap-2 h-9 sm:h-10 px-3 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#172B4D] min-w-0 flex-1 max-w-[200px] sm:max-w-xs justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Search className="w-3.5 h-3.5 shrink-0 text-[#9CA3AF]" />
                <span className="truncate">{t("search")}</span>
              </span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-[#F7F8FA] border border-[#E5E7EB] rounded">
                ⌘K
              </kbd>
            </button>

            {/* Quick Panel Toggle Pill in Top Bar for Mobile & Desktop */}
            <div className="hidden md:flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-xl p-1">
              {PANEL_OPTIONS.map((opt) => (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => handleSelectPanel(opt.role)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer",
                    activeRole === opt.role
                      ? "bg-[#0D0E12] text-white dark:bg-[#2563EB] dark:text-white"
                      : "text-[#6B7280] hover:text-[#172B4D]"
                  )}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Multilingual Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F7F8FA] text-xs text-[#172B4D] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                <span className="hidden sm:inline">{LANGUAGES.find((l) => l.code === locale)?.nativeLabel ?? "English"}</span>
                <span className="sm:hidden uppercase text-[11px] font-medium">{locale}</span>
              </button>
              {langMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangMenuOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-36 z-50 bg-white border border-[#E5E7EB] rounded-xl shadow-md py-1">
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

            {/* Sun / Pill / Moon Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex items-center gap-1.5 cursor-pointer"
              aria-label="Toggle Light/Dark Mode"
            >
              <Sun className={cn("w-4 h-4 hidden sm:block", !darkMode ? "text-[#172B4D]" : "text-[#9CA3AF]")} />
              <div className="w-10 h-5 rounded-full bg-[#E9D5FF] dark:bg-[#2563EB] p-0.5 flex items-center transition-colors">
                <div
                  className={cn(
                    "h-4 w-4 rounded-full bg-[#FFFFFF] shadow-xs transition-transform",
                    darkMode ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </div>
              <Moon className={cn("w-4 h-4 hidden sm:block", darkMode ? "text-[#172B4D]" : "text-[#9CA3AF]")} />
            </button>

            <Link
              href="/healthcare/system?tab=notifications"
              className="relative h-9 w-9 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#172B4D]"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#DC2626]" />
              )}
            </Link>
          </div>
        </header>

        <main dir={dir} className="flex-1 px-3 sm:px-6 pb-6 max-w-[1600px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-[#0D0E12]/50 p-4 no-print"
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
                placeholder="Search by Patient Name/ID, Doctor, Admission, or Medicine..."
                className="flex-1 text-sm text-[#172B4D] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-xs text-[#6B7280]">
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E7EB]">
              {searchQuery.trim() === "" ? (
                <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                  Search across 500 patients, 35 doctors, 200 admissions, and 200 medicines.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                  No matching hospital records found.
                </div>
              ) : (
                searchResults.map((r, i) => (
                  <button
                    key={`${r.type}-${r.id}-${i}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(r.href);
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-[#F7F8FA] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-[#172B4D]">{r.id}</div>
                      <div className="text-xs text-[#4B5563] truncate">{r.label}</div>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB] rounded shrink-0">
                      {r.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)] no-print">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E5E7EB] border-l-4 border-l-[#2563EB] rounded-xl shadow-md px-3.5 py-2.5 flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#172B4D]">{t.title}</div>
                {t.description && <div className="text-[11px] text-[#6B7280] mt-0.5">{t.description}</div>}
              </div>
              <button type="button" onClick={() => dismissToast(t.id)} className="text-[#9CA3AF] hover:text-[#172B4D]">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
