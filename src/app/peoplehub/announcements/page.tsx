"use client";

import { useMemo, useState } from "react";
import { Pin, Plus, Trash2, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  addAnnouncement,
  deleteAnnouncement,
  updateAnnouncement,
} from "@/lib/storage/announcements";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Announcement } from "@/types/peoplehub";

export default function AnnouncementsPage() {
  const { mounted, session, departments, announcements } = usePeopleHub();
  const role = session?.role ?? "Super Admin";
  const isHrOrAdmin = role === "Super Admin" || role === "HR Manager";

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Announcement["category"]>("General");
  const [targetDept, setTargetDept] = useState("All");
  const [publishDate, setPublishDate] = useState("2026-12-30");
  const [pinned, setPinned] = useState(false);

  const sorted = useMemo(
    () =>
      [...announcements].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.publishDate.localeCompare(a.publishDate);
      }),
    [announcements]
  );

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setContent("");
    setCategory("General");
    setTargetDept("All");
    setPublishDate(new Date().toISOString().slice(0, 10));
    setPinned(false);
    setModalOpen(true);
  };

  const openEdit = (a: Announcement) => {
    setEditing(a);
    setTitle(a.title);
    setContent(a.content);
    setCategory(a.category);
    setTargetDept(a.targetDepartment);
    setPublishDate(a.publishDate);
    setPinned(a.pinned);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editing) {
      updateAnnouncement(editing.id, {
        title: title.trim(),
        content: content.trim(),
        category,
        targetDepartment: targetDept,
        publishDate,
        pinned,
      });
      showPeopleHubToast("Announcement updated");
    } else {
      addAnnouncement({
        title: title.trim(),
        content: content.trim(),
        category,
        targetDepartment: targetDept,
        publishDate,
        pinned,
        authorName: session?.name ?? "HR Team",
      });
      showPeopleHubToast("Announcement published");
    }
    setModalOpen(false);
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading announcements...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Company Announcements</h1>
          <p className="text-xs text-slate-500">Organization updates, policy notices, and scheduled events</p>
        </div>
        {isHrOrAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Announcement
          </button>
        )}
      </div>

      <div className="space-y-3">
        {sorted.map((a) => (
          <div key={a.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {a.pinned && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] text-[10px] font-semibold">
                    <Pin className="w-3 h-3" /> Pinned
                  </span>
                )}
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                  {a.category}
                </span>
                <span className="text-[11px] text-slate-500">
                  Target: {a.targetDepartment} · {formatDateReadable(a.publishDate)}
                </span>
              </div>
              {isHrOrAdmin && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateAnnouncement(a.id, { pinned: !a.pinned })}
                    className="px-2 py-1 rounded border border-[#E2E8F0] text-[11px] cursor-pointer"
                  >
                    {a.pinned ? "Unpin" : "Pin"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="px-2 py-1 rounded border border-[#E2E8F0] text-[11px] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteAnnouncement(a.id);
                      showPeopleHubToast("Announcement deleted");
                    }}
                    className="p-1 rounded border border-[#E2E8F0] text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            <h2 className="text-sm font-semibold text-[#0F172A]">{a.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{a.content}</p>
            <div className="text-[11px] text-slate-400 pt-1">Posted by {a.authorName}</div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {editing ? "Edit Announcement" : "Create Announcement"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as Announcement["category"])} className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white">
                    {["General", "Policy", "Event", "Payroll", "IT & Security"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Target Department</label>
                  <select value={targetDept} onChange={(e) => setTargetDept(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white">
                    <option value="All">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Publish Date</label>
                <input type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium mb-1">Content</label>
                <textarea required rows={4} value={content} onChange={(e) => setContent(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
                <span>Pin announcement to top</span>
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E8F0]">Cancel</button>
                <button type="submit" className="h-8 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
