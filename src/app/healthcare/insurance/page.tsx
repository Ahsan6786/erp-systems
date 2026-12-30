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
import type { ClaimStatus, InsuranceClaim } from "@/types/healthcare";

const CLAIM_FLOW: ClaimStatus[] = ["Draft", "Submitted", "Under Review", "Approved", "Settled"];

export default function InsurancePage() {
  const claims = useHealthcareStore((s) => s.claims);
  const patients = useHealthcareStore((s) => s.patients);
  const addClaim = useHealthcareStore((s) => s.addClaim);
  const updateClaimStatus = useHealthcareStore((s) => s.updateClaimStatus);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [provider, setProvider] = useState("Star Health Insurance");
  const [claimedAmount, setClaimedAmount] = useState("65000");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const id = `CLM-2026-${String(claims.length + 1).padStart(3, "0")}`;
    addClaim({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      provider,
      policyNumber: pat?.insurancePolicyNo ?? "POL-20269000",
      preAuthCode: `PA-${Date.now().toString().slice(-5)}`,
      admissionId: null,
      claimedAmount: Number(claimedAmount) || 50000,
      approvedAmount: 0,
      submittedDate: "2026-12-30",
      status: "Draft",
    });
    addToast({ title: "Insurance Claim Created", description: id, variant: "success" });
    setModalOpen(false);
  };

  const columns: ColumnDef<InsuranceClaim, unknown>[] = [
    { accessorKey: "id", header: "Claim ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "provider", header: "Provider / Policy", cell: ({ row }) => <div className="text-xs"><div>{row.original.provider}</div><div className="font-mono text-[10px] text-[#6B7280]">{row.original.policyNumber} · PreAuth: {row.original.preAuthCode}</div></div> },
    { accessorKey: "claimedAmount", header: "Claimed", cell: ({ row }) => <span className="text-xs tabular-nums">{formatINR(row.original.claimedAmount)}</span> },
    { accessorKey: "approvedAmount", header: "Approved", cell: ({ row }) => <span className="text-xs text-[#065F46] tabular-nums">{formatINR(row.original.approvedAmount)}</span> },
    { accessorKey: "submittedDate", header: "Date", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.submittedDate)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Workflow",
      enableSorting: false,
      cell: ({ row }) => {
        const idx = CLAIM_FLOW.indexOf(row.original.status);
        const next = idx >= 0 && idx < CLAIM_FLOW.length - 1 ? CLAIM_FLOW[idx + 1] : null;
        if (!next) return <span className="text-xs text-[#6B7280]">Closed</span>;
        return (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const appAmt = next === "Approved" ? Math.round(row.original.claimedAmount * 0.9) : undefined;
              updateClaimStatus(row.original.id, next, appAmt);
              addToast({ title: "Claim Updated", description: `${row.original.id} → ${next}`, variant: "info" });
            }}
          >
            Mark {next}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Insurance & Claims Management"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            New Claim
          </Button>
        }
      />

      <DataTable
        data={claims as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search claim ID, patient, provider..."
        exportFilename="cityhospital-insurance-claims"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Insurance Claim"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="clm-form">Create Claim</Button>
          </>
        }
      >
        <form id="clm-form" onSubmit={handleCreate} className="space-y-3">
          <FieldWrapper label="Patient" required>
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Insurance Provider" required>
            <Input value={provider} onChange={(e) => setProvider(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Claimed Amount (INR)" required>
            <Input type="number" value={claimedAmount} onChange={(e) => setClaimedAmount(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
