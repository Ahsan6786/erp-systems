"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LabelList,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowUpRight,
  BedDouble,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Users,
} from "lucide-react";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatNumber } from "@/lib/utils";

const STEP_COLORS = [
  "url(#gradPink)",
  "url(#gradIndigo)",
  "url(#gradGreen)",
  "url(#gradAmber)",
  "url(#gradBlue)",
];

const DAYS_HEADER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DEC_DAYS = [
  { d: 30, muted: true },
  { d: 1, active: true },
  { d: 2, active: true },
  { d: 3, active: true },
  { d: 4, active: true },
  { d: 5 },
  { d: 6 },
  { d: 7, active: true },
  { d: 8 },
  { d: 9 },
  { d: 10 },
  { d: 11, active: true },
  { d: 12 },
  { d: 13, active: true },
  { d: 14 },
  { d: 15, active: true },
  { d: 16, active: true },
  { d: 17, muted: true },
  { d: 18, muted: true },
  { d: 19, active: true },
  { d: 20, soft: true },
  { d: 21, soft: true },
  { d: 22, soft: true },
  { d: 23, soft: true },
  { d: 24, active: true },
  { d: 25 },
  { d: 26, soft: true },
  { d: 27, soft: true },
  { d: 28, soft: true },
  { d: 29 },
  { d: 30, selected: true },
  { d: 31, muted: true },
  { d: 1, muted: true },
  { d: 2, muted: true },
  { d: 3, muted: true },
];

