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
import { formatDate } from "@/lib/utils";
import type { SurgeryRecord, SurgeryStatus } from "@/types/healthcare";

const OT_FLOW: SurgeryStatus[] = ["Requested", "Approved", "Scheduled", "In Progress", "Completed"];

export default function OperationTheatrePage() {
  const surgeries = useHealthcareStore((s) => s.surgeries);
  const patients = useHealthcareStore((s) => s.patients);
  const doctors = useHealthcareStore((s) => s.doctors);
  const addSurgery = useHealthcareStore((s) => s.addSurgery);
  const updateSurgeryStatus = useHealthcareStore((s) => s.updateSurgeryStatus);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [surgeonId, setSurgeonId] = useState(doctors[0]?.id ?? "");
  const [otRoom, setOtRoom] = useState("OT-1");
  const [procedureName, setProcedureName] = useState("");
  const [scheduledDate, setScheduledDate] = useState("2026-12-31");
  const [scheduledTime, setScheduledTime] = useState("10:00");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const doc = doctors.find((d) => d.id === surgeonId);
    const id = `OT-2026-${String(surgeries.length + 1).padStart(3, "0")}`;
    addSurgery({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      otRoom,
      procedureName,
      surgeonId,
      surgeonName: doc?.fullName ?? "Surgeon",
      anaesthetistName: "Dr. Prashant Joshi (MD Anaesthesia)",
      scheduledDate,
      scheduledTime,
      preOpChecked: true,
      postOpNotes: "",
      status: "Scheduled",
    });
    addToast({ title: "OT Scheduled", description: `${id} in ${otRoom}`, variant: "success" });
    setModalOpen(false);
    setProcedureName("");
  };

  const columns: ColumnDef<SurgeryRecord, unknown>[] = [
    { accessorKey: "id", header: "Surgery ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "otRoom", header: "OT Room", cell: ({ row }) => <span className="font-mono text-xs font-semibold">{row.original.otRoom}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "procedureName", header: "Procedure", cell: ({ row }) => <span className="text-xs">{row.original.procedureName}</span> },
    { accessorKey: "surgeonName", header: "Surgeon", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.surgeonName}</span> },
    { accessorKey: "scheduledDate", header: "Schedule", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.scheduledDate)} {row.original.scheduledTime}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Workflow",
      enableSorting: false,
      cell: ({ row }) => {
        const idx = OT_FLOW.indexOf(row.original.status);
        const next = idx >= 0 && idx < OT_FLOW.length - 1 ? OT_FLOW[idx + 1] : null;
        if (!next) return <span className="text-xs text-[#6B7280]">Done</span>;
        return (
          <Button variant="secondary" size="sm" onClick={() => updateSurgeryStatus(row.original.id, next)}>
            Mark {next}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Operation Theatre Management"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Schedule Surgery
          </Button>
        }
      />

      <DataTable
        data={surgeries as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search surgery ID, patient, procedure..."
        exportFilename="cityhospital-surgeries"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Operation Theatre"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="ot-form">Schedule</Button>
          </>
        }
      >
        <form id="ot-form" onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper label="Patient" required className="sm:col-span-2">
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Surgeon" required>
            <Select value={surgeonId} onChange={(e) => setSurgeonId(e.target.value)}>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="OT Room" required>
            <Select value={otRoom} onChange={(e) => setOtRoom(e.target.value)}>
              <option value="OT-1">OT-1 (Cardiac / Major)</option>
              <option value="OT-2">OT-2 (Orthopedic)</option>
              <option value="OT-3">OT-3 (Laparoscopic)</option>
              <option value="OT-4">OT-4 (Emergency)</option>
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Procedure Name" required className="sm:col-span-2">
            <Input value={procedureName} onChange={(e) => setProcedureName(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Date" required>
            <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Time" required>
            <Input type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
