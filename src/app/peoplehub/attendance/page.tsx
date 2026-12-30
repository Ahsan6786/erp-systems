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
import { Clock, Download, Plus, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  addAttendance,
  checkInEmployee,
  checkOutEmployee,
  updateAttendance,
} from "@/lib/storage/attendance";
import { exportCsv, formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { AttendanceRecord, AttendanceStatus } from "@/types/peoplehub";

const TODAY_STR = "2026-12-30";

export default function AttendancePage() {
  const { mounted, session, employees, departments, attendance } = usePeopleHub();
  const role = session?.role ?? "Super Admin";
  const isHrOrAdmin = role === "Super Admin" || role === "HR Manager";

  const [empFilter, setEmpFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewTab, setViewTab] = useState<"table" | "calendar">("table");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);

  const [formEmpId, setFormEmpId] = useState("EMP-1003");
  const [formDate, setFormDate] = useState(TODAY_STR);
  const [formCheckIn, setFormCheckIn] = useState("09:30");
  const [formCheckOut, setFormCheckOut] = useState("18:30");
  const [formStatus, setFormStatus] = useState<AttendanceStatus>("Present");
  const [formNotes, setFormNotes] = useState("");

  const currentEmp = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  const todayRecord = useMemo(
    () =>
      currentEmp
        ? attendance.find((a) => a.employeeId === currentEmp.id && a.date === TODAY_STR)
        : undefined,
    [attendance, currentEmp]
  );

  const scopedRecords = useMemo(() => {
    return attendance
      .filter((a) => {
        if (!isHrOrAdmin && currentEmp && a.employeeId !== currentEmp.id) return false;
        if (isHrOrAdmin && empFilter !== "All" && a.employeeId !== empFilter) return false;
        if (isHrOrAdmin && deptFilter !== "All" && a.department !== deptFilter) return false;
        if (statusFilter !== "All" && a.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, isHrOrAdmin, currentEmp, empFilter, deptFilter, statusFilter]);

  const summary = useMemo(() => {
    const present = scopedRecords.filter((r) => r.status === "Present").length;
    const late = scopedRecords.filter((r) => r.status === "Late").length;
    const halfDay = scopedRecords.filter((r) => r.status === "Half Day").length;
    const absentOrLeave = scopedRecords.filter(
      (r) => r.status === "Absent" || r.status === "On Leave"
    ).length;
    const totalHours = scopedRecords.reduce((s, r) => s + (r.workingHours || 0), 0);
    return { present, late, halfDay, absentOrLeave, totalHours: totalHours.toFixed(1) };
  }, [scopedRecords]);

  const hoursChartData = useMemo(() => {
    const byDate = new Map<string, number>();
    scopedRecords
      .filter((r) => r.workingHours > 0)
      .slice(0, 60)
      .forEach((r) => {
        byDate.set(r.date, Number(((byDate.get(r.date) ?? 0) + r.workingHours).toFixed(1)));
      });
    return Array.from(byDate.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-12)
      .map(([date, hours]) => ({ date: date.slice(5), hours }));
  }, [scopedRecords]);

  const calendarDays = useMemo(() => {
    const targetEmpId = isHrOrAdmin && empFilter !== "All" ? empFilter : currentEmp?.id;
    return Array.from({ length: 31 }, (_, i) => {
      const day = i + 1;
      const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
      const rec = attendance.find((a) => a.employeeId === targetEmpId && a.date === dateStr);
      return { day, dateStr, rec };
    });
  }, [attendance, isHrOrAdmin, empFilter, currentEmp?.id]);

  const handleCheckIn = () => {
    if (!currentEmp) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    checkInEmployee(currentEmp.id, currentEmp.fullName, currentEmp.department, TODAY_STR, timeStr);
    showPeopleHubToast(`Checked in at ${timeStr}`);
  };

  const handleCheckOut = () => {
    if (!currentEmp) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    checkOutEmployee(currentEmp.id, TODAY_STR, timeStr);
    showPeopleHubToast(`Checked out at ${timeStr}`);
  };

  const openAddModal = () => {
    setEditing(null);
    setFormEmpId(employees[0]?.id ?? "EMP-1003");
    setFormDate(TODAY_STR);
    setFormCheckIn("09:30");
    setFormCheckOut("18:30");
    setFormStatus("Present");
    setFormNotes("");
    setModalOpen(true);
  };

  const openEditModal = (rec: AttendanceRecord) => {
    setEditing(rec);
    setFormEmpId(rec.employeeId);
    setFormDate(rec.date);
    setFormCheckIn(rec.checkIn ?? "09:30");
    setFormCheckOut(rec.checkOut ?? "18:30");
    setFormStatus(rec.status);
    setFormNotes(rec.notes ?? "");
    setModalOpen(true);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === formEmpId);
    if (!emp) return;
    const [inH, inM] = formCheckIn.split(":").map(Number);
    const [outH, outM] = formCheckOut.split(":").map(Number);
    const hrs =
      formStatus === "Present" || formStatus === "Late" || formStatus === "Half Day"
        ? Math.max(0, Number(((outH * 60 + outM - (inH * 60 + inM)) / 60).toFixed(2)))
        : 0;

    if (editing) {
      updateAttendance(editing.id, {
        date: formDate,
        checkIn: formCheckIn,
        checkOut: formCheckOut,
        workingHours: hrs,
        status: formStatus,
        notes: formNotes,
      });
      showPeopleHubToast("Attendance record updated");
    } else {
      addAttendance({
        employeeId: emp.id,
        employeeName: emp.fullName,
        department: emp.department,
        date: formDate,
        checkIn: formCheckIn,
        checkOut: formCheckOut,
        workingHours: hrs,
        status: formStatus,
        notes: formNotes,
      });
      showPeopleHubToast("Attendance record added");
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    exportCsv(
      "peoplehub-attendance.csv",
      ["Date", "Employee ID", "Employee Name", "Department", "Check In", "Check Out", "Hours", "Status"],
      scopedRecords.map((r) => [
        r.date,
        r.employeeId,
        r.employeeName,
        r.department,
        r.checkIn ?? "",
        r.checkOut ?? "",
        r.workingHours,
        r.status,
      ])
    );
    showPeopleHubToast("Exported attendance CSV");
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading attendance...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">
            {isHrOrAdmin ? "Attendance Management" : "My Attendance"}
          </h1>
          <p className="text-xs text-slate-500">
            Daily check-in/out, working hours, and monthly attendance logs
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!todayRecord?.checkIn ? (
            <button
              type="button"
              onClick={handleCheckIn}
              className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              Check In Now
            </button>
          ) : !todayRecord?.checkOut ? (
            <button
              type="button"
              onClick={handleCheckOut}
              className="h-9 px-3.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              Check Out ({todayRecord.checkIn})
            </button>
          ) : (
            <span className="h-9 px-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium inline-flex items-center">
              Today: {todayRecord.checkIn} – {todayRecord.checkOut} ({todayRecord.workingHours}h)
            </span>
          )}

          {isHrOrAdmin && (
            <>
              <button
                type="button"
                onClick={handleExport}
                className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Record
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Present", val: summary.present, tone: "text-emerald-600" },
          { label: "Late Arrivals", val: summary.late, tone: "text-amber-600" },
          { label: "Half Days", val: summary.halfDay, tone: "text-blue-600" },
          { label: "Leaves / Absences", val: summary.absentOrLeave, tone: "text-red-600" },
          { label: "Total Hours", val: `${summary.totalHours}h`, tone: "text-[#0F172A]" },
        ].map((c) => (
          <div key={c.label} className="bg-white border border-[#E2E8F0] rounded-xl p-3.5">
            <div className="text-[11px] text-slate-500">{c.label}</div>
            <div className={`text-xl font-semibold mt-1 tabular-nums ${c.tone}`}>{c.val}</div>
          </div>
        ))}
      </div>

      {/* Working Hours Chart */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Working Hours Trend</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hoursChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip />
              <Bar dataKey="hours" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filters & View Switch */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {isHrOrAdmin && (
            <>
              <select
                value={empFilter}
                onChange={(e) => setEmpFilter(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
              >
                <option value="All">All Employees</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName}</option>
                ))}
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
            </>
          )}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="All">All Statuses</option>
            {["Present", "Late", "Half Day", "On Leave", "Absent", "Holiday", "Weekly Off"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setViewTab("table")}
            className={`px-3 py-1 rounded cursor-pointer ${
              viewTab === "table" ? "bg-white font-medium text-[#0F172A]" : "text-slate-500"
            }`}
          >
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewTab("calendar")}
            className={`px-3 py-1 rounded cursor-pointer ${
              viewTab === "calendar" ? "bg-white font-medium text-[#0F172A]" : "text-slate-500"
            }`}
          >
            Calendar (Dec 2026)
          </button>
        </div>
      </div>

      {viewTab === "calendar" ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 text-xs">
            {calendarDays.map((c) => (
              <div key={c.day} className="p-2.5 rounded-lg border border-[#E2E8F0] min-h-[74px] flex flex-col justify-between">
                <div className="font-semibold text-[#0F172A]">{c.day} Dec</div>
                {c.rec ? (
                  <div>
                    <div className="text-[11px] font-medium text-[#2563EB]">{c.rec.status}</div>
                    {c.rec.workingHours > 0 && (
                      <div className="text-[10px] text-slate-500">{c.rec.workingHours}h</div>
                    )}
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400">—</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Employee</th>
                <th className="py-3 px-4 font-semibold">Check In</th>
                <th className="py-3 px-4 font-semibold">Check Out</th>
                <th className="py-3 px-4 font-semibold">Hours</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                {isHrOrAdmin && <th className="py-3 px-4 font-semibold text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {scopedRecords.slice(0, 60).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 tabular-nums font-medium">{formatDateReadable(r.date)}</td>
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-[#0F172A]">{r.employeeName}</div>
                    <div className="text-[11px] text-slate-500">{r.department}</div>
                  </td>
                  <td className="py-2.5 px-4 tabular-nums">{r.checkIn ?? "—"}</td>
                  <td className="py-2.5 px-4 tabular-nums">{r.checkOut ?? "—"}</td>
                  <td className="py-2.5 px-4 tabular-nums">{r.workingHours}h</td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        r.status === "Present"
                          ? "bg-emerald-50 text-emerald-700"
                          : r.status === "Late"
                          ? "bg-amber-50 text-amber-700"
                          : r.status === "Absent"
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  {isHrOrAdmin && (
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(r)}
                        className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 text-[11px] cursor-pointer"
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {editing ? "Edit Attendance Record" : "Add Attendance Record"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSaveRecord} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Employee</label>
                <select
                  value={formEmpId}
                  onChange={(e) => setFormEmpId(e.target.value)}
                  disabled={!!editing}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Check In</label>
                  <input
                    type="time"
                    value={formCheckIn}
                    onChange={(e) => setFormCheckIn(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Check Out</label>
                  <input
                    type="time"
                    value={formCheckOut}
                    onChange={(e) => setFormCheckOut(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as AttendanceStatus)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {["Present", "Absent", "Late", "Half Day", "On Leave", "Holiday", "Weekly Off"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Notes</label>
                <input
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-[#E2E8F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-[#2563EB] text-white font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
