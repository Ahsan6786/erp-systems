"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  addDepartment,
  deleteDepartment,
  updateDepartment,
} from "@/lib/storage/organization";
import { showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Department } from "@/types/peoplehub";

export default function DepartmentsPage() {
  const { mounted, departments, employees } = usePeopleHub();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [headId, setHeadId] = useState("EMP-1001");
  const [description, setDescription] = useState("");

  const openAdd = () => {
    setEditing(null);
    setName("");
    setCode("");
    setHeadId(employees[0]?.id ?? "EMP-1001");
    setDescription("");
    setModalOpen(true);
  };

  const openEdit = (d: Department) => {
    setEditing(d);
    setName(d.name);
    setCode(d.code);
    setHeadId(d.headEmployeeId ?? employees[0]?.id ?? "EMP-1001");
    setDescription(d.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    const head = employees.find((x) => x.id === headId);
    if (editing) {
      updateDepartment(editing.id, {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        headEmployeeId: head?.id,
        headName: head?.fullName,
        description,
      });
      showPeopleHubToast("Department updated");
    } else {
      addDepartment({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        headEmployeeId: head?.id,
        headName: head?.fullName,
        description,
      });
      showPeopleHubToast("Department created");
    }
    setModalOpen(false);
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading departments...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Departments &amp; Organization</h1>
          <p className="text-xs text-slate-500">
            Manage business units, department heads, work locations, and employment types
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => {
          const count = employees.filter((e) => e.department === d.name).length;
          return (
            <div key={d.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] text-[10px] font-semibold">
                    {d.code}
                  </span>
                  <h2 className="text-base font-semibold text-[#0F172A] mt-1">{d.name}</h2>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => openEdit(d)} className="px-2 py-1 rounded border border-[#E2E8F0] text-[11px] cursor-pointer">Edit</button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteDepartment(d.id);
                      showPeopleHubToast("Department removed");
                    }}
                    className="p-1 rounded border border-[#E2E8F0] text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600">{d.description}</p>
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="text-slate-500">Head: <strong className="text-[#0F172A]">{d.headName ?? "Unassigned"}</strong></span>
                <span className="font-semibold text-[#2563EB]">{count} staff</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Supported Work Locations & Employment Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="font-semibold text-[#0F172A] mb-2">Work Locations</div>
          <div className="flex flex-wrap gap-2">
            {["Office", "Remote", "Hybrid"].map((loc) => (
              <span key={loc} className="px-3 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] font-medium">
                {loc} ({employees.filter((e) => e.workLocation === loc).length})
              </span>
            ))}
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="font-semibold text-[#0F172A] mb-2">Employment Types</div>
          <div className="flex flex-wrap gap-2">
            {["Full-Time", "Part-Time", "Contract", "Intern"].map((et) => (
              <span key={et} className="px-3 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] font-medium">
                {et} ({employees.filter((e) => e.employmentType === et).length})
              </span>
            ))}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">{editing ? "Edit Department" : "Add Department"}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-medium mb-1">Department Name</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Code</label>
                  <input required value={code} onChange={(e) => setCode(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Department Head</label>
                <select value={headId} onChange={(e) => setHeadId(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Description</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#E2E8F0]" />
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