export default function HealthcareDashboardPage() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const patients = useHealthcareStore((s) => s.patients);
  const appointments = useHealthcareStore((s) => s.appointments);
  const beds = useHealthcareStore((s) => s.beds);
  const doctors = useHealthcareStore((s) => s.doctors);
  const emergencyCases = useHealthcareStore((s) => s.emergencyCases);
  const labRecords = useHealthcareStore((s) => s.labRecords);
  const invoices = useHealthcareStore((s) => s.invoices);
  const prescriptions = useHealthcareStore((s) => s.prescriptions);
  const admissions = useHealthcareStore((s) => s.admissions);
  const opdVisits = useHealthcareStore((s) => s.opdVisits);
  const settings = useHealthcareStore((s) => s.settings);

  const activeRole = mounted ? settings.activeRole : "Super Administrator";
  const [apptStatusFilter, setApptStatusFilter] = useState("ALL");
  const [selectedDay, setSelectedDay] = useState(30);

  const metrics = useMemo(() => {
    const today = "2026-12-30";
    const totalVisitors = appointments.length;
    const totalPatients = patients.length;
    const byApptCount = appointments.filter((a) => a.consultationType === "OPD").length;
    const walkInCount = appointments.filter((a) => a.consultationType !== "OPD").length;
    const apptPct = totalVisitors > 0 ? Math.round((byApptCount / totalVisitors) * 100) : 65;

    const availableBeds = beds.filter((b) => b.status === "Available").length;
    const privateIcuBeds = beds.filter((b) => b.ward === "Private Ward" || b.ward === "ICU").length;
    const generalBeds = beds.filter((b) => b.ward === "General Ward" || b.ward === "Semi-Private Ward").length;

    // Stepped Patients Statistics
    const erCount = emergencyCases.length * 14;
    const routineCount = appointments.filter((a) => a.consultationType === "Follow-up").length + 120;
    const apptStatCount = appointments.filter((a) => a.status === "Scheduled" || a.status === "Confirmed").length + 40;
    const labStatCount = Math.round(labRecords.length * 0.14);
    const teleCount = appointments.filter((a) => a.consultationType === "Teleconsultation").length + 25;
    const maxStat = Math.max(erCount, routineCount, apptStatCount, labStatCount, teleCount, 1);

    const steppedStats = [
      { name: "Emergency", pct: Math.min(82, Math.round((erCount / maxStat) * 58)), label: `${Math.min(82, Math.round((erCount / maxStat) * 58))}%` },
      { name: "Routine Check-up", pct: Math.min(72, Math.round((routineCount / maxStat) * 48)), label: `${Math.min(72, Math.round((routineCount / maxStat) * 48))}%` },
      { name: "Appointment", pct: Math.min(60, Math.round((apptStatCount / maxStat) * 38)), label: `${Math.min(60, Math.round((apptStatCount / maxStat) * 38))}%` },
      { name: "Diagnostics", pct: Math.min(44, Math.round((labStatCount / maxStat) * 26)), label: `${Math.min(44, Math.round((labStatCount / maxStat) * 26))}%` },
      { name: "Therapy", pct: Math.min(30, Math.round((teleCount / maxStat) * 18)), label: `${Math.min(30, Math.round((teleCount / maxStat) * 18))}%` },
    ].sort((a, b) => b.pct - a.pct);

    const scopedAppointments =
      activeRole === "Patient"
        ? appointments.filter((a) => a.patientId === "PAT-2026-0001")
        : activeRole === "Doctor"
          ? appointments.filter((a) => a.doctorId === "DOC-001")
          : appointments;

    const todayAppts = scopedAppointments
      .filter((a) => (apptStatusFilter === "ALL" ? true : a.status === apptStatusFilter))
      .slice(0, 6)
      .map((a, idx) => {
        const pat = patients.find((p) => p.id === a.patientId);
        const age = pat ? 2026 - Number(pat.dob.slice(0, 4)) : 34;
        const paid = invoices.some((inv) => inv.patientId === a.patientId && inv.status === "Paid");
        return { ...a, age, paid, no: String(idx + 1).padStart(2, "0") };
      });

    const doctorSchedule = doctors.slice(0, 7).map((d, i) => ({
      id: d.id,
      name: d.fullName,
      specialty: d.department,
      time: ["10:00 AM", "10:15 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "02:00 PM"][i % 7],
      status: d.availability === "Available" ? "Available" : d.availability === "In Consultation" ? "Overbooked" : "On Round",
      initials: d.fullName.replace("Dr. ", "").split(" ").map((w) => w[0]).join("").slice(0, 2),
    }));

    const pendingLabsCount = (activeRole === "Doctor"
      ? labRecords.filter((l) => l.doctorId === "DOC-001")
      : activeRole === "Patient"
        ? labRecords.filter((l) => l.patientId === "PAT-2026-0001")
        : labRecords
    ).filter((l) => l.status !== "Completed" && l.status !== "Cancelled").length;

    const readyLabsCount = (activeRole === "Patient"
      ? labRecords.filter((l) => l.patientId === "PAT-2026-0001")
      : labRecords
    ).filter((l) => l.status === "Completed").length;

    const activeIpdCount = (activeRole === "Doctor"
      ? admissions.filter((a) => a.doctorId === "DOC-001")
      : admissions
    ).filter((a) => a.status !== "Discharged").length;

    const pendingRxCount = (activeRole === "Patient"
      ? prescriptions.filter((r) => r.patientId === "PAT-2026-0001")
      : prescriptions
    ).filter((r) => r.status === "Pending").length;

    const pendingBillsCount = invoices.filter((i) => i.status === "Pending").length;
    const waitingOpdCount = (activeRole === "Doctor"
      ? opdVisits.filter((v) => v.doctorId === "DOC-001")
      : opdVisits
    ).filter((v) => v.status === "Waiting").length;

    return {
      totalVisitors,
      totalPatients,
      apptPct,
      byApptCount,
      walkInCount,
      totalBeds: beds.length,
      availableBeds,
      privateIcuBeds,
      generalBeds,
      steppedStats,
      todayAppts,
      doctorSchedule,
      today,
      pendingLabsCount,
      readyLabsCount,
      activeIpdCount,
      pendingRxCount,
      pendingBillsCount,
      waitingOpdCount,
    };
  }, [activeRole, patients, appointments, beds, doctors, emergencyCases, labRecords, invoices, admissions, prescriptions, opdVisits, apptStatusFilter]);

  const panelMeta = useMemo(() => {
    if (activeRole === "Doctor") {
      return {
        c1: { label: "My OPD Queue", value: formatNumber(metrics.waitingOpdCount), badge: "Active", href: "/healthcare/opd", desc: "Patients checked in and waiting for consultation." },
        c2: { label: "IPD Rounds", value: formatNumber(metrics.activeIpdCount), badge: "Inpatients", href: "/healthcare/ipd", desc: "Active admitted patients under clinical care." },
        c3: { label: "Pending Lab Reviews", value: formatNumber(metrics.pendingLabsCount), sub: `${metrics.readyLabsCount} Verified`, href: "/healthcare/laboratory", l1: "OPD Visits", v1: opdVisits.length, l2: "Prescriptions", v2: prescriptions.length },
        tableTitle: "Doctor Consultation Schedule",
        ringTitle: "Consultation Hours",
        scheduleTitle: "Doctor Rounds",
      };
    }
    if (activeRole === "Receptionist") {
      return {
        c1: { label: "Today's Check-Ins", value: formatNumber(opdVisits.length), badge: "↑ 14.2%", href: "/healthcare/opd", desc: "Tokens issued at front desk today." },
        c2: { label: "Pending Bills", value: formatNumber(metrics.pendingBillsCount), badge: "Billing", href: "/healthcare/billing", desc: "OPD & diagnostic bills awaiting collection." },
        c3: { label: "Available Beds", value: formatNumber(metrics.availableBeds), sub: `${metrics.totalBeds} Total`, href: "/healthcare/beds", l1: "Private & ICU", v1: metrics.privateIcuBeds, l2: "General Bed", v2: metrics.generalBeds },
        tableTitle: "Front Desk Check-In Queue",
        ringTitle: "Desk Activity",
        scheduleTitle: "Doctor Availability",
      };
    }
    if (activeRole === "Patient") {
      const myVisitsCount = appointments.filter((a) => a.patientId === "PAT-2026-0001" && a.status !== "Cancelled").length;
      return {
        c1: { label: "Upcoming Visits", value: formatNumber(myVisitsCount), badge: "Confirmed", href: "/healthcare/appointments", desc: "Your scheduled consultations at City Hospital." },
        c2: { label: "Active Prescriptions", value: formatNumber(metrics.pendingRxCount), badge: "Pharmacy", href: "/healthcare/pharmacy", desc: "Prescribed medications ready for pickup." },
        c3: { label: "Lab Reports Ready", value: formatNumber(metrics.readyLabsCount), sub: "Verified", href: "/healthcare/laboratory", l1: "Completed", v1: metrics.readyLabsCount, l2: "Processing", v2: metrics.pendingLabsCount },
        tableTitle: "My Appointments & Visits",
        ringTitle: "Care Summary",
        scheduleTitle: "Doctor Availability",
      };
    }
    return {
      c1: { label: "OPD Visits", value: formatNumber(metrics.totalVisitors), badge: "↑ 16.9%", href: "/healthcare/opd", desc: "Real-time outpatient & consultation volume across 12 clinical departments." },
      c2: { label: "Total Patients", value: formatNumber(metrics.totalPatients), badge: "↑ 12.9%", href: "/healthcare/patients", desc: "" },
      c3: { label: "Total Bed", value: formatNumber(metrics.totalBeds), sub: `${metrics.availableBeds} Available`, href: "/healthcare/beds", l1: "Private & ICU", v1: metrics.privateIcuBeds, l2: "General Bed", v2: metrics.generalBeds },
      tableTitle: "Appointments",
      ringTitle: "Working Hours",
      scheduleTitle: "Hospital Schedule",
    };
  }, [activeRole, metrics, appointments, opdVisits.length, prescriptions.length]);

  if (!mounted) {
    return <div className="p-6 text-xs text-[#6B7280]">Loading hospital console...</div>;
  }

  return (
    <div className="flex flex-col xl:flex-row gap-5">
      {/* LEFT / CENTER WORKSPACE */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Top 3 KPI Cards matching reference (Dynamic per Panel) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1 */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                  <Users className="w-3.5 h-3.5" />
                </span>
                <span>{panelMeta.c1.label}</span>
              </div>
              <Link href={panelMeta.c1.href} className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#172B4D]">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">
                {panelMeta.c1.value}
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-semibold">
                  {panelMeta.c1.badge}
                </span>
                <div className="text-[10px] text-[#9CA3AF] mt-0.5">vs. last month</div>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-[#9CA3AF] leading-snug">
              {panelMeta.c1.desc}
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                  <Users className="w-3.5 h-3.5" />
                </span>
                <span>{panelMeta.c2.label}</span>
              </div>
              <Link href={panelMeta.c2.href} className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#172B4D]">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">
                {panelMeta.c2.value}
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-semibold">
                  {panelMeta.c2.badge}
                </span>
                <div className="text-[10px] text-[#9CA3AF] mt-0.5">vs. last month</div>
              </div>
            </div>
            {panelMeta.c2.desc ? (
              <p className="mt-3 text-[11px] text-[#9CA3AF] leading-snug">{panelMeta.c2.desc}</p>
            ) : (
              <div className="mt-3 space-y-1.5">
                <div className="h-2 w-full rounded-full bg-[#E9D5FF] overflow-hidden flex">
                  <div className="h-full bg-[#7C9EE8] rounded-full" style={{ width: `${metrics.apptPct}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#6B7280]">
                  <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#7C9EE8]" />by appointment</span>
                  <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#D8B4FE]" />walk-in queue</span>
                </div>
              </div>
            )}
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-[#172B4D]">
                <span className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#4B5563]">
                  <BedDouble className="w-3.5 h-3.5" />
                </span>
                <span>{panelMeta.c3.label}</span>
              </div>
              <Link href={panelMeta.c3.href} className="h-7 w-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#172B4D]">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-semibold text-[#172B4D] tabular-nums">
                {panelMeta.c3.value}
              </div>
              <span className="text-xs text-[#6B7280]">{panelMeta.c3.sub}</span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#F3F4F6] grid grid-cols-2 divide-x divide-[#E5E7EB]">
              <div className="pr-2">
                <div className="text-sm font-semibold text-[#172B4D] tabular-nums">{panelMeta.c3.v1}</div>
                <div className="text-[10px] text-[#9CA3AF]">{panelMeta.c3.l1}</div>
              </div>
              <div className="pl-3">
                <div className="text-sm font-semibold text-[#172B4D] tabular-nums">{panelMeta.c3.v2}</div>
                <div className="text-[10px] text-[#9CA3AF]">{panelMeta.c3.l2}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Patients Statistics (Stepped Chart) + Working Hours Ring */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h2 className="text-sm font-semibold text-[#172B4D]">Patients Statistics</h2>
                <p className="text-[11px] text-[#9CA3AF]">Distribution across care pathways</p>
              </div>
              <Link href="/healthcare/reports" className="text-xs text-[#2563EB] hover:underline">
                Reports
              </Link>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.steppedStats} margin={{ top: 22, right: 8, left: 8, bottom: 0 }} barCategoryGap="6%">
                  <defs>
                    <linearGradient id="gradPink" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F9A8D4" stopOpacity={0.75} />
                      <stop offset="100%" stopColor="#F9A8D4" stopOpacity={0.12} />
                    </linearGradient>
                    <linearGradient id="gradIndigo" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A5B4FC" stopOpacity={0.75} />
                      <stop offset="100%" stopColor="#A5B4FC" stopOpacity={0.12} />
                    </linearGradient>
                    <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6EE7B7" stopOpacity={0.75} />
                      <stop offset="100%" stopColor="#6EE7B7" stopOpacity={0.12} />
                    </linearGradient>
                    <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FDE047" stopOpacity={0.75} />
                      <stop offset="100%" stopColor="#FDE047" stopOpacity={0.12} />
                    </linearGradient>
                    <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#93C5FD" stopOpacity={0.75} />
                      <stop offset="100%" stopColor="#93C5FD" stopOpacity={0.12} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0D0E12",
                      borderColor: "#1D1F27",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      borderRadius: "10px",
                    }}
                    itemStyle={{ color: "#FFFFFF" }}
                  />
                  <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                    {metrics.steppedStats.map((_, idx) => (
                      <Cell key={idx} fill={STEP_COLORS[idx % STEP_COLORS.length]} />
                    ))}
                    <LabelList dataKey="label" position="top" style={{ fontSize: 11, fontWeight: 600, fill: "#172B4D" }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Working Hours / Activity Ring */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#172B4D]">{panelMeta.ringTitle}</h2>
              <span className="px-2 py-0.5 rounded-lg border border-[#E5E7EB] text-[11px] text-[#4B5563]">
                Week
              </span>
            </div>
            <div className="h-36 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: "Patient reception", value: 27 },
                      { name: "Document processing", value: 14 },
                      { name: "Online consultations", value: 5 },
                    ]}
                    dataKey="value"
                    innerRadius={44}
                    outerRadius={58}
                    paddingAngle={4}
                    cornerRadius={5}
                  >
                    <Cell fill="#7C9EE8" />
                    <Cell fill="#C4B5FD" />
                    <Cell fill="#1E293B" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-semibold text-[#172B4D] tabular-nums">40</span>
                <span className="text-[10px] text-[#9CA3AF]">Total Hours</span>
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-[#4B5563]">
              <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#7C9EE8]" /><span className="font-semibold tabular-nums">27</span> Patient reception</div>
              <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#C4B5FD]" /><span className="font-semibold tabular-nums">14</span> Document processing</div>
              <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#1E293B]" /><span className="font-semibold tabular-nums">5</span> Online consultations</div>
            </div>
          </div>
        </div>

        {/* Row 3: Appointments Table */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#172B4D]">{panelMeta.tableTitle}</h2>
            <div className="flex items-center gap-2">
              <select
                value={apptStatusFilter}
                onChange={(e) => setApptStatusFilter(e.target.value)}
                className="h-7 rounded-lg border border-[#E5E7EB] bg-white px-2 text-xs text-[#4B5563]"
              >
                <option value="ALL">Status: All</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Checked In">Checked In</option>
                <option value="Completed">Completed</option>
              </select>
              <Link href="/healthcare/appointments" className="text-xs text-[#2563EB] hover:underline">
                View All
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#9CA3AF]">
                  <th className="px-4 py-2.5 font-medium">No</th>
                  <th className="px-4 py-2.5 font-medium">Name</th>
                  <th className="px-4 py-2.5 font-medium">Age</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 font-medium">Time</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Payments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {metrics.todayAppts.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F7F8FA]">
                    <td className="px-4 py-2.5 text-[#6B7280] tabular-nums">{a.no}</td>
                    <td className="px-4 py-2.5">
                      <Link href={`/healthcare/patients/${a.patientId}`} className="flex items-center gap-2.5 hover:underline">
                        <span className="h-7 w-7 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-semibold flex items-center justify-center shrink-0">
                          {a.patientName.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                        </span>
                        <div>
                          <div className="font-semibold text-[#172B4D]">{a.patientName}</div>
                          <div className="text-[10px] text-[#9CA3AF]">{a.department}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-[#4B5563]">{a.age}</td>
                    <td className="px-4 py-2.5 tabular-nums text-[#4B5563]">{formatDate(a.date)}</td>
                    <td className="px-4 py-2.5 tabular-nums text-[#4B5563]">{a.time}</td>
                    <td className="px-4 py-2.5"><Badge>{a.status}</Badge></td>
                    <td className="px-4 py-2.5">
                      {a.paid ? (
                        <span className="inline-flex items-center gap-1 text-[#059669] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#6B7280]">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RIGHT DARK SCHEDULE PANEL */}
      <aside className="w-full xl:w-[320px] shrink-0 bg-[#0D0E12] text-white rounded-2xl p-4 flex flex-col gap-5">
        {/* White Calendar Card */}
        <div className="bg-white text-[#172B4D] rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold">Schedule</h3>
            <div className="flex items-center gap-2 text-xs text-[#4B5563]">
              <ChevronLeft className="w-3.5 h-3.5 cursor-pointer" />
              <span className="font-medium text-[#172B4D]">December</span>
              <ChevronRight className="w-3.5 h-3.5 cursor-pointer" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[#9CA3AF] mb-1.5">
            {DAYS_HEADER.map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
            {DEC_DAYS.map((cell, idx) => {
              const isSelected = !cell.muted && cell.d === selectedDay;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => !cell.muted && setSelectedDay(cell.d)}
                  className={`h-7 w-7 mx-auto rounded-full flex items-center justify-center tabular-nums cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#5B8DEF] text-white font-semibold"
                      : cell.active
                        ? "bg-[#7C9EE8] text-white"
                        : cell.soft
                          ? "bg-[#C7D2FE] text-[#1E3A8A]"
                          : cell.muted
                            ? "text-[#D1D5DB]"
                            : "text-[#172B4D] hover:bg-[#F3F4F6]"
                  }`}
                >
                  {cell.d}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hospital Schedule List */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">{panelMeta.scheduleTitle}</h3>
            <span className="text-[11px] text-[#9CA3AF]">{selectedDay} Dec</span>
          </div>
          <div className="space-y-3 overflow-y-auto no-scrollbar">
            {metrics.doctorSchedule.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="h-8 w-8 rounded-full bg-[#1F2430] border border-[#2D3343] text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                    {doc.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white truncate">{doc.name}</div>
                    <div className="text-[11px] text-[#9CA3AF] truncate">{doc.specialty}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-medium text-white tabular-nums">{doc.time}</div>
                  <div className="text-[10px] text-[#9CA3AF]">{doc.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
