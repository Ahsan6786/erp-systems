"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Megaphone,
  MessageSquare,
  UserCheck,
  Users,
} from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { formatDateReadable, formatInr } from "@/lib/peoplehub-utils";

const RING_COLORS = ["#2563EB", "#10B981", "#F59E0B", "#7C9EE8", "#C4B5FD", "#64748B"];

export default function PeopleHubDashboardPage() {
  const {
    mounted,
    session,
    employees,
    departments,
    attendance,
    leaves,
    payslips,
    requests,
    announcements,
    holidays,
  } = usePeopleHub();

  const [selectedDay, setSelectedDay] = useState(30);
  const role = session?.role ?? "Super Admin";
  const currentEmployee = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  // Admin / HR Metrics
  const adminStats = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((e) => e.employmentStatus === "Active").length;
    const inactive = total - active;
    const latestDate = "2026-12-30";
    const todayAtt = attendance.filter((a) => a.date === latestDate);
    const presentToday = todayAtt.filter(
      (a) => a.status === "Present" || a.status === "Late" || a.status === "Half Day"
    ).length;
    const onLeaveToday = todayAtt.filter((a) => a.status === "On Leave").length;
    const pendingLeaves = leaves.filter((l) => l.status === "Pending");
    const openRequests = requests.filter((r) => r.status === "Open" || r.status === "In Progress");
    const attendanceRate = total > 0 ? Math.round((presentToday / Math.max(active, 1)) * 100) : 0;

    const deptCounts = departments.map((d) => ({
      name: d.code,
      fullName: d.name,
      count: employees.filter((e) => e.department === d.name).length,
    }));

    const growthBuckets = [
      { period: "2022", employees: employees.filter((e) => e.joiningDate <= "2022-12-31").length },
      { period: "2023", employees: employees.filter((e) => e.joiningDate <= "2023-12-31").length },
      { period: "2024", employees: employees.filter((e) => e.joiningDate <= "2024-12-31").length },
      { period: "2025", employees: employees.filter((e) => e.joiningDate <= "2025-12-31").length },
      { period: "2026", employees: total },
    ];

    const ringData = [
      { name: "Present", value: Math.max(presentToday, 1), color: "#2563EB" },
      { name: "On Leave", value: Math.max(onLeaveToday, 1), color: "#F59E0B" },
      { name: "Inactive", value: Math.max(inactive, 1), color: "#CBD5E1" },
    ];

    return {
      total,
      active,
      inactive,
      deptCount: departments.length,
      presentToday,
      onLeaveToday,
      attendanceRate,
      pendingLeaves,
      openRequests,
      deptCounts,
      growthBuckets,
      ringData,
    };
  }, [employees, departments, attendance, leaves, requests]);

  // Employee Self-Service Metrics
  const empStats = useMemo(() => {
    if (!currentEmployee) return null;
    const myAtt = attendance.filter((a) => a.employeeId === currentEmployee.id);
    const presentDays = myAtt.filter(
      (a) => a.status === "Present" || a.status === "Late" || a.status === "Half Day"
    ).length;
    const totalHours = myAtt.reduce((sum, a) => sum + (a.workingHours || 0), 0);
    const myLeaves = leaves.filter((l) => l.employeeId === currentEmployee.id);
    const pendingLeaves = myLeaves.filter((l) => l.status === "Pending").length;
    const totalLeaveBalance =
      (currentEmployee.leaveBalances["Casual Leave"] ?? 0) +
      (currentEmployee.leaveBalances["Sick Leave"] ?? 0) +
      (currentEmployee.leaveBalances["Earned Leave"] ?? 0);
    const myPayslips = payslips
      .filter((p) => p.employeeId === currentEmployee.id)
      .sort((a, b) => b.month.localeCompare(a.month));
    const latestPayslip = myPayslips[0];
    const myRequests = requests.filter((r) => r.employeeId === currentEmployee.id);

    const recentHoursChart = myAtt
      .filter((a) => a.workingHours > 0)
      .slice(-10)
      .map((a) => ({
        date: a.date.slice(5),
        hours: a.workingHours,
      }));

    const ringData = [
      { name: "Casual", value: currentEmployee.leaveBalances["Casual Leave"] ?? 0, color: "#2563EB" },
      { name: "Sick", value: currentEmployee.leaveBalances["Sick Leave"] ?? 0, color: "#10B981" },
      { name: "Earned", value: currentEmployee.leaveBalances["Earned Leave"] ?? 0, color: "#C4B5FD" },
    ];

    return {
      presentDays,
      totalHours: totalHours.toFixed(1),
      pendingLeaves,
      totalLeaveBalance,
      latestPayslip,
      myLeaves,
      myRequests,
      recentHoursChart,
      ringData,
    };
  }, [currentEmployee, attendance, leaves, payslips, requests]);

  const upcomingHolidays = useMemo(
    () => holidays.filter((h) => h.date >= "2026-12-01").slice(0, 5),
    [holidays]
  );

  // December 2026 Mini-Calendar Grid (shared Healthcare ERP signature right panel)
  const calendarWeeks = [
    [30, 1, 2, 3, 4, 5, 6],
    [7, 8, 9, 10, 11, 12, 13],
    [14, 15, 16, 17, 18, 19, 20],
    [21, 22, 23, 24, 25, 26, 27],
    [28, 29, 30, 31, 1, 2, 3],
  ];

  if (!mounted) {
    return <div className="p-6 text-xs text-[#6B7280]">Loading PeopleHub...</div>;
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left Main Column (Healthcare + Logistics Hybrid Layout) */}
      <div className="xl:col-span-9 space-y-5">
        {role === "Employee" && currentEmployee && empStats ? (
          <>
            {/* Welcome Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-xl bg-[#0D0E12] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                  {currentEmployee.profilePhoto}
                </div>
                <div>
                  <div className="text-[11px] font-medium text-[#2563EB]">
                    Welcome back, {currentEmployee.fullName}
                  </div>
                  <h1 className="text-base font-semibold text-[#172B4D]">
                    {currentEmployee.designation} · {currentEmployee.department}
                  </h1>
                  <div className="text-[11px] text-[#6B7280]">
                    {currentEmployee.id} · Manager: {currentEmployee.reportingManager}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/peoplehub/leaves"
                  className="h-8 px-3 rounded-lg bg-[#2563EB] text-white text-xs font-medium inline-flex items-center gap-1.5"
                >
                  Apply Leave
                </Link>
                <Link
                  href="/peoplehub/attendance"
                  className="h-8 px-3 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#172B4D] inline-flex items-center gap-1.5"
                >
                  Check In / Out
                </Link>
              </div>
            </div>

            {/* Healthcare-style KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                    <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                      <Clock className="w-3.5 h-3.5" />
                    </span>
                    Attendance This Month
                  </div>
                  <Link href="/peoplehub/attendance" className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">{empStats.presentDays} Days</div>
                  <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-semibold">
                    {empStats.totalHours} hrs
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#9CA3AF]">Logged working hours this cycle</p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                    <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                      <CalendarDays className="w-3.5 h-3.5" />
                    </span>
                    Leave Balance
                  </div>
                  <Link href="/peoplehub/leaves" className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">{empStats.totalLeaveBalance} Days</div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold">
                    {empStats.pendingLeaves} pending
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#9CA3AF]">Casual, Sick &amp; Earned Leave combined</p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                    <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                      <CreditCard className="w-3.5 h-3.5" />
                    </span>
                    Latest Payslip
                  </div>
                  <Link href="/peoplehub/payroll" className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">
                    {empStats.latestPayslip ? formatInr(empStats.latestPayslip.netSalary) : "—"}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-semibold">
                    Paid
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#9CA3AF]">{empStats.latestPayslip?.monthLabel ?? "No payslip"}</p>
              </div>
            </div>

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: "Apply Leave", href: "/peoplehub/leaves", icon: CalendarDays },
                { label: "Attendance", href: "/peoplehub/attendance", icon: Clock },
                { label: "Payslips", href: "/peoplehub/payroll", icon: CreditCard },
                { label: "My Profile", href: "/peoplehub/profile", icon: UserCheck },
                { label: "HR Request", href: "/peoplehub/requests", icon: MessageSquare },
                { label: "Documents", href: "/peoplehub/documents", icon: FileText },
              ].map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className="bg-white border border-[#E5E7EB] hover:border-[#2563EB] rounded-xl p-3 flex items-center gap-2 text-xs font-medium text-[#172B4D] transition-colors"
                >
                  <q.icon className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span className="truncate">{q.label}</span>
                </Link>
              ))}
            </div>

            {/* Charts Row: Hours Bar + Leave Balance Ring */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#172B4D]">Working Hours Summary</h2>
                    <p className="text-[11px] text-[#9CA3AF]">Daily logged hours this month</p>
                  </div>
                  <Link href="/peoplehub/attendance" className="text-xs text-[#2563EB] hover:underline">
                    Full Log
                  </Link>
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={empStats.recentHoursChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6B7280" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} />
                      <Tooltip />
                      <Bar dataKey="hours" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#172B4D]">Leave Mix</h2>
                  <span className="text-[11px] text-[#6B7280]">Days</span>
                </div>
                <div className="h-36 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={empStats.ringData} dataKey="value" innerRadius={42} outerRadius={58} paddingAngle={3}>
                        {empStats.ringData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-lg font-semibold text-[#172B4D] tabular-nums">{empStats.totalLeaveBalance}</span>
                    <span className="text-[10px] text-[#9CA3AF]">Available</span>
                  </div>
                </div>
                <div className="space-y-1 text-[11px] text-[#4B5563]">
                  {empStats.ringData.map((d) => (
                    <div key={d.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-semibold tabular-nums">{d.value}d</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* ADMIN / HR HYBRID OVERVIEW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                    <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                      <Users className="w-3.5 h-3.5" />
                    </span>
                    Total Workforce
                  </div>
                  <Link href="/peoplehub/employees" className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">{adminStats.total}</div>
                  <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-semibold">
                    {adminStats.active} Active
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#9CA3AF]">
                  {adminStats.deptCount} departments · {adminStats.inactive} inactive
                </p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                    <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                      <Clock className="w-3.5 h-3.5" />
                    </span>
                    Present Today
                  </div>
                  <Link href="/peoplehub/attendance" className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">{adminStats.presentToday}</div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold">
                    {adminStats.attendanceRate}% Rate
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#9CA3AF]">
                  {adminStats.onLeaveToday} on approved leave today
                </p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                    <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                      <MessageSquare className="w-3.5 h-3.5" />
                    </span>
                    Pending Actions
                  </div>
                  <Link href="/peoplehub/leaves" className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-lg font-semibold text-[#172B4D] tabular-nums">{adminStats.pendingLeaves.length}</div>
                    <div className="text-[10px] text-[#9CA3AF]">Leave Approvals</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-[#172B4D] tabular-nums">{adminStats.openRequests.length}</div>
                    <div className="text-[10px] text-[#9CA3AF]">Open HR Tickets</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hybrid Charts: Employee Growth Bar + Workforce Ring */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#172B4D]">Workforce &amp; Department Growth</h2>
                    <p className="text-[11px] text-[#9CA3AF]">Cumulative headcount by joining year</p>
                  </div>
                  <Link href="/peoplehub/reports" className="text-xs text-[#2563EB] hover:underline">
                    Reports
                  </Link>
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={adminStats.growthBuckets}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#6B7280" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} />
                      <Tooltip />
                      <Bar dataKey="employees" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Logistics-style Ring Summary */}
              <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#172B4D]">Attendance Ring</h2>
                  <span className="px-2 py-0.5 rounded-lg border border-[#E5E7EB] text-[10px] text-[#6B7280]">
                    Today
                  </span>
                </div>
                <div className="h-36 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={adminStats.ringData} dataKey="value" innerRadius={42} outerRadius={58} paddingAngle={3}>
                        {adminStats.ringData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-lg font-semibold text-[#172B4D] tabular-nums">
                      {adminStats.attendanceRate}%
                    </span>
                    <span className="text-[10px] text-[#9CA3AF]">Present</span>
                  </div>
                </div>
                <div className="space-y-1 text-[11px] text-[#4B5563]">
                  {adminStats.deptCounts.slice(0, 3).map((d, idx) => (
                    <div key={d.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: RING_COLORS[idx] }} />
                        {d.fullName}
                      </span>
                      <span className="font-semibold tabular-nums">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Bottom Hybrid Table: Recent Leave & HR Activity */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#172B4D]">
              {role === "Employee" ? "My Recent Requests & Leaves" : "Recent Leave & HR Requests"}
            </h2>
            <Link href="/peoplehub/leaves" className="text-xs text-[#2563EB] hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#9CA3AF] text-[10px] uppercase">
                  <th className="px-4 py-2.5 font-medium">Employee</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Period / Info</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {(role === "Employee" && empStats ? empStats.myLeaves : leaves).slice(0, 4).map((l) => (
                  <tr key={l.id} className="hover:bg-[#F7F8FA]">
                    <td className="px-4 py-2.5 font-semibold text-[#172B4D]">{l.employeeName}</td>
                    <td className="px-4 py-2.5 text-[#4B5563]">{l.leaveType}</td>
                    <td className="px-4 py-2.5 text-[#6B7280] tabular-nums">
                      {formatDateReadable(l.startDate)} ({l.days}d)
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                          l.status === "Approved"
                            ? "bg-[#ECFDF5] text-[#059669]"
                            : l.status === "Pending"
                            ? "bg-[#FFFBEB] text-[#D97706]"
                            : "bg-[#F3F4F6] text-[#4B5563]"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Dark Panel (Healthcare ERP signature Schedule + Holidays & Announcements) */}
      <aside className="xl:col-span-3 bg-[#0D0E12] text-white rounded-2xl p-4 space-y-5">
        {/* Mini Calendar */}
        <div className="bg-white text-[#172B4D] rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold">Schedule</h3>
            <div className="flex items-center gap-1.5 text-xs text-[#4B5563]">
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="font-medium text-[#172B4D]">December</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[#9CA3AF] mb-1.5">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <div key={i}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
            {calendarWeeks.flat().map((day, idx) => {
              const isSelected = day === selectedDay && idx > 0 && idx < 32;
              const isMuted = (idx === 0 && day === 30) || (idx >= 32 && day <= 3);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => !isMuted && setSelectedDay(day)}
                  className={`h-6 w-6 mx-auto rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#2563EB] text-white font-semibold"
                      : isMuted
                      ? "text-[#D1D5DB]"
                      : "text-[#172B4D] hover:bg-[#F3F4F6]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upcoming Holidays */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold text-white">Upcoming Holidays</h3>
            <Link href="/peoplehub/holidays" className="text-[11px] text-[#7C9EE8] hover:underline">
              All
            </Link>
          </div>
          <div className="space-y-2.5">
            {upcomingHolidays.slice(0, 3).map((h) => (
              <div key={h.id} className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-medium text-white truncate">{h.name}</div>
                  <div className="text-[10px] text-[#9CA3AF]">{h.category}</div>
                </div>
                <span className="text-[10.5px] text-[#7C9EE8] shrink-0 tabular-nums">
                  {formatDateReadable(h.date)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}
        <div className="pt-3 border-t border-[#1D1F27]">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-[#7C9EE8]" />
              Announcements
            </h3>
            <Link href="/peoplehub/announcements" className="text-[11px] text-[#7C9EE8] hover:underline">
              View
            </Link>
          </div>
          <div className="space-y-2.5">
            {announcements.slice(0, 3).map((a) => (
              <div key={a.id} className="p-2.5 rounded-xl bg-[#16181F] border border-[#232630]">
                <div className="text-[10px] text-[#7C9EE8] font-medium">{a.category}</div>
                <div className="text-xs font-medium text-white mt-0.5 line-clamp-2">{a.title}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
