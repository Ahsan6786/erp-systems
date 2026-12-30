"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Printer } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { exportCsv, formatInr, showPeopleHubToast } from "@/lib/peoplehub-utils";

type ReportType = "employee" | "attendance" | "leave" | "payroll" | "department" | "requests";

export default function ReportsPage() {
  const {
    mounted,
    employees,
    departments,
    attendance,
    leaves,
    payslips,
    requests,
  } = usePeopleHub();

  const [reportType, setReportType] = useState<ReportType>("employee");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("2026-01-01");
  const [dateTo, setDateTo] = useState("2027-12-31");

  const reportData = useMemo(() => {
    if (reportType === "employee") {
      const rows = employees.filter(
        (e) =>
          (deptFilter === "All" || e.department === deptFilter) &&
          (statusFilter === "All" || e.employmentStatus === statusFilter)
      );
      const chart = departments.map((d) => ({
        name: d.code,
        value: rows.filter((e) => e.department === d.name).length,
      }));
      return {
        title: "Employee Report",
        headers: ["ID", "Name", "Department", "Designation", "Type", "Location", "Status"],
        rows: rows.map((e) => [
          e.id,
          e.fullName,
          e.department,
          e.designation,
          e.employmentType,
          e.workLocation,
          e.employmentStatus,
        ]),
        chart,
      };
    }

    if (reportType === "attendance") {
      const rows = attendance.filter(
        (a) =>
          a.date >= dateFrom &&
          a.date <= dateTo &&
          (deptFilter === "All" || a.department === deptFilter) &&
          (statusFilter === "All" || a.status === statusFilter)
      );
      const chart = ["Present", "Late", "Half Day", "On Leave"].map((st) => ({
        name: st,
        value: rows.filter((r) => r.status === st).length,
      }));
      return {
        title: "Attendance Report",
        headers: ["Date", "Employee", "Department", "Check In", "Check Out", "Hours", "Status"],
        rows: rows.slice(0, 100).map((r) => [
          r.date,
          r.employeeName,
          r.department,
          r.checkIn ?? "—",
          r.checkOut ?? "—",
          r.workingHours,
          r.status,
        ]),
        chart,
      };
    }

    if (reportType === "leave") {
      const rows = leaves.filter(
        (l) =>
          l.startDate >= dateFrom &&
          l.startDate <= dateTo &&
          (deptFilter === "All" || l.department === deptFilter) &&
          (statusFilter === "All" || l.status === statusFilter)
      );
      const chart = ["Pending", "Approved", "Rejected", "Cancelled"].map((st) => ({
        name: st,
        value: rows.filter((l) => l.status === st).length,
      }));
      return {
        title: "Leave Report",
        headers: ["ID", "Employee", "Department", "Type", "Start", "End", "Days", "Status"],
        rows: rows.map((l) => [
          l.id,
          l.employeeName,
          l.department,
          l.leaveType,
          l.startDate,
          l.endDate,
          l.days,
          l.status,
        ]),
        chart,
      };
    }

    if (reportType === "payroll") {
      const rows = payslips.filter(
        (p) => deptFilter === "All" || p.department === deptFilter
      );
      const byMonth = Array.from(new Set(rows.map((p) => p.month))).sort();
      const chart = byMonth.map((m) => ({
        name: m,
        value: rows
          .filter((p) => p.month === m)
          .reduce((s, p) => s + p.netSalary, 0),
      }));
      return {
        title: "Payroll Summary Report",
        headers: ["Month", "Employee", "Department", "Gross", "Deductions", "Net Pay", "Status"],
        rows: rows.map((p) => [
          p.monthLabel,
          p.employeeName,
          p.department,
          formatInr(p.grossSalary),
          formatInr(p.totalDeductions),
          formatInr(p.netSalary),
          p.status,
        ]),
        chart,
      };
    }

    if (reportType === "department") {
      const chart = departments.map((d) => ({
        name: d.code,
        value: employees.filter((e) => e.department === d.name).length,
      }));
      return {
        title: "Department Report",
        headers: ["Code", "Department", "Head", "Total Employees", "Active Employees"],
        rows: departments.map((d) => [
          d.code,
          d.name,
          d.headName ?? "Unassigned",
          employees.filter((e) => e.department === d.name).length,
          employees.filter((e) => e.department === d.name && e.employmentStatus === "Active").length,
        ]),
        chart,
      };
    }

    const rows = requests.filter(
      (r) =>
        (deptFilter === "All" || r.department === deptFilter) &&
        (statusFilter === "All" || r.status === statusFilter)
    );
    const chart = ["Open", "In Progress", "Waiting for Employee", "Resolved", "Closed"].map((st) => ({
      name: st,
      value: rows.filter((r) => r.status === st).length,
    }));
    return {
      title: "HR Requests Report",
      headers: ["ID", "Employee", "Department", "Category", "Priority", "Status"],
      rows: rows.map((r) => [r.id, r.employeeName, r.department, r.category, r.priority, r.status]),
      chart,
    };
  }, [reportType, employees, departments, attendance, leaves, payslips, requests, deptFilter, statusFilter, dateFrom, dateTo]);

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading reports...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Reports &amp; Analytics</h1>
          <p className="text-xs text-slate-500">Real-time workforce, attendance, payroll, and HR ticket analytics</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              exportCsv(`peoplehub-${reportType}-report.csv`, reportData.headers, reportData.rows);
              showPeopleHubToast(`Exported ${reportData.title} CSV`);
            }}
            className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Report Selector & Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap gap-2.5 no-print">
        <select
          value={reportType}
          onChange={(e) => {
            setReportType(e.target.value as ReportType);
            setStatusFilter("All");
          }}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white font-medium"
        >
          <option value="employee">Employee Report</option>
          <option value="attendance">Attendance Report</option>
          <option value="leave">Leave Report</option>
          <option value="payroll">Payroll Summary</option>
          <option value="department">Department Report</option>
          <option value="requests">HR Requests Report</option>
        </select>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
        />
      </div>

      {/* Chart */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">{reportData.title}</h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportData.chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
              {reportData.headers.map((h) => (
                <th key={h} className="py-3 px-4 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {reportData.rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="py-2.5 px-4 tabular-nums">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
