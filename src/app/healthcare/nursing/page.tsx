"use client";

import React, { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import type { Nurse } from "@/types/healthcare";

export default function NursingPage() {
  const nurses = useHealthcareStore((s) => s.nurses);
  const [shiftFilter, setShiftFilter] = useState("ALL");

  const filtered = nurses.filter((n) => (shiftFilter === "ALL" ? true : n.shift === shiftFilter));

  const columns: ColumnDef<Nurse, unknown>[] = [
    { accessorKey: "id", header: "Nurse ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "fullName", header: "Name", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.fullName}</span> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs">{row.original.department}</span> },
    { accessorKey: "ward", header: "Assigned Ward", cell: ({ row }) => <span className="text-xs">{row.original.ward}</span> },
    { accessorKey: "shift", header: "Shift", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.shift}</span> },
    { accessorKey: "assignedPatientsCount", header: "Patients", cell: ({ row }) => <span className="text-xs tabular-nums">{row.original.assignedPatientsCount}</span> },
    { accessorKey: "attendanceStatus", header: "Attendance", cell: ({ row }) => <Badge>{row.original.attendanceStatus}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Nursing Management & Shift Roster" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total Nurses" value={nurses.length} />
        <KpiCard label="Present on Duty" value={nurses.filter((n) => n.attendanceStatus === "Present").length} tone="success" />
        <KpiCard label="Off Shift" value={nurses.filter((n) => n.attendanceStatus === "Off Shift").length} />
        <KpiCard label="On Leave" value={nurses.filter((n) => n.attendanceStatus === "On Leave").length} tone="warning" />
      </div>

      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search nurse name, ward, department..."
        exportFilename="cityhospital-nursing"
        toolbarExtra={
          <select value={shiftFilter} onChange={(e) => setShiftFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
            <option value="ALL">All Shifts</option>
            <option value="Morning (07:00-15:00)">Morning (07:00-15:00)</option>
            <option value="Evening (15:00-23:00)">Evening (15:00-23:00)</option>
            <option value="Night (23:00-07:00)">Night (23:00-07:00)</option>
          </select>
        }
      />
    </div>
  );
}
