"use client";

import { useMemo, useState } from "react";
import { Plus, Send, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  addHrRequestComment,
  createHrRequest,
  updateHrRequestStatus,
} from "@/lib/storage/requests";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type {
  HrRequest,
  HrRequestCategory,
  HrRequestPriority,
  HrRequestStatus,
} from "@/types/peoplehub";

const REQ_CATEGORIES: HrRequestCategory[] = [
  "Payroll Query",
  "Attendance Correction",
  "Leave Clarification",
  "IT Support",
  "Document Request",
  "Profile Update",
  "Employment Certificate",
  "General HR Query",
];

export default function HrRequestsPage() {
  const { mounted, session, employees, requests } = usePeopleHub();
  const role = session?.role ?? "Super Admin";
  const isHrOrAdmin = role === "Super Admin" || role === "HR Manager";

  const currentEmp = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  const [statusFilter, setStatusFilter] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [activeReqId, setActiveReqId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  const [category, setCategory] = useState<HrRequestCategory>("Payroll Query");
  const [priority, setPriority] = useState<HrRequestPriority>("Medium");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [supportingInfo, setSupportingInfo] = useState("");

  const scopedRequests = useMemo(() => {
    return requests.filter((r) => {
      if (!isHrOrAdmin && currentEmp && r.employeeId !== currentEmp.id) return false;
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      return true;
    });
  }, [requests, isHrOrAdmin, currentEmp, statusFilter]);

  const activeReq: HrRequest | undefined = useMemo(
    () => requests.find((r) => r.id === activeReqId),
    [requests, activeReqId]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmp || !subject.trim() || !description.trim()) return;
    createHrRequest({
      employeeId: currentEmp.id,
      employeeName: currentEmp.fullName,
      department: currentEmp.department,
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
      supportingInfo: supportingInfo.trim() || undefined,
    });
    showPeopleHubToast("HR Support Request submitted");
    setSubject("");
    setDescription("");
    setSupportingInfo("");
    setCreateOpen(false);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReq || !commentText.trim()) return;
    addHrRequestComment(activeReq.id, session?.name ?? "User", role, commentText);
    setCommentText("");
    showPeopleHubToast("Comment added");
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading HR requests...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">HR Support Requests</h1>
          <p className="text-xs text-slate-500">
            Track payroll queries, attendance corrections, IT support, and HR tickets
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New HR Request
        </button>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex items-center justify-between">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
        >
          <option value="All">All Statuses</option>
          {["Open", "In Progress", "Waiting for Employee", "Resolved", "Closed"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <span className="text-xs text-slate-500">{scopedRequests.length} requests</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 space-y-3">
          {scopedRequests.map((r) => (
            <div
              key={r.id}
              onClick={() => setActiveReqId(r.id)}
              className={`bg-white border rounded-xl p-4 cursor-pointer transition-colors ${
                activeReqId === r.id ? "border-[#2563EB]" : "border-[#E2E8F0] hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-[#2563EB]">
                    {r.id} · {r.category}
                  </div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">{r.subject}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {r.employeeName} ({r.department}) · {formatDateReadable(r.createdAt)}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold">
                    {r.status}
                  </span>
                  <span
                    className={`text-[10px] font-medium ${
                      r.priority === "Urgent" || r.priority === "High"
                        ? "text-red-600"
                        : "text-slate-500"
                    }`}
                  >
                    {r.priority} Priority
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-2 line-clamp-2">{r.description}</p>
            </div>
          ))}
        </div>

        {/* Detail & Comments Thread */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 h-fit">
          {!activeReq ? (
            <div className="text-xs text-slate-500 py-8 text-center">
              Select a request to view details and comments.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#2563EB]">{activeReq.id}</div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">{activeReq.subject}</h2>
                </div>
                {isHrOrAdmin && (
                  <select
                    value={activeReq.status}
                    onChange={(e) => {
                      updateHrRequestStatus(activeReq.id, e.target.value as HrRequestStatus);
                      showPeopleHubToast("Request status updated");
                    }}
                    className="h-8 px-2 rounded border border-[#E2E8F0] text-[11px] bg-white"
                  >
                    {["Open", "In Progress", "Waiting for Employee", "Resolved", "Closed"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                )}
              </div>
              <p className="text-slate-600 leading-relaxed">{activeReq.description}</p>
              {activeReq.supportingInfo && (
                <div className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[11px]">
                  <strong>Supporting Info:</strong> {activeReq.supportingInfo}
                </div>
              )}

              <div className="border-t border-[#E2E8F0] pt-3 space-y-2.5">
                <div className="font-semibold text-[#0F172A]">Activity &amp; Comments</div>
                {activeReq.comments.length === 0 ? (
                  <div className="text-slate-400">No comments yet.</div>
                ) : (
                  activeReq.comments.map((c) => (
                    <div key={c.id} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold">{c.authorName} ({c.authorRole})</span>
                        <span className="text-slate-400">{formatDateReadable(c.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-slate-700">{c.message}</p>
                    </div>
                  ))
                )}

                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a reply..."
                    className="flex-1 h-9 px-3 rounded-lg border border-[#E2E8F0]"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3 rounded-lg bg-[#2563EB] text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">Submit HR Request</h3>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as HrRequestCategory)}
                    className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white"
                  >
                    {REQ_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as HrRequestPriority)}
                    className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white"
                  >
                    {["Low", "Medium", "High", "Urgent"].map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Subject</label>
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Supporting Information (Optional)</label>
                <input
                  value={supportingInfo}
                  onChange={(e) => setSupportingInfo(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E8F0]">Cancel</button>
                <button type="submit" className="h-8 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
