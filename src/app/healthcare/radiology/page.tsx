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
import { formatDate, formatINR } from "@/lib/utils";
import type { RadiologyRecord } from "@/types/healthcare";

export default function RadiologyPage() {
  const radiologyRecords = useHealthcareStore((s) => s.radiologyRecords);
  const patients = useHealthcareStore((s) => s.patients);
  const addRadiologyRecord = useHealthcareStore((s) => s.addRadiologyRecord);
  const updateRadiologyRecord = useHealthcareStore((s) => s.updateRadiologyRecord);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [modality, setModality] = useState<RadiologyRecord["modality"]>("X-Ray");
  const [bodyPart, setBodyPart] = useState("Chest PA View");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const id = `RAD-2026-${String(radiologyRecords.length + 1).padStart(4, "0")}`;
    addRadiologyRecord({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      modality,
      bodyPart,
      requestedBy: "OPD Consultant",
      radiologistName: "Dr. Meera Kulkarni (MD Radiology)",
      scheduledDate: "2026-12-30",
      findings: "Scheduled for imaging.",
      fee: modality === "MRI" ? 6500 : modality === "CT Scan" ? 4500 : modality === "Ultrasound" ? 1800 : 750,
      status: "Scheduled",
    });
    addToast({ title: "Imaging Scheduled", description: `${id} (${modality})`, variant: "success" });
    setModalOpen(false);
  };

  const columns: ColumnDef<RadiologyRecord, unknown>[] = [
    { accessorKey: "id", header: "Imaging ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "modality", header: "Modality", cell: ({ row }) => <Badge variant="info">{row.original.modality}</Badge> },
    { accessorKey: "bodyPart", header: "Region", cell: ({ row }) => <span className="text-xs">{row.original.bodyPart}</span> },
    { accessorKey: "scheduledDate", header: "Date", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.scheduledDate)}</span> },
    { accessorKey: "fee", header: "Fee", cell: ({ row }) => <span className="text-xs tabular-nums">{formatINR(row.original.fee)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Action",
      enableSorting: false,
      cell: ({ row }) => {
        const r = row.original;
        if (r.status === "Scheduled") {
          return <Button variant="secondary" size="sm" onClick={() => updateRadiologyRecord(r.id, { status: "Completed", findings: "Study acquired. Normal anatomical alignment." })}>Complete Scan</Button>;
        }
        if (r.status === "Completed") {
          return <Button variant="primary" size="sm" onClick={() => updateRadiologyRecord(r.id, { status: "Verified" })}>Verify Report</Button>;
        }
        return <span className="text-xs text-[#6B7280]">Verified</span>;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Radiology & Imaging"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Request Imaging
          </Button>
        }
      />

      <DataTable
        data={radiologyRecords as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search imaging ID, patient, modality..."
        exportFilename="cityhospital-radiology"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Radiology / Imaging"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="rad-form">Schedule</Button>
          </>
        }
      >
        <form id="rad-form" onSubmit={handleCreate} className="space-y-3">
          <FieldWrapper label="Patient" required>
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Modality" required>
            <Select value={modality} onChange={(e) => setModality(e.target.value as RadiologyRecord["modality"])}>
              <option value="X-Ray">X-Ray</option>
              <option value="MRI">MRI</option>
              <option value="CT Scan">CT Scan</option>
              <option value="Ultrasound">Ultrasound</option>
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Body Part / Study" required>
            <Input value={bodyPart} onChange={(e) => setBodyPart(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
