"use client";

import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select, Textarea } from "@/components/ui/FormFields";
import { formatDate } from "@/lib/utils";
import type { Appointment, AppointmentStatus } from "@/types/healthcare";

export default function AppointmentsPage() {
  const appointments = useHealthcareStore((s) => s.appointments);
  const patients = useHealthcareStore((s) => s.patients);
  const doctors = useHealthcareStore((s) => s.doctors);
  const departments = useHealthcareStore((s) => s.departments);
  const bookAppointment = useHealthcareStore((s) => s.bookAppointment);
  const updateAppointmentStatus = useHealthcareStore((s) => s.updateAppointmentStatus);
  const checkInAppointment = useHealthcareStore((s) => s.checkInAppointment);
  const activeRole = useHealthcareStore((s) => s.settings.activeRole);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [view, setView] = useState("daily");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);

  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [date, setDate] = useState("2026-12-30");
  const [time, setTime] = useState("11:30");
  const [consultType, setConsultType] = useState<Appointment["consultationType"]>("OPD");
  const [reason, setReason] = useState("Specialist consultation");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    const today = "2026-12-30";
    return appointments.filter((a) => {
      if (activeRole === "Patient" && a.patientId !== "PAT-2026-0001") return false;
      if (activeRole === "Doctor" && a.doctorId !== "DOC-001") return false;
      if (view === "daily" && a.date !== today) return false;
      if (view === "weekly" && a.date < "2026-12-23") return false;
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      return true;
    });
  }, [appointments, activeRole, view, statusFilter]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const doc = doctors.find((d) => d.id === doctorId);
    const id = `APT-2026-${String(appointments.length + 1).padStart(4, "0")}`;
    bookAppointment({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      doctorId,
      doctorName: doc?.fullName ?? "Doctor",
      department: doc?.department ?? departments[0].name,
      date,
      time,
      consultationType: consultType,
      reason,
      notes,
      status: "Scheduled",
      tokenNumber: null,
    });
    addToast({ title: "Appointment Booked", description: `${id} scheduled for ${date} ${time}`, variant: "success" });
    setModalOpen(false);
  };

  const columns: ColumnDef<Appointment, unknown>[] = [
    { accessorKey: "id", header: "Appt ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "date", header: "Date & Time", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.date)} · {row.original.time}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "doctorName", header: "Doctor", cell: ({ row }) => <span className="text-xs">{row.original.doctorName}</span> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.department}</span> },
    { accessorKey: "consultationType", header: "Type", cell: ({ row }) => <span className="text-xs">{row.original.consultationType}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "actions",
      header: "Workflow",
      enableSorting: false,
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="flex items-center gap-1">
            {activeRole !== "Patient" && (a.status === "Scheduled" || a.status === "Confirmed") && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  checkInAppointment(a.id);
                  addToast({ title: "Checked In", description: `OPD Token generated for ${a.patientName}`, variant: "success" });
                }}
              >
                Check In
              </Button>
            )}
            {a.status !== "Cancelled" && a.status !== "Completed" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => updateAppointmentStatus(a.id, "Cancelled")}
              >
                Cancel
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const statuses: AppointmentStatus[] = [
    "Scheduled", "Confirmed", "Checked In", "In Consultation", "Completed", "Cancelled", "No Show",
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Appointment Management"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Book Appointment
          </Button>
        }
      />

      <Tabs
        activeTab={view}
        onChange={setView}
        tabs={[
          { id: "daily", label: "Daily (Today)" },
          { id: "weekly", label: "Weekly View" },
          { id: "monthly", label: "All / Monthly", count: appointments.length },
        ]}
      />

      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as ColumnDef<Record<string, unknown>, unknown>[]}
        searchPlaceholder="Search appointment ID, patient, doctor..."
        exportFilename="cityhospital-appointments"
        toolbarExtra={
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs">
            <option value="ALL">All Statuses</option>
            {statuses.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Book Appointment"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="appt-form">Book Slot</Button>
          </>
        }
      >
        <form id="appt-form" onSubmit={handleBook} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldWrapper label="Patient" required className="sm:col-span-2">
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 100).map((p) => (
                <option key={p.id} value={p.id}>{p.fullName} ({p.id})</option>
              ))}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Doctor" required className="sm:col-span-2">
            <Select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.fullName} — {d.department} ({d.availability})</option>
              ))}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Date" required>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Time" required>
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Consultation Type" required>
            <Select value={consultType} onChange={(e) => setConsultType(e.target.value as Appointment["consultationType"])}>
              <option value="OPD">OPD</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Teleconsultation">Teleconsultation</option>
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Reason for Visit" required>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Notes" className="sm:col-span-2">
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
