"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { downloadDemoDocument, formatDate, formatDateTime, formatINR } from "@/lib/utils";

export default function PatientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const patients = useHealthcareStore((s) => s.patients);
  const appointments = useHealthcareStore((s) => s.appointments);
  const prescriptions = useHealthcareStore((s) => s.prescriptions);
  const labRecords = useHealthcareStore((s) => s.labRecords);
  const admissions = useHealthcareStore((s) => s.admissions);
  const invoices = useHealthcareStore((s) => s.invoices);
  const clinicalNotes = useHealthcareStore((s) => s.clinicalNotes);

  const patient = patients.find((p) => p.id === id);
  const [tab, setTab] = useState("personal");

  if (!patient) {
    return (
      <div className="space-y-4">
        <PageHeader title="Patient Not Found" />
        <Link href="/healthcare/patients" className="text-xs text-[#2563EB] hover:underline">
          Back to Patient Directory
        </Link>
      </div>
    );
  }

  const patAppts = appointments.filter((a) => a.patientId === id);
  const patRx = prescriptions.filter((r) => r.patientId === id);
  const patLabs = labRecords.filter((l) => l.patientId === id);
  const patAdms = admissions.filter((a) => a.patientId === id);
  const patInvs = invoices.filter((i) => i.patientId === id);
  const patNotes = clinicalNotes.filter((n) => n.patientId === id);

  return (
    <div className="space-y-4">
      <PageHeader
        title={`${patient.fullName} (${patient.id})`}
        actions={
          <Link href="/healthcare/appointments">
            <Button variant="primary">Book Appointment</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white border border-[#E5E7EB] rounded-md p-3">
          <div className="text-[11px] uppercase text-[#6B7280]">Status</div>
          <div className="mt-1"><Badge>{patient.status}</Badge></div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-md p-3">
          <div className="text-[11px] uppercase text-[#6B7280]">Gender / Blood</div>
          <div className="mt-1 text-xs font-semibold">{patient.gender} · {patient.bloodGroup}</div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-md p-3">
          <div className="text-[11px] uppercase text-[#6B7280]">Department</div>
          <div className="mt-1 text-xs font-semibold truncate">{patient.primaryDepartment}</div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-md p-3">
          <div className="text-[11px] uppercase text-[#6B7280]">Insurance</div>
          <div className="mt-1 text-xs font-semibold truncate">{patient.insuranceProvider}</div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-md p-3">
          <div className="text-[11px] uppercase text-[#6B7280]">Registered</div>
          <div className="mt-1 text-xs font-semibold tabular-nums">{formatDate(patient.registrationDate)}</div>
        </div>
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: "personal", label: "Personal Info" },
          { id: "history", label: "Medical History" },
          { id: "allergies", label: "Allergies", count: patient.allergies.length },
          { id: "appointments", label: "Appointments", count: patAppts.length },
          { id: "prescriptions", label: "Prescriptions", count: patRx.length },
          { id: "labs", label: "Lab Reports", count: patLabs.length },
          { id: "admissions", label: "Admissions", count: patAdms.length },
          { id: "billing", label: "Billing", count: patInvs.length },
          { id: "notes", label: "Clinical Notes", count: patNotes.length },
          { id: "docs", label: "Documents" },
          { id: "timeline", label: "Activity Timeline" },
        ]}
      />

      {tab === "personal" && (
        <Card>
          <CardHeader title="Demographics & Guardian Information" />
          <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-[#E5E7EB]"><span className="text-[#6B7280]">Date of Birth</span><span className="tabular-nums">{formatDate(patient.dob)}</span></div>
            <div className="flex justify-between py-1.5 border-b border-[#E5E7EB]"><span className="text-[#6B7280]">Phone</span><span className="tabular-nums">{patient.phone}</span></div>
            <div className="flex justify-between py-1.5 border-b border-[#E5E7EB]"><span className="text-[#6B7280]">Email</span><span>{patient.email}</span></div>
            <div className="flex justify-between py-1.5 border-b border-[#E5E7EB]"><span className="text-[#6B7280]">Emergency Contact</span><span className="tabular-nums">{patient.emergencyContact}</span></div>
            <div className="flex justify-between py-1.5 border-b border-[#E5E7EB]"><span className="text-[#6B7280]">Guardian</span><span>{patient.guardianName} ({patient.guardianRelation})</span></div>
            <div className="flex justify-between py-1.5 border-b border-[#E5E7EB]"><span className="text-[#6B7280]">Policy Number</span><span className="font-mono">{patient.insurancePolicyNo}</span></div>
            <div className="flex justify-between py-1.5 sm:col-span-2"><span className="text-[#6B7280]">Address</span><span>{patient.address}, {patient.city}, {patient.state}</span></div>
          </CardBody>
        </Card>
      )}

      {tab === "history" && (
        <Card>
          <CardHeader title="Medical History" />
          <CardBody className="space-y-2 text-xs">
            {patient.medicalHistory.map((h, i) => (
              <div key={i} className="p-2.5 border border-[#E5E7EB] rounded bg-[#F7F8FA]">{h}</div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "allergies" && (
        <Card>
          <CardHeader title="Recorded Allergies" />
          <CardBody className="flex flex-wrap gap-2">
            {patient.allergies.map((a, i) => (
              <Badge key={i} variant={a === "None Known" ? "neutral" : "danger"}>{a}</Badge>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "appointments" && (
        <Card>
          <CardHeader title="Appointments" />
          <CardBody className="p-0 divide-y divide-[#E5E7EB] text-xs">
            {patAppts.length === 0 ? <div className="p-4 text-[#6B7280]">No appointments found.</div> : patAppts.map((a) => (
              <div key={a.id} className="px-4 py-2.5 flex justify-between">
                <div><span className="font-mono font-semibold">{a.id}</span> · {a.doctorName} ({a.department}) · {formatDate(a.date)} {a.time}</div>
                <Badge>{a.status}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "prescriptions" && (
        <Card>
          <CardHeader title="Prescriptions" />
          <CardBody className="p-0 divide-y divide-[#E5E7EB] text-xs">
            {patRx.length === 0 ? <div className="p-4 text-[#6B7280]">No prescriptions recorded.</div> : patRx.map((r) => (
              <div key={r.id} className="px-4 py-2.5 flex justify-between">
                <div><span className="font-mono font-semibold">{r.id}</span> · {r.diagnosis} ({r.items.length} meds) · {r.doctorName}</div>
                <Badge>{r.status}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "labs" && (
        <Card>
          <CardHeader title="Laboratory Reports" />
          <CardBody className="p-0 divide-y divide-[#E5E7EB] text-xs">
            {patLabs.length === 0 ? <div className="p-4 text-[#6B7280]">No lab reports.</div> : patLabs.map((l) => (
              <div key={l.id} className="px-4 py-2.5 flex justify-between">
                <div><span className="font-mono font-semibold">{l.id}</span> · {l.testName} · Result: <strong>{l.resultValue}</strong> ({l.referenceRange})</div>
                <Badge>{l.status}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "admissions" && (
        <Card>
          <CardHeader title="IPD Admissions" />
          <CardBody className="p-0 divide-y divide-[#E5E7EB] text-xs">
            {patAdms.length === 0 ? <div className="p-4 text-[#6B7280]">No inpatient admissions.</div> : patAdms.map((a) => (
              <div key={a.id} className="px-4 py-2.5 flex justify-between">
                <div><span className="font-mono font-semibold">{a.id}</span> · {a.ward} ({a.bedNumber ?? "Unassigned"}) · {a.diagnosis}</div>
                <Badge>{a.status}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "billing" && (
        <Card>
          <CardHeader title="Billing History" />
          <CardBody className="p-0 divide-y divide-[#E5E7EB] text-xs">
            {patInvs.length === 0 ? <div className="p-4 text-[#6B7280]">No invoices.</div> : patInvs.map((inv) => (
              <div key={inv.id} className="px-4 py-2.5 flex justify-between">
                <div><span className="font-mono font-semibold">{inv.id}</span> · {inv.billType} · {formatDate(inv.issueDate)}</div>
                <div className="flex items-center gap-2"><span className="tabular-nums font-semibold">{formatINR(inv.totalAmount)}</span><Badge>{inv.status}</Badge></div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "notes" && (
        <Card>
          <CardHeader title="Clinical Notes" />
          <CardBody className="p-0 divide-y divide-[#E5E7EB] text-xs">
            {patNotes.length === 0 ? <div className="p-4 text-[#6B7280]">No clinical notes.</div> : patNotes.map((n) => (
              <div key={n.id} className="p-4">
                <div className="flex justify-between text-[#6B7280] mb-1"><span>{n.authorName} ({n.authorRole})</span><span className="tabular-nums">{formatDateTime(n.date)}</span></div>
                <div className="text-[#172B4D]">{n.content}</div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "docs" && (
        <Card>
          <CardHeader title="Patient Documents" />
          <CardBody className="flex items-center justify-between text-xs">
            <div>
              <div className="font-medium">Patient Registration Summary ({patient.id})</div>
              <div className="text-[#6B7280]">Demo medical record export</div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                downloadDemoDocument(
                  `${patient.id}-summary.txt`,
                  `CITY HOSPITAL — PATIENT RECORD\nID: ${patient.id}\nName: ${patient.fullName}\nDOB: ${patient.dob}\nBlood Group: ${patient.bloodGroup}\nAllergies: ${patient.allergies.join(", ")}\n`
                )
              }
            >
              Download Summary
            </Button>
          </CardBody>
        </Card>
      )}

      {tab === "timeline" && (
        <Card>
          <CardHeader title="Activity Timeline" />
          <CardBody className="space-y-3 text-xs">
            <div className="p-2.5 border border-[#E5E7EB] rounded">Registered on {formatDate(patient.registrationDate)} in {patient.primaryDepartment}.</div>
            {patAppts.slice(0, 5).map((a) => (
              <div key={a.id} className="p-2.5 border border-[#E5E7EB] rounded">
                Appointment {a.id} with {a.doctorName} — {a.status} ({formatDate(a.date)})
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
