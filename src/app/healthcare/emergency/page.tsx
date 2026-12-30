"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDateTime } from "@/lib/utils";
import type { EmergencyCase } from "@/types/healthcare";

export default function EmergencyPage() {
  const emergencyCases = useHealthcareStore((s) => s.emergencyCases);
  const patients = useHealthcareStore((s) => s.patients);
  const doctors = useHealthcareStore((s) => s.doctors);
  const addEmergencyCase = useHealthcareStore((s) => s.addEmergencyCase);
  const updateEmergencyStatus = useHealthcareStore((s) => s.updateEmergencyStatus);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [triage, setTriage] = useState<EmergencyCase["triage"]>("Urgent");
  const [complaint, setComplaint] = useState("");
  const [vitals, setVitals] = useState("BP 138/88 · HR 104 · SpO2 96%");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const doc = doctors.find((d) => d.department === "Emergency & Trauma") ?? doctors[0];
    const id = `ER-2026-${String(emergencyCases.length + 1).padStart(3, "0")}`;
    addEmergencyCase({
      id,
      patientId,
      patientName: pat?.fullName ?? "Emergency Patient",
      arrivalTime: new Date().toISOString().slice(0, 19),
      triage,
      chiefComplaint: complaint,
      doctorId: doc.id,
      doctorName: doc.fullName,
      bedId: null,
      bedNumber: "ER-BAY-1",
      vitals,
      treatmentNotes: "Immediate triage stabilization initiated.",
      status: "Active",
    });
    addToast({ title: "Emergency Case Registered", description: `${id} (${triage})`, variant: "warning" });
    setModalOpen(false);
    setComplaint("");
  };

  const columns: ColumnDef<EmergencyCase, unknown>[] = [
    { accessorKey: "id", header: "ER ID", cell: ({ row }) => <span className="font-mono text-xs font-medium">{row.original.id}</span> },
    {
      accessorKey: "triage",
      header: "Triage",
      cell: ({ row }) => (
        <Badge variant={row.original.triage === "Critical" ? "danger" : row.original.triage === "Urgent" ? "warning" : "info"}>
          {row.original.triage}
        </Badge>
      ),
    },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "chiefComplaint", header: "Chief Complaint", cell: ({ row }) => <span className="text-xs">{row.original.chiefComplaint}</span> },
    { accessorKey: "vitals", header: "Vitals", cell: ({ row }) => <span className="text-xs font-mono text-[#4B5563]">{row.original.vitals}</span> },
    { accessorKey: "arrivalTime", header: "Arrival", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDateTime(row.original.arrivalTime)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Action",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status === "Active" ? (
          <div className="flex gap-1">
            <Button variant="secondary" size="sm" onClick={() => updateEmergencyStatus(row.original.id, "Admitted to IPD")}>Admit IPD</Button>
            <Button variant="ghost" size="sm" onClick={() => updateEmergencyStatus(row.original.id, "Discharged")}>Discharge</Button>
          </div>
        ) : (
          <span className="text-xs text-[#6B7280]">Closed</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Emergency & Triage Department"
        actions={
          <Button variant="danger" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Register ER Case
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total ER Cases" value={emergencyCases.length} />
        <KpiCard label="Active in ER" value={emergencyCases.filter((e) => e.status === "Active").length} tone="warning" />
        <KpiCard label="Critical Triage" value={emergencyCases.filter((e) => e.triage === "Critical").length} tone="danger" />
        <KpiCard label="Admitted to IPD" value={emergencyCases.filter((e) => e.status === "Admitted to IPD").length} tone="info" />
      </div>

      <DataTable
        data={emergencyCases as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search ER ID, patient, triage..."
        exportFilename="cityhospital-emergency-cases"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Emergency Triage Registration"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="danger" type="submit" form="er-form">Register ER Case</Button>
          </>
        }
      >
        <form id="er-form" onSubmit={handleCreate} className="space-y-3">
          <FieldWrapper label="Patient" required>
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Triage Category" required>
            <Select value={triage} onChange={(e) => setTriage(e.target.value as EmergencyCase["triage"])}>
              <option value="Critical">Critical</option>
              <option value="Urgent">Urgent</option>
              <option value="Moderate">Moderate</option>
              <option value="Minor">Minor</option>
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Chief Complaint" required>
            <Input value={complaint} onChange={(e) => setComplaint(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Initial Vitals" required>
            <Input value={vitals} onChange={(e) => setVitals(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
