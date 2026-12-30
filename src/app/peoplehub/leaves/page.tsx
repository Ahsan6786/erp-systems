"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  allocateLeaveBalance,
  applyForLeave,
  approveLeave,
  cancelLeave,
  rejectLeave,
  updateLeaveConfig,
} from "@/lib/storage/leaves";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { LeaveCategory } from "@/types/peoplehub";

const LEAVE_CATEGORIES: LeaveCategory[] = [
  "Casual Leave",
  "Sick Leave",
  "Earned Leave",
  "Privilege Leave",
  "Maternity Leave",
  "Paternity Leave",
  "Unpaid Leave",
  "Compensatory Off",
];

export default function LeaveManagementPage() {
  const { mounted, session, employees, leaves, leaveConfigs } = usePeopleHub();
  const role = session?.role ?? "Super Admin";
  const isHrOrAdmin = role === "Super Admin" || role === "HR Manager";

  const currentEmp = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  const [tab, setTab] = useState<"applications" | "calendar" | "config">("applications");
  const [statusFilter, setStatusFilter] = useState("All");
  const [applyOpen, setApplyOpen] = useState(false);

  const [leaveType, setLeaveType] = useState<LeaveCategory>("Casual Leave");
  const [startDate, setStartDate] = useState("2027-01-18");
  const [endDate, setEndDate] = useState("2027-01-19");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [reviewId, setReviewId] = useState<string | null>(null);
  const [reviewAction, setReviewAction] = useState<"approve" | "reject">("approve");
  const [reviewComment, setReviewComment] = useState("");

  const [allocEmpId, setAllocEmpId] = useState("EMP-1003");
  const [allocCategory, setAllocCategory] = useState<LeaveCategory>("Casual Leave");
  const [allocDays, setAllocDays] = useState(12);

  const scopedLeaves = useMemo(() => {
    return leaves.filter((l) => {
      if (!isHrOrAdmin && currentEmp && l.employeeId !== currentEmp.id) return false;
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      return true;
    });
  }, [leaves, isHrOrAdmin, currentEmp, statusFilter]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmp) return;
    setFormError(null);
    if (!reason.trim()) {
      setFormError("Please enter a reason for leave.");
      return;
    }
    const res = applyForLeave({
      employeeId: currentEmp.id,
      employeeName: currentEmp.fullName,
      department: currentEmp.department,
      leaveType,
      startDate,
      endDate,
      reason: reason.trim(),
    });
    if (!res.ok) {
      setFormError(res.error ?? "Unable to apply for leave.");
      return;
    }
    showPeopleHubToast("Leave application submitted");
    setReason("");
    setApplyOpen(false);
  };

  const handleReviewConfirm = () => {
    if (!reviewId) return;
    const reviewer = session?.name ?? "HR Manager";
    if (reviewAction === "approve") {
      approveLeave(reviewId, reviewer, reviewComment);
      showPeopleHubToast("Leave approved & balance updated");
    } else {
      rejectLeave(reviewId, reviewer, reviewComment);
      showPeopleHubToast("Leave rejected");
    }
    setReviewId(null);
    setReviewComment("");
  };

  if (!mounted || !currentEmp) {
    return <div className="p-6 text-xs text-slate-500">Loading leaves...</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">
            {role === "HR Manager" ? "Leave Approvals" : role === "Employee" ? "My Leaves" : "Leave Management"}
          </h1>
          <p className="text-xs text-slate-500">
            Leave balances, applications, overlap checks, and approval workflow
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setApplyOpen(true);
          }}
          className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Apply for Leave
        </button>
      </div>

      {/* Employee Leave Balances */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {LEAVE_CATEGORIES.map((cat) => (
          <div key={cat} className="bg-white border border-[#E2E8F0] rounded-xl p-3">
            <div className="text-[10px] font-medium text-slate-500 truncate">{cat}</div>
            <div className="text-lg font-semibold text-[#0F172A] mt-1 tabular-nums">
              {currentEmp.leaveBalances[cat] ?? 0}d
            </div>
          </div>
        ))}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {[
            ["applications", "Applications"],
            ["calendar", "Leave Calendar"],
            ...(isHrOrAdmin ? [["config", "Configure & Allocate"]] : []),
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                tab === k
                  ? "bg-[#2563EB] text-white"
                  : "bg-white border border-[#E2E8F0] text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "applications" && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        )}
      </div>

      {tab === "applications" && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
                <th className="py-3 px-4 font-semibold">Employee</th>
                <th className="py-3 px-4 font-semibold">Leave Type</th>
                <th className="py-3 px-4 font-semibold">Dates</th>
                <th className="py-3 px-4 font-semibold">Days</th>
                <th className="py-3 px-4 font-semibold">Reason</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {scopedLeaves.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0F172A]">{l.employeeName}</div>
                    <div className="text-[11px] text-slate-500">{l.department}</div>
                  </td>
                  <td className="py-3 px-4 font-medium">{l.leaveType}</td>
                  <td className="py-3 px-4 tabular-nums">
                    {formatDateReadable(l.startDate)} – {formatDateReadable(l.endDate)}
                  </td>
                  <td className="py-3 px-4 tabular-nums">{l.days}</td>
                  <td className="py-3 px-4 max-w-xs">
                    <div className="truncate">{l.reason}</div>
                    {l.comments && (
                      <div className="text-[11px] text-slate-500 truncate">Note: {l.comments}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        l.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : l.status === "Pending"
                          ? "bg-amber-50 text-amber-700"
                          : l.status === "Rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {l.status === "Pending" && isHrOrAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewId(l.id);
                            setReviewAction("approve");
                          }}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewId(l.id);
                            setReviewAction("reject");
                          }}
                          className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-medium cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {l.status === "Pending" && l.employeeId === currentEmp.id && (
                      <button
                        type="button"
                        onClick={() => {
                          cancelLeave(l.id);
                          showPeopleHubToast("Leave application cancelled");
                        }}
                        className="px-2.5 py-1 rounded border border-[#E2E8F0] text-[11px] hover:bg-slate-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "calendar" && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-[#0F172A]">Approved &amp; Pending Leave Schedule</h2>
          <div className="divide-y divide-[#E2E8F0]">
            {leaves
              .filter((l) => l.status === "Approved" || l.status === "Pending")
              .map((l) => (
                <div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-semibold text-[#0F172A]">{l.employeeName}</span>
                    <span className="text-slate-500 ml-2">({l.department})</span>
                    <div className="text-[11px] text-slate-500">
                      {l.leaveType} · {l.days} day(s)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-[#2563EB]">
                      {formatDateReadable(l.startDate)} – {formatDateReadable(l.endDate)}
                    </div>
                    <div className="text-[10px] text-slate-500">{l.status}</div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {tab === "config" && isHrOrAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">Leave Type Quotas</h2>
            <div className="divide-y divide-[#E2E8F0]">
              {leaveConfigs.map((cfg) => (
                <div key={cfg.category} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium text-[#0F172A]">{cfg.category}</div>
                    <div className="text-[11px] text-slate-500">
                      {cfg.paid ? "Paid" : "Unpaid"} · {cfg.carryForward ? "Carry Forward" : "No Carry Forward"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={cfg.annualQuota}
                      onChange={(e) => updateLeaveConfig(cfg.category, { annualQuota: Number(e.target.value) })}
                      className="w-16 h-8 px-2 rounded border border-[#E2E8F0] text-center"
                    />
                    <span className="text-slate-500">days/yr</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">Allocate Employee Leave Balance</h2>
            <div className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Employee</label>
                <select
                  value={allocEmpId}
                  onChange={(e) => setAllocEmpId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Leave Category</label>
                <select
                  value={allocCategory}
                  onChange={(e) => setAllocCategory(e.target.value as LeaveCategory)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {LEAVE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">New Balance (Days)</label>
                <input
                  type="number"
                  min={0}
                  value={allocDays}
                  onChange={(e) => setAllocDays(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  allocateLeaveBalance(allocEmpId, allocCategory, allocDays);
                  showPeopleHubToast("Leave balance allocated");
                }}
                className="h-9 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer"
              >
                Update Balance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">Apply for Leave</h3>
              <button type="button" onClick={() => setApplyOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleApply} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as LeaveCategory)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {LEAVE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c} ({currentEmp.leaveBalances[c] ?? 0}d avail)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Reason</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E2E8F0]"
                  placeholder="Briefly state the reason for leave..."
                />
              </div>
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  {formError}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyOpen(false)}
                  className="h-8 px-3 rounded-lg border border-[#E2E8F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewId && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-sm p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {reviewAction === "approve" ? "Approve Leave Application" : "Reject Leave Application"}
            </h3>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Optional HR comments..."
              className="w-full p-2.5 rounded-lg border border-[#E2E8F0]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewId(null)}
                className="h-8 px-3 rounded-lg border border-[#E2E8F0]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReviewConfirm}
                className={`h-8 px-4 rounded-lg text-white font-medium cursor-pointer ${
                  reviewAction === "approve" ? "bg-emerald-600" : "bg-red-600"
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
