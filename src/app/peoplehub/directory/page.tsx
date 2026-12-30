"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Mail, Search } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";

export default function EmployeeDirectoryPage() {
  const { mounted, employees, departments, designations } = usePeopleHub();
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All");
  const [desig, setDesig] = useState("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (e.employmentStatus !== "Active") return false;
      if (dept !== "All" && e.department !== dept) return false;
      if (desig !== "All" && e.designation !== desig) return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
      );
    });
  }, [employees, search, dept, desig]);

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading directory...</div>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#0F172A]">Employee Directory</h1>
        <p className="text-xs text-slate-500">Search colleagues across departments and teams</p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, email..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#E2E8F0] text-xs"
          />
        </div>
        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
        <select
          value={desig}
          onChange={(e) => setDesig(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
        >
          <option value="All">All Designations</option>
          {designations.map((d) => (
            <option key={d.id} value={d.title}>{d.title}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((emp) => (
          <div key={emp.id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {emp.profilePhoto}
              </div>
              <div className="min-w-0">
                <Link
                  href={`/peoplehub/employees/${emp.id}`}
                  className="text-sm font-semibold text-[#0F172A] hover:text-[#2563EB] truncate block"
                >
                  {emp.fullName}
                </Link>
                <div className="text-[11px] text-slate-500 truncate">{emp.designation}</div>
              </div>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>ID: <span className="font-medium text-[#0F172A]">{emp.id}</span> · {emp.department}</div>
              <div className="flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{emp.email}</span>
              </div>
              <div>Manager: {emp.reportingManager}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
