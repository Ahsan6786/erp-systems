"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Textarea } from "@/components/ui/FormFields";
import { formatDate, triggerPrint } from "@/lib/utils";
import type { Admission } from "@/types/healthcare";

export default function DischargePage() {
  const admissions = useHealthcareStore((s) => s.admissions);
  const approveDischargeDoctor = useHealthcareStore((s) => s.approveDischargeDoctor);
  const clearDischargeBilling = useHealthcareStore((s) => s.clearDischargeBilling);
  const completeDischarge = useHealthcareStore((s) => s.completeDischarge);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [summaryTarget, setSummaryTarget] = useState<Admission | null>(null);
  const [summaryText, setSummaryText] = useState(
    "Patient stabilized, vitals normal. Follow up in OPD after 7 days with discharge medications."
  );

  const activeOrPending = admissions.filter(
    (a) => a.status !== "Admission Requested"
  );

  const handleFinalize = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summaryTarget) return;
    const ok = completeDischarge(summaryTarget.id, summaryText);
    if (ok) {
      addToast({ title: "Patient Discharged", description: `${summaryTarget.patientName} discharged and bed released.`, variant: "success" });
      setSummaryTarget(null);
    } else {
      addToast({
        title: "Discharge Blocked",
        description: "Both Doctor Approval and Billing Clearance are required before discharge.",
        variant: "danger",
      });
    }
  };

  const columns: ColumnDef<Admission, unknown>[] = [
    { accessorKey: "id", header: "Admission ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "bedNumber", header: "Bed", cell: ({ row }) => <span className="font-mono text-xs">{row.original.bedNumber ?? "—"}</span> },
    {
      accessorKey: "doctorDischargeApproved",
      header: "Doctor Approval",
      cell: ({ row }) =>
        row.original.doctorDischargeApproved ? (
          <Badge variant="success">Approved</Badge>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => approveDischargeDoctor(row.original.id)}>
            Approve
          </Button>
        ),
    },
    {
      accessorKey: "billingCleared",
      header: "Billing Clearance",
      cell: ({ row }) =>
        row.original.billingCleared ? (
          <Badge variant="success">Cleared</Badge>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => clearDischargeBilling(row.original.id)}>
            Clear Bill
          </Button>
        ),
    },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Discharge",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status === "Discharged" ? (
          <span className="text-xs text-[#6B7280] tabular-nums">{formatDate(row.original.dischargeDate)}</span>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={() => setSummaryTarget(row.original)}
          >
            Finalize
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Discharge Management & Clearance" />

      <DataTable
        data={activeOrPending as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search admission ID, patient..."
        exportFilename="cityhospital-discharges"
      />

      <Modal
        open={Boolean(summaryTarget)}
        onClose={() => setSummaryTarget(null)}
        title={`Discharge Summary — ${summaryTarget?.patientName ?? ""}`}
        subtitle="Discharge requires both Doctor Approval and Billing Clearance."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={triggerPrint}>
              <Printer className="w-3.5 h-3.5" />
              Print Summary
            </Button>
            <Button variant="primary" type="submit" form="discharge-form">
              Complete Discharge
            </Button>
          </>
        }
      >
        <form id="discharge-form" onSubmit={handleFinalize} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2 p-3 bg-[#F7F8FA] border border-[#E5E7EB] rounded">
            <div>Doctor Approval: <Badge variant={summaryTarget?.doctorDischargeApproved ? "success" : "danger"}>{summaryTarget?.doctorDischargeApproved ? "Approved" : "Pending"}</Badge></div>
            <div>Billing Clearance: <Badge variant={summaryTarget?.billingCleared ? "success" : "danger"}>{summaryTarget?.billingCleared ? "Cleared" : "Pending"}</Badge></div>
          </div>
          <FieldWrapper label="Final Diagnosis & Treatment Summary" required>
            <Textarea rows={4} value={summaryText} onChange={(e) => setSummaryText(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
