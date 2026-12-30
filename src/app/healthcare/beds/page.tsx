"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Select } from "@/components/ui/FormFields";
import { formatINR } from "@/lib/utils";
import type { Bed, WardCategory } from "@/types/healthcare";

const WARDS: WardCategory[] = [
  "General Ward",
  "Semi-Private Ward",
  "Private Ward",
  "ICU",
  "NICU",
  "PICU",
  "Emergency",
  "Maternity",
];

export default function BedsPage() {
  const searchParams = useSearchParams();
  const initialWard = searchParams.get("ward") ?? "ALL";

  const beds = useHealthcareStore((s) => s.beds);
  const admissions = useHealthcareStore((s) => s.admissions);
  const allocateBedToAdmission = useHealthcareStore((s) => s.allocateBedToAdmission);
  const updateBedStatus = useHealthcareStore((s) => s.updateBedStatus);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [wardFilter, setWardFilter] = useState(initialWard);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [admissionId, setAdmissionId] = useState("");

  const activeAdmissions = useMemo(
    () => admissions.filter((a) => a.status !== "Discharged"),
    [admissions]
  );

  const filtered = useMemo(() => {
    return beds.filter((b) => {
      if (wardFilter !== "ALL" && b.ward !== wardFilter) return false;
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      return true;
    });
  }, [beds, wardFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: beds.length,
    available: beds.filter((b) => b.status === "Available").length,
    occupied: beds.filter((b) => b.status === "Occupied").length,
    reserved: beds.filter((b) => b.status === "Reserved").length,
    maintenance: beds.filter((b) => b.status === "Maintenance").length,
  }), [beds]);

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBed || !admissionId) return;
    const ok = allocateBedToAdmission(admissionId, selectedBed.id);
    if (ok) {
      addToast({ title: "Bed Allocated", description: `${selectedBed.bedNumber} assigned.`, variant: "success" });
    } else {
      addToast({ title: "Cannot Assign Bed", description: "Bed is already occupied or in maintenance.", variant: "danger" });
    }
    setSelectedBed(null);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Bed & Ward Management" />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <KpiCard label="Total Beds" value={stats.total} />
        <KpiCard label="Available" value={stats.available} tone="success" />
        <KpiCard label="Occupied" value={stats.occupied} tone="info" />
        <KpiCard label="Reserved" value={stats.reserved} tone="warning" />
        <KpiCard label="Maintenance" value={stats.maintenance} tone="danger" />
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-white border border-[#E5E7EB] rounded-md p-3">
        <select value={wardFilter} onChange={(e) => setWardFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs">
          <option value="ALL">All Ward Categories</option>
          {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs">
          <option value="ALL">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Reserved">Reserved</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <span className="ml-auto text-xs text-[#6B7280] tabular-nums">Showing {filtered.length} beds</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filtered.map((bed) => (
          <div
            key={bed.id}
            onClick={() => {
              setSelectedBed(bed);
              setAdmissionId(activeAdmissions[0]?.id ?? "");
            }}
            className="p-3 bg-white border border-[#E5E7EB] rounded-md hover:border-[#2563EB] cursor-pointer transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono text-xs font-semibold text-[#172B4D]">{bed.bedNumber}</span>
              <Badge>{bed.status}</Badge>
            </div>
            <div className="text-[11px] text-[#6B7280] truncate">{bed.ward}</div>
            <div className="text-[11px] font-medium text-[#172B4D] truncate">
              {bed.assignedPatientName ?? formatINR(bed.dailyCharge) + "/day"}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(selectedBed)}
        onClose={() => setSelectedBed(null)}
        title={`Bed ${selectedBed?.bedNumber ?? ""} — ${selectedBed?.ward ?? ""}`}
        size="sm"
      >
        {selectedBed && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-[#F7F8FA] border border-[#E5E7EB] rounded space-y-1">
              <div>Status: <Badge>{selectedBed.status}</Badge></div>
              <div>Daily Charge: <strong>{formatINR(selectedBed.dailyCharge)}</strong></div>
              {selectedBed.assignedPatientName && (
                <div>Assigned Patient: <strong>{selectedBed.assignedPatientName}</strong> ({selectedBed.admissionId})</div>
              )}
            </div>

            {selectedBed.status === "Occupied" ? (
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    updateBedStatus(selectedBed.id, "Available");
                    addToast({ title: "Bed Released", description: `${selectedBed.bedNumber} is now Available.`, variant: "info" });
                    setSelectedBed(null);
                  }}
                >
                  Release Bed
                </Button>
              </div>
            ) : (
              <form onSubmit={handleAssign} className="space-y-3">
                <FieldWrapper label="Allocate to IPD Admission">
                  <Select value={admissionId} onChange={(e) => setAdmissionId(e.target.value)}>
                    {activeAdmissions.slice(0, 40).map((a) => (
                      <option key={a.id} value={a.id}>{a.id} — {a.patientName}</option>
                    ))}
                  </Select>
                </FieldWrapper>
                <div className="flex justify-between">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      updateBedStatus(selectedBed.id, selectedBed.status === "Maintenance" ? "Available" : "Maintenance");
                      setSelectedBed(null);
                    }}
                  >
                    {selectedBed.status === "Maintenance" ? "Mark Available" : "Mark Maintenance"}
                  </Button>
                  <Button variant="primary" type="submit" disabled={selectedBed.status === "Maintenance"}>
                    Allocate Bed
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
