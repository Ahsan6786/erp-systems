"use client";

import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDate } from "@/lib/utils";
import type { Admission, WardCategory } from "@/types/healthcare";

export default function IpdPage() {
  const admissions = useHealthcareStore((s) => s.admissions);
  const patients = useHealthcareStore((s) => s.patients);
  const doctors = useHealthcareStore((s) => s.doctors);
  const nurses = useHealthcareStore((s) => s.nurses);
  const beds = useHealthcareStore((s) => s.beds);
  const createAdmission = useHealthcareStore((s) => s.createAdmission);
  const allocateBedToAdmission = useHealthcareStore((s) => s.allocateBedToAdmission);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [bedModalTarget, setBedModalTarget] = useState<Admission | null>(null);
  const [selectedBedId, setSelectedBedId] = useState("");

  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [nurseId, setNurseId] = useState(nurses[0]?.id ?? "");
  const [ward, setWard] = useState<WardCategory>("General Ward");
  const [admType, setAdmType] = useState<Admission["admissionType"]>("Planned");
  const [diagnosis, setDiagnosis] = useState("Observation & Inpatient Care");

  const availableBeds = useMemo(() => beds.filter((b) => b.status === "Available"), [beds]);

  const filtered = useMemo(() => {
    return admissions.filter((a) => (statusFilter === "ALL" ? true : a.status === statusFilter));
  }, [admissions, statusFilter]);

  const handleCreateAdmission = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const doc = doctors.find((d) => d.id === doctorId);
    const nrs = nurses.find((n) => n.id === nurseId);
    const id = `ADM-2026-${String(admissions.length + 1).padStart(4, "0")}`;

    createAdmission({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      admissionDate: "2026-12-30",
      department: doc?.department ?? "General Medicine",
      doctorId,
      doctorName: doc?.fullName ?? "Doctor",
      nurseId,
      nurseName: nrs?.fullName ?? null,
      ward,
      bedId: null,
      bedNumber: null,
      admissionType: admType,
      diagnosis,
      insuranceProvider: pat?.insuranceProvider ?? "Self-Pay",
      status: "Admission Requested",
      doctorDischargeApproved: false,
      billingCleared: false,
      dischargeDate: null,
      dischargeSummary: "",
    });
    addToast({ title: "Admission Requested", description: `${id} created for ${pat?.fullName}`, variant: "success" });
    setModalOpen(false);
  };

  const handleAllocateBed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bedModalTarget || !selectedBedId) return;
    const ok = allocateBedToAdmission(bedModalTarget.id, selectedBedId);
    if (ok) {
      addToast({ title: "Bed Allocated", description: `Bed assigned to ${bedModalTarget.patientName}`, variant: "success" });
    } else {
      addToast({ title: "Allocation Failed", description: "Selected bed is not available.", variant: "danger" });
    }
    setBedModalTarget(null);
  };

  const columns: ColumnDef<Admission, unknown>[] = [
    { accessorKey: "id", header: "Admission ID", cell: ({ row }) => <span className="font-mono text-xs font-medium">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs">{row.original.department}</span> },
    { accessorKey: "doctorName", header: "Doctor", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.doctorName}</span> },
    { accessorKey: "bedNumber", header: "Ward / Bed", cell: ({ row }) => <span className="font-mono text-xs">{row.original.bedNumber ?? `${row.original.ward} (Unassigned)`}</span> },
    { accessorKey: "admissionDate", header: "Admitted", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.admissionDate)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Bed Action",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status !== "Discharged" ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setBedModalTarget(row.original);
              setSelectedBedId(availableBeds[0]?.id ?? "");
            }}
          >
            {row.original.bedId ? "Transfer Bed" : "Allocate Bed"}
          </Button>
        ) : (
          <span className="text-xs text-[#6B7280]">Closed</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="IPD Management"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            New Admission
          </Button>
        }
      />

      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search admission ID, patient, bed..."
        exportFilename="cityhospital-ipd-admissions"
        toolbarExtra={
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
            <option value="ALL">All Statuses</option>
            <option value="Admission Requested">Admission Requested</option>
            <option value="Admitted">Admitted</option>
            <option value="Under Treatment">Under Treatment</option>
            <option value="Discharge Requested">Discharge Requested</option>
            <option value="Discharged">Discharged</option>
          </select>
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Request Inpatient Admission"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="adm-form">Submit Admission</Button>
          </>
        }
      >
        <form id="adm-form" onSubmit={handleCreateAdmission} className="space-y-3">
          <FieldWrapper label="Patient" required>
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 100).map((p) => (
                <option key={p.id} value={p.id}>{p.fullName} ({p.id})</option>
              ))}
            </Select>
          </FieldWrapper>
          <div className="grid grid-cols-2 gap-3">
            <FieldWrapper label="Consulting Doctor" required>
              <Select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
              </Select>
            </FieldWrapper>
            <FieldWrapper label="Assigned Nurse">
              <Select value={nurseId} onChange={(e) => setNurseId(e.target.value)}>
                {nurses.slice(0, 30).map((n) => <option key={n.id} value={n.id}>{n.fullName}</option>)}
              </Select>
            </FieldWrapper>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FieldWrapper label="Preferred Ward" required>
              <Select value={ward} onChange={(e) => setWard(e.target.value as WardCategory)}>
                {["General Ward", "Semi-Private Ward", "Private Ward", "ICU", "NICU", "PICU", "Emergency", "Maternity"].map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </Select>
            </FieldWrapper>
            <FieldWrapper label="Admission Type" required>
              <Select value={admType} onChange={(e) => setAdmType(e.target.value as Admission["admissionType"])}>
                <option value="Planned">Planned</option>
                <option value="Emergency">Emergency</option>
                <option value="Transfer">Transfer</option>
              </Select>
            </FieldWrapper>
          </div>
          <FieldWrapper label="Provisional Diagnosis" required>
            <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>

      <Modal
        open={Boolean(bedModalTarget)}
        onClose={() => setBedModalTarget(null)}
        title={`Allocate Bed — ${bedModalTarget?.patientName ?? ""}`}
        subtitle="Only available beds can be allocated."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBedModalTarget(null)}>Cancel</Button>
            <Button variant="primary" type="submit" form="alloc-bed-form">Assign Bed</Button>
          </>
        }
      >
        <form id="alloc-bed-form" onSubmit={handleAllocateBed} className="space-y-3">
          <FieldWrapper label="Select Available Bed" required>
            <Select value={selectedBedId} onChange={(e) => setSelectedBedId(e.target.value)}>
              {availableBeds.map((b) => (
                <option key={b.id} value={b.id}>{b.bedNumber} — {b.ward} (₹{b.dailyCharge}/day)</option>
              ))}
            </Select>
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
