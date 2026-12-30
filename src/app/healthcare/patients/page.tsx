"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Edit2, Eye, Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDate } from "@/lib/utils";
import type { Patient } from "@/types/healthcare";

const patientSchema = z.object({
  fullName: z.string().min(3, "Full name required"),
  dob: z.string().min(1, "DOB required"),
  gender: z.enum(["Male", "Female", "Other"]),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]),
  phone: z.string().min(8, "Phone required"),
  email: z.string().email("Valid email required"),
  address: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  emergencyContact: z.string().min(8),
  guardianName: z.string().min(2),
  guardianRelation: z.string().min(2),
  insuranceProvider: z.string().min(2),
  insurancePolicyNo: z.string().min(1),
  primaryDepartment: z.string().min(2),
});

type PatientFormValues = z.infer<typeof patientSchema>;

export default function PatientsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patients = useHealthcareStore((s) => s.patients);
  const departments = useHealthcareStore((s) => s.departments);
  const registerPatient = useHealthcareStore((s) => s.registerPatient);
  const updatePatient = useHealthcareStore((s) => s.updatePatient);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [genderFilter, setGenderFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(searchParams.get("register") === "1");
  const [editing, setEditing] = useState<Patient | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema) as never,
    defaultValues: {
      fullName: "",
      dob: "1990-05-15",
      gender: "Male",
      bloodGroup: "O+",
      phone: "+91 98",
      email: "patient@example.in",
      address: "Kothrud, Pune",
      city: "Pune",
      state: "Maharashtra",
      emergencyContact: "+91 98",
      guardianName: "",
      guardianRelation: "Spouse",
      insuranceProvider: "Star Health Insurance",
      insurancePolicyNo: "POL-20269901",
      primaryDepartment: departments[0]?.name ?? "General Medicine",
    },
  });

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      if (genderFilter !== "ALL" && p.gender !== genderFilter) return false;
      if (deptFilter !== "ALL" && p.primaryDepartment !== deptFilter) return false;
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      return true;
    });
  }, [patients, genderFilter, deptFilter, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    reset({
      fullName: "",
      dob: "1992-04-12",
      gender: "Female",
      bloodGroup: "B+",
      phone: "+91 9822011223",
      email: "patient.new@example.in",
      address: "Baner Road, Pune",
      city: "Pune",
      state: "Maharashtra",
      emergencyContact: "+91 9822099887",
      guardianName: "Suresh Patil",
      guardianRelation: "Spouse",
      insuranceProvider: "HDFC ERGO Health",
      insurancePolicyNo: "POL-20269910",
      primaryDepartment: departments[0]?.name ?? "General Medicine",
    });
    setModalOpen(true);
  };

  const openEdit = (p: Patient) => {
    setEditing(p);
    reset({
      fullName: p.fullName,
      dob: p.dob,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      phone: p.phone,
      email: p.email,
      address: p.address,
      city: p.city,
      state: p.state,
      emergencyContact: p.emergencyContact,
      guardianName: p.guardianName,
      guardianRelation: p.guardianRelation,
      insuranceProvider: p.insuranceProvider,
      insurancePolicyNo: p.insurancePolicyNo,
      primaryDepartment: p.primaryDepartment,
    });
    setModalOpen(true);
  };

  const onSubmit = (values: PatientFormValues) => {
    if (editing) {
      updatePatient(editing.id, values);
      addToast({ title: "Patient Updated", description: `${editing.id} saved.`, variant: "success" });
    } else {
      const id = `PAT-2026-${String(patients.length + 1).padStart(4, "0")}`;
      registerPatient({
        id,
        ...values,
        registrationDate: "2026-12-30",
        status: "Active",
        allergies: ["None Known"],
        medicalHistory: ["Registered via OPD Desk"],
      });
      addToast({ title: "Patient Registered", description: `${values.fullName} (${id})`, variant: "success" });
    }
    setModalOpen(false);
  };

  const columns: ColumnDef<Patient, unknown>[] = [
    {
      accessorKey: "id",
      header: "Patient ID",
      cell: ({ row }) => (
        <Link
          href={`/healthcare/patients/${row.original.id}`}
          className="font-mono text-xs font-medium text-[#2563EB] hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {row.original.id}
        </Link>
      ),
    },
    {
      accessorKey: "fullName",
      header: "Full Name",
      cell: ({ row }) => (
        <div className="text-xs">
          <div className="font-semibold text-[#172B4D]">{row.original.fullName}</div>
          <div className="text-[11px] text-[#6B7280]">{row.original.gender} · {row.original.bloodGroup}</div>
        </div>
      ),
    },
    { accessorKey: "phone", header: "Phone", cell: ({ row }) => <span className="text-xs tabular-nums">{row.original.phone}</span> },
    { accessorKey: "primaryDepartment", header: "Department", cell: ({ row }) => <span className="text-xs">{row.original.primaryDepartment}</span> },
    { accessorKey: "insuranceProvider", header: "Insurance", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.insuranceProvider}</span> },
    { accessorKey: "registrationDate", header: "Registered", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.registrationDate)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Link href={`/healthcare/patients/${row.original.id}`} className="p-1 text-[#4B5563] hover:text-[#2563EB]" title="View Profile">
            <Eye className="w-3.5 h-3.5" />
          </Link>
          <button type="button" onClick={() => openEdit(row.original)} className="p-1 text-[#4B5563] hover:text-[#2563EB] cursor-pointer" title="Edit">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Patient Directory"
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" />
            Register Patient
          </Button>
        }
      />

      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search patient name, ID, phone..."
        exportFilename="cityhospital-patients"
        onRowClick={(r) => router.push(`/healthcare/patients/${(r as unknown as Patient).id}`)}
        toolbarExtra={
          <div className="flex flex-wrap items-center gap-2">
            <select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
              <option value="ALL">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Admitted">Admitted</option>
              <option value="Discharged">Discharged</option>
            </select>
          </div>
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Patient ${editing.id}` : "Patient Registration"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="patient-form">
              {editing ? "Save Changes" : "Register Patient"}
            </Button>
          </>
        }
      >
        <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper label="Full Name" required error={errors.fullName?.message}>
            <Input {...register("fullName")} />
          </FieldWrapper>
          <FieldWrapper label="Date of Birth" required error={errors.dob?.message}>
            <Input type="date" {...register("dob")} />
          </FieldWrapper>
          <FieldWrapper label="Gender" required>
            <Select {...register("gender")}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Blood Group" required>
            <Select {...register("bloodGroup")}>
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Phone Number" required error={errors.phone?.message}>
            <Input {...register("phone")} />
          </FieldWrapper>
          <FieldWrapper label="Email" required error={errors.email?.message}>
            <Input type="email" {...register("email")} />
          </FieldWrapper>
          <FieldWrapper label="Address" required className="sm:col-span-2">
            <Input {...register("address")} />
          </FieldWrapper>
          <FieldWrapper label="City" required>
            <Input {...register("city")} />
          </FieldWrapper>
          <FieldWrapper label="State" required>
            <Input {...register("state")} />
          </FieldWrapper>
          <FieldWrapper label="Emergency Contact" required>
            <Input {...register("emergencyContact")} />
          </FieldWrapper>
          <FieldWrapper label="Primary Department" required>
            <Select {...register("primaryDepartment")}>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Guardian Name" required>
            <Input {...register("guardianName")} />
          </FieldWrapper>
          <FieldWrapper label="Guardian Relation" required>
            <Input {...register("guardianRelation")} />
          </FieldWrapper>
          <FieldWrapper label="Insurance Provider" required>
            <Input {...register("insuranceProvider")} />
          </FieldWrapper>
          <FieldWrapper label="Insurance Policy Number" required>
            <Input {...register("insurancePolicyNo")} />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
