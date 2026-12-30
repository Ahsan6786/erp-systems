"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { addHoliday, deleteHoliday, updateHoliday } from "@/lib/storage/organization";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Holiday } from "@/types/peoplehub";

export default function HolidaysPage() {
  const { mounted, session, holidays } = usePeopleHub();
  const isHrOrAdmin = session?.role === "Super Admin" || session?.role === "HR Manager";

  const [view, setView] = useState<"list" | "monthly">("list");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [name, setName] = useState("");
  const [date, setDate] = useState("2027-01-26");
  const [category, setCategory] = useState<Holiday["category"]>("National");
  const [description, setDescription] = useState("");

  const upcoming = useMemo(
    () => holidays.filter((h) => h.date >= "2026-12-01"),
    [holidays]
  );

  const byMonth = useMemo(() => {
    const map = new Map<string, Holiday[]>();
    holidays.forEach((h) => {
      const m = h.date.slice(0, 7);
      map.set(m, [...(map.get(m) ?? []), h]);
    });
    return Array.from(map.entries());
  }, [holidays]);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setDate("2027-01-26");
    setCategory("National");
    setDescription("");
    setModalOpen(true);
  };

  const openEdit = (h: Holiday) => {
    setEditing(h);
    setName(h.name);
    setDate(h.date);
    setCategory(h.category);
    setDescription(h.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateHoliday(editing.id, { name: name.trim(), date, category, description });
      showPeopleHubToast("Holiday updated");
    } else {
      addHoliday({ name: name.trim(), date, category, description });
      showPeopleHubToast("Holiday added");
    }
    setModalOpen(false);
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading holidays...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Holiday Calendar</h1>
          <p className="text-xs text-slate-500">
            Organization-wide public, regional, and company holidays ({holidays.length} total)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`px-3 py-1 rounded cursor-pointer ${view === "list" ? "bg-white font-medium" : "text-slate-500"}`}
            >
              Annual List
            </button>
            <button
              type="button"
              onClick={() => setView("monthly")}
              className={`px-3 py-1 rounded cursor-pointer ${view === "monthly" ? "bg-white font-medium" : "text-slate-500"}`}
            >
              Monthly View
            </button>
          </div>
          {isHrOrAdmin && (
            <button
              type="button"
              onClick={openAdd}
              className="h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Holiday
            </button>
          )}
        </div>
      </div>

      {/* Upcoming Highlight */}
      {upcoming.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {upcoming.slice(0, 3).map((h) => (
            <div key={h.id} className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-[10px] font-semibold uppercase text-[#2563EB]">
                Upcoming · {h.category}
              </div>
              <div className="text-sm font-semibold text-[#0F172A] mt-1">{h.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{formatDateReadable(h.date)}</div>
            </div>
          ))}
        </div>
      )}

      {view === "list" ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Holiday Name</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Description</th>
                {isHrOrAdmin && <th className="py-3 px-4 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {holidays.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 tabular-nums font-medium">{formatDateReadable(h.date)}</td>
                  <td className="py-3 px-4 font-semibold text-[#0F172A]">{h.name}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium">{h.category}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{h.description}</td>
                  {isHrOrAdmin && (
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button type="button" onClick={() => openEdit(h)} className="px-2 py-1 rounded border border-[#E2E8F0] text-[11px] cursor-pointer">Edit</button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteHoliday(h.id);
                          showPeopleHubToast("Holiday removed");
                        }}
                        className="p-1 rounded border border-[#E2E8F0] text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {byMonth.map(([month, items]) => (
            <div key={month} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-1.5">{month}</div>
              {items.map((h) => (
                <div key={h.id} className="flex items-center justify-between gap-2">
                  <span className="font-medium">{h.name}</span>
                  <span className="text-[11px] text-[#2563EB] tabular-nums">{formatDateReadable(h.date)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">{editing ? "Edit Holiday" : "Add Holiday"}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Holiday Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Date</label>
                  <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as Holiday["category"])} className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white">
                    {["National", "Regional", "Company", "Optional"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Description</label>
                <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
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
