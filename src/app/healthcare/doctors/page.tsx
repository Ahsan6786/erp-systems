"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatINR } from "@/lib/utils";
import type { Doctor } from "@/types/healthcare";

export default function DoctorsPage() {
  const doctors = useHealthcareStore((s) => s.doctors);
  const departments = useHealthcareStore((s) => s.departments);
  const addDoctor = useHealthcareStore((s) => s.addDoctor);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [deptFilter, setDeptFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState(departments[0]?.name ?? "Cardiology");
  const [qualification, setQualification] = useState("MD, DM");
  const [experience, setExperience] = useState("10");
  const [fee, setFee] = useState("1000");
  const [phone, setPhone] = useState("+91 98");

  const filtered = doctors.filter((d) => (deptFilter === "ALL" ? true : d.department === deptFilter));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `DOC-${String(doctors.length + 1).padStart(3, "0")}`;
    addDoctor({
      id,
      fullName: fullName.startsWith("Dr.") ? fullName : `Dr. ${fullName}`,
      specialisation: department,
      department,
      qualification,
      experienceYears: Number(experience) || 5,
      phone,
      email: `${id.toLowerCase()}@cityhospital.in`,
      consultationFee: Number(fee) || 800,
      availability: "Available",
      employmentStatus: "Full-Time",
    });
    addToast({ title: "Doctor Added", description: fullName, variant: "success" });
    setModalOpen(false);
    setFullName("");
  };

  const columns: ColumnDef<Doctor, unknown>[] = [
    { accessorKey: "id", header: "Doctor ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "fullName", header: "Name", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.fullName}</span> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs">{row.original.department}</span> },
    { accessorKey: "qualification", header: "Qualification", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.qualification}</span> },
    { accessorKey: "experienceYears", header: "Exp.", cell: ({ row }) => <span className="text-xs tabular-nums">{row.original.experienceYears} yrs</span> },
    { accessorKey: "consultationFee", header: "OPD Fee", cell: ({ row }) => <span className="text-xs font-medium tabular-nums">{formatINR(row.original.consultationFee)}</span> },
    { accessorKey: "availability", header: "Availability", cell: ({ row }) => <Badge>{row.original.availability}</Badge> },
    { accessorKey: "employmentStatus", header: "Type", cell: ({ row }) => <span className="text-xs">{row.original.employmentStatus}</span> },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Doctor Management"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Add Doctor
          </Button>
        }
      />

      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search doctor name, ID, specialisation..."
        exportFilename="cityhospital-doctors"
        toolbarExtra={
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
            <option value="ALL">All Departments</option>
            {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Medical Consultant"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="doc-add-form">Save Doctor</Button>
          </>
        }
      >
        <form id="doc-add-form" onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper label="Full Name" required>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Department" required>
            <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
              {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Qualification" required>
            <Input value={qualification} onChange={(e) => setQualification(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Experience (Years)" required>
            <Input type="number" value={experience} onChange={(e) => setExperience(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Consultation Fee (INR)" required>
            <Input type="number" value={fee} onChange={(e) => setFee(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Phone" required>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
