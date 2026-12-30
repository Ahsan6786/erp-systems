"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  addDesignation,
  deleteDesignation,
  updateDesignation,
} from "@/lib/storage/organization";
import { showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Designation } from "@/types/peoplehub";

export default function DesignationsPage() {
  const { mounted, designations, departments, employees } = usePeopleHub();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Designation | null>(null);
  const [title, setTitle] = useState("");
  const [deptId, setDeptId] = useState(departments[0]?.id ?? "DEPT-01");
  const [level, setLevel] = useState("L3");
  const [description, setDescription] = useState("");

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setDeptId(departments[0]?.id ?? "DEPT-01");
    setLevel("L3");
    setDescription("");
    setModalOpen(true);
  };

  const openEdit = (d: Designation) => {
    setEditing(d);
    setTitle(d.title);
    setDeptId(d.departmentId);
    setLevel(d.level);
    setDescription(d.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const dept = departments.find((d) => d.id === deptId);
    if (editing) {
      updateDesignation(editing.id, {
        title: title.trim(),
        departmentId: deptId,
        departmentName: dept?.name ?? editing.departmentName,
        level,
        description,
      });
      showPeopleHubToast("Designation updated");
    } else {
      addDesignation({
        title: title.trim(),
        departmentId: deptId,
        departmentName: dept?.name ?? "Engineering",
        level,
        description,
      });
      showPeopleHubToast("Designation added");
    }
    setModalOpen(false);
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading designations...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Designations &amp; Roles</h1>
          <p className="text-xs text-slate-500">Job titles, career levels, and department mapping</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Designation
        </button>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
              <th className="py-3 px-4 font-semibold">Title</th>
              <th className="py-3 px-4 font-semibold">Department</th>
              <th className="py-3 px-4 font-semibold">Level</th>
              <th className="py-3 px-4 font-semibold">Employees</th>
              <th className="py-3 px-4 font-semibold">Description</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {designations.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-semibold text-[#0F172A]">{d.title}</td>
                <td className="py-3 px-4">{d.departmentName}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium">{d.level}</span>
                </td>
                <td className="py-3 px-4 tabular-nums">
                  {employees.filter((e) => e.designation === d.title).length}
                </td>
                <td className="py-3 px-4 text-slate-600">{d.description}</td>
                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                  <button type="button" onClick={() => openEdit(d)} className="px-2 py-1 rounded border border-[#E2E8F0] text-[11px] cursor-pointer">Edit</button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteDesignation(d.id);
                      showPeopleHubToast("Designation removed");
                    }}
                    className="p-1 rounded border border-[#E2E8F0] text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">{editing ? "Edit Designation" : "Add Designation"}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Designation Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Department</label>
                  <select value={deptId} onChange={(e) => setDeptId(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white">
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Level</label>
                  <input value={level} onChange={(e) => setLevel(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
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
