"use client";

import React, { useState } from "react";
import { Stethoscope } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select, Textarea } from "@/components/ui/FormFields";
import { formatINR } from "@/lib/utils";
import type { OpdVisit } from "@/types/healthcare";

export default function OpdPage() {
  const opdVisits = useHealthcareStore((s) => s.opdVisits);
  const medicines = useHealthcareStore((s) => s.medicines);
  const completeOpdConsultation = useHealthcareStore((s) => s.completeOpdConsultation);
  const activeRole = useHealthcareStore((s) => s.settings.activeRole);
  const addToast = useHealthcareStore((s) => s.addToast);

  const scopedVisits = activeRole === "Doctor"
    ? opdVisits.filter((v) => v.doctorId === "DOC-001")
    : opdVisits;

  const [consultTarget, setConsultTarget] = useState<OpdVisit | null>(null);
  const [diagnosis, setDiagnosis] = useState("Acute Viral Pharyngitis");
  const [clinicalNotes, setClinicalNotes] = useState("Hydration, rest, and symptomatic therapy advised.");
  const [medicineId, setMedicineId] = useState(medicines[0]?.id ?? "");
  const [labTestName, setLabTestName] = useState("Complete Blood Count (CBC)");

  const waiting = scopedVisits.filter((v) => v.status === "Waiting").length;
  const inConsult = scopedVisits.filter((v) => v.status === "In Consultation").length;
  const completed = scopedVisits.filter((v) => v.status === "Completed").length;

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultTarget) return;
    completeOpdConsultation({
      visitId: consultTarget.id,
      diagnosis,
      clinicalNotes,
      medicineId: medicineId || undefined,
      labTestName: labTestName || undefined,
    });
    addToast({
      title: "OPD Consultation Completed",
      description: `Prescription, lab order & OPD bill generated for ${consultTarget.patientName}.`,
      variant: "success",
    });
    setConsultTarget(null);
  };

  const columns: ColumnDef<OpdVisit, unknown>[] = [
    { accessorKey: "tokenNumber", header: "Token", cell: ({ row }) => <span className="font-mono text-xs font-semibold">#{row.original.tokenNumber}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "doctorName", header: "Doctor", cell: ({ row }) => <span className="text-xs">{row.original.doctorName}</span> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.department}</span> },
    { accessorKey: "consultationFee", header: "Fee", cell: ({ row }) => <span className="text-xs tabular-nums">{formatINR(row.original.consultationFee)}</span> },
    { accessorKey: "status", header: "Queue Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Consultation",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status !== "Completed" ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => setConsultTarget(row.original)}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Consult &amp; Bill
          </Button>
        ) : (
          <span className="text-xs text-[#065F46] font-medium">Billed</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="OPD Management & Waiting Queue" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total Queue Today" value={scopedVisits.length} />
        <KpiCard label="Waiting" value={waiting} tone="warning" />
        <KpiCard label="In Consultation" value={inConsult} tone="info" />
        <KpiCard label="Completed & Billed" value={completed} tone="success" />
      </div>

      <DataTable
        data={scopedVisits as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search token, patient, doctor..."
        exportFilename="cityhospital-opd-queue"
      />

      <Modal
        open={Boolean(consultTarget)}
        onClose={() => setConsultTarget(null)}
        title={`OPD Consultation — Token #${consultTarget?.tokenNumber ?? ""} (${consultTarget?.patientName ?? ""})`}
        subtitle="Completing consultation creates clinical notes, prescription, lab order, and OPD invoice."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConsultTarget(null)}>Cancel</Button>
            <Button variant="primary" type="submit" form="opd-consult-form">Complete &amp; Generate Bill</Button>
          </>
        }
      >
        <form id="opd-consult-form" onSubmit={handleComplete} className="space-y-3">
          <FieldWrapper label="Diagnosis" required>
            <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Clinical Notes" required>
            <Textarea rows={3} value={clinicalNotes} onChange={(e) => setClinicalNotes(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Prescribe Medicine (Optional)">
            <Select value={medicineId} onChange={(e) => setMedicineId(e.target.value)}>
              <option value="">None</option>
              {medicines.slice(0, 30).map((m) => (
                <option key={m.id} value={m.id}>{m.name} (Stock: {m.stock})</option>
              ))}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Order Lab Test (Optional)">
            <Select value={labTestName} onChange={(e) => setLabTestName(e.target.value)}>
              <option value="">None</option>
              <option value="Complete Blood Count (CBC)">Complete Blood Count (CBC)</option>
              <option value="Fasting Blood Glucose">Fasting Blood Glucose</option>
              <option value="Lipid Profile">Lipid Profile</option>
              <option value="Liver Function Test (LFT)">Liver Function Test (LFT)</option>
            </Select>
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
