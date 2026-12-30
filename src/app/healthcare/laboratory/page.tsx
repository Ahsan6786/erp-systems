"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Printer } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDate, triggerPrint } from "@/lib/utils";
import type { LabCategory, LabRecord } from "@/types/healthcare";

export default function LaboratoryPage() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") ?? "ALL";

  const labRecords = useHealthcareStore((s) => s.labRecords);
  const patients = useHealthcareStore((s) => s.patients);
  const doctors = useHealthcareStore((s) => s.doctors);
  const requestLabTest = useHealthcareStore((s) => s.requestLabTest);
  const updateLabRecord = useHealthcareStore((s) => s.updateLabRecord);
  const verifyLabReport = useHealthcareStore((s) => s.verifyLabReport);
  const activeRole = useHealthcareStore((s) => s.settings.activeRole);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [catFilter, setCatFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [reqOpen, setReqOpen] = useState(false);
  const [resultTarget, setResultTarget] = useState<LabRecord | null>(null);
  const [reportTarget, setReportTarget] = useState<LabRecord | null>(null);

  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [testName, setTestName] = useState("Complete Blood Count (CBC)");
  const [category, setCategory] = useState<LabCategory>("Hematology");
  const [resultVal, setResultVal] = useState("13.4");
  const [isAbnormal, setIsAbnormal] = useState(false);

  const filtered = useMemo(() => {
    return labRecords.filter((l) => {
      if (activeRole === "Patient" && l.patientId !== "PAT-2026-0001") return false;
      if (activeRole === "Doctor" && l.doctorId !== "DOC-001") return false;
      if (catFilter !== "ALL" && l.category !== catFilter) return false;
      if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
      return true;
    });
  }, [labRecords, activeRole, catFilter, statusFilter]);

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const doc = doctors.find((d) => d.id === doctorId);
    const id = `LAB-2026-${String(labRecords.length + 1).padStart(4, "0")}`;
    requestLabTest({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      doctorId,
      doctorName: doc?.fullName ?? "Doctor",
      testName,
      category,
      requestDate: "2026-12-30",
      sampleCollectedAt: null,
      resultValue: "Pending",
      unit: "mg/dL",
      referenceRange: "Normal Range",
      isAbnormal: false,
      verifiedBy: null,
      fee: 750,
      billed: false,
      status: "Requested",
    });
    addToast({ title: "Lab Test Requested", description: `${id} — ${testName}`, variant: "success" });
    setReqOpen(false);
  };

  const columns: ColumnDef<LabRecord, unknown>[] = [
    { accessorKey: "id", header: "Lab ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "testName", header: "Test", cell: ({ row }) => <div className="text-xs"><div>{row.original.testName}</div><div className="text-[10px] text-[#6B7280]">{row.original.category}</div></div> },
    {
      accessorKey: "resultValue",
      header: "Result",
      cell: ({ row }) => (
        <span className={`text-xs font-mono ${row.original.isAbnormal ? "text-[#DC2626] font-semibold" : "text-[#172B4D]"}`}>
          {row.original.resultValue} {row.original.isAbnormal ? "(Abnormal)" : ""}
        </span>
      ),
    },
    { accessorKey: "requestDate", header: "Date", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.requestDate)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "workflow",
      header: "Action",
      enableSorting: false,
      cell: ({ row }) => {
        const l = row.original;
        if (activeRole === "Patient") {
          return l.status === "Completed" ? (
            <Button variant="ghost" size="sm" onClick={() => setReportTarget(l)}>View Report</Button>
          ) : (
            <span className="text-xs text-[#6B7280]">In Progress</span>
          );
        }
        if (l.status === "Requested") {
          return <Button variant="secondary" size="sm" onClick={() => updateLabRecord(l.id, { status: "Sample Collected", sampleCollectedAt: new Date().toISOString().slice(0, 19) })}>Collect Sample</Button>;
        }
        if (l.status === "Sample Collected") {
          return <Button variant="secondary" size="sm" onClick={() => updateLabRecord(l.id, { status: "Processing" })}>Process</Button>;
        }
        if (l.status === "Processing") {
          return <Button variant="secondary" size="sm" onClick={() => { setResultTarget(l); setResultVal("13.2"); setIsAbnormal(false); }}>Enter Result</Button>;
        }
        if (l.status === "Awaiting Verification") {
          return <Button variant="primary" size="sm" onClick={() => { verifyLabReport(l.id); addToast({ title: "Lab Verified & Billed", description: l.id, variant: "success" }); }}>Verify &amp; Bill</Button>;
        }
        if (l.status === "Completed") {
          return <Button variant="ghost" size="sm" onClick={() => setReportTarget(l)}>View Report</Button>;
        }
        return null;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={activeRole === "Patient" ? "My Laboratory Reports" : "Laboratory Management"}
        actions={
          activeRole !== "Patient" ? (
            <Button variant="primary" onClick={() => setReqOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Request Lab Test
            </Button>
          ) : undefined
        }
      />

      <div className="px-4 py-2 bg-[#FFFBEB] border border-[#FDE68A] rounded-md text-xs text-[#92400E]">
        <strong>Demonstration Notice:</strong> All laboratory results and reference ranges shown are simulated demonstration data and must not be used for actual clinical decisions.
      </div>

      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search lab ID, patient, test name..."
        exportFilename="cityhospital-lab-records"
        toolbarExtra={
          <div className="flex flex-wrap gap-2">
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
              <option value="ALL">All Categories</option>
              {["Hematology", "Biochemistry", "Microbiology", "Pathology", "Immunology", "Clinical Chemistry"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
              <option value="ALL">All Statuses</option>
              {["Requested", "Sample Collected", "Processing", "Awaiting Verification", "Completed"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        }
      />

      <Modal
        open={reqOpen}
        onClose={() => setReqOpen(false)}
        title="Request Laboratory Test"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReqOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="lab-req-form">Submit Request</Button>
          </>
        }
      >
        <form id="lab-req-form" onSubmit={handleRequest} className="space-y-3">
          <FieldWrapper label="Patient" required>
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Ordering Doctor" required>
            <Select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Test Name" required>
            <Input value={testName} onChange={(e) => setTestName(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Category" required>
            <Select value={category} onChange={(e) => setCategory(e.target.value as LabCategory)}>
              {["Hematology", "Biochemistry", "Microbiology", "Pathology", "Immunology", "Clinical Chemistry"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </FieldWrapper>
        </form>
      </Modal>

      <Modal
        open={Boolean(resultTarget)}
        onClose={() => setResultTarget(null)}
        title={`Enter Lab Result — ${resultTarget?.id ?? ""}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResultTarget(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (resultTarget) {
                  updateLabRecord(resultTarget.id, {
                    resultValue: resultVal,
                    isAbnormal,
                    status: "Awaiting Verification",
                  });
                  addToast({ title: "Result Recorded", description: "Sent for pathologist verification.", variant: "info" });
                }
                setResultTarget(null);
              }}
            >
              Submit for Verification
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <FieldWrapper label={`Result Value (${resultTarget?.unit ?? ""})`} required>
            <Input value={resultVal} onChange={(e) => setResultVal(e.target.value)} required />
          </FieldWrapper>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isAbnormal} onChange={(e) => setIsAbnormal(e.target.checked)} />
            <span>Flag as Abnormal Result</span>
          </label>
        </div>
      </Modal>

      <Modal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title={`Diagnostic Lab Report — ${reportTarget?.id ?? ""}`}
        size="md"
        footer={
          <Button variant="primary" onClick={triggerPrint}>
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </Button>
        }
      >
        {reportTarget && (
          <div className="p-4 border border-[#E5E7EB] rounded text-xs space-y-3 print-full">
            <div className="flex justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <div className="font-bold text-sm">City Hospital — Pathology Lab</div>
                <div className="text-[#6B7280]">Pune, Maharashtra</div>
              </div>
              <div className="text-right font-mono">{reportTarget.id}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>Patient: <strong>{reportTarget.patientName}</strong> ({reportTarget.patientId})</div>
              <div>Ref. Doctor: <strong>{reportTarget.doctorName}</strong></div>
              <div>Category: {reportTarget.category}</div>
              <div>Date: {formatDate(reportTarget.requestDate)}</div>
            </div>
            <table className="w-full border border-[#E5E7EB]">
              <thead>
                <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB]">
                  <th className="p-2 text-left">Test</th>
                  <th className="p-2 text-left">Result</th>
                  <th className="p-2 text-left">Reference Range</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 font-medium">{reportTarget.testName}</td>
                  <td className={`p-2 font-mono ${reportTarget.isAbnormal ? "text-[#DC2626] font-semibold" : ""}`}>
                    {reportTarget.resultValue} {reportTarget.unit}
                  </td>
                  <td className="p-2 font-mono">{reportTarget.referenceRange}</td>
                </tr>
              </tbody>
            </table>
            <div className="text-[11px] text-[#6B7280]">Verified by: {reportTarget.verifiedBy ?? "Pathologist"} · Demo Data Only</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
