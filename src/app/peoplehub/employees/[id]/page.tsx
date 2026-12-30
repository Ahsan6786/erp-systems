"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { formatDateReadable, formatInr } from "@/lib/peoplehub-utils";

export default function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { mounted, employees, attendance, leaves, payslips, documents } = usePeopleHub();
  const [tab, setTab] = useState<"personal" | "employment" | "background" | "attendance" | "leaves" | "payslips" | "documents">("personal");

  const employee = useMemo(() => employees.find((e) => e.id === id), [employees, id]);
  const empAtt = useMemo(() => attendance.filter((a) => a.employeeId === id).slice(0, 20), [attendance, id]);
  const empLeaves = useMemo(() => leaves.filter((l) => l.employeeId === id), [leaves, id]);
  const empPayslips = useMemo(() => payslips.filter((p) => p.employeeId === id), [payslips, id]);
  const empDocs = useMemo(() => documents.filter((d) => d.employeeId === id), [documents, id]);

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading profile...</div>;
  if (!employee) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center space-y-3">
        <div className="text-sm font-semibold text-[#0F172A]">Employee Not Found</div>
        <Link href="/peoplehub/employees" className="text-xs text-[#2563EB] hover:underline">
          ← Back to Employees
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href="/peoplehub/employees"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#2563EB]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Employees
      </Link>

      {/* Header Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-[#0F172A] text-white font-semibold text-lg flex items-center justify-center">
            {employee.profilePhoto}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-[#0F172A]">{employee.fullName}</h1>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  employee.employmentStatus === "Active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {employee.employmentStatus}
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {employee.designation} · {employee.department} · {employee.id}
            </div>
          </div>
        </div>
        <div className="text-xs text-slate-600 space-y-0.5">
          <div>{employee.email}</div>
          <div>{employee.phone}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#E2E8F0] pb-2">
        {[
          ["personal", "Personal Details"],
          ["employment", "Employment"],
          ["background", "Emergency, Skills & Bank"],
          ["attendance", `Attendance (${empAtt.length})`],
          ["leaves", `Leaves (${empLeaves.length})`],
          ["payslips", `Payslips (${empPayslips.length})`],
          ["documents", `Documents (${empDocs.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key as typeof tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === key
                ? "bg-[#2563EB] text-white"
                : "bg-white border border-[#E2E8F0] text-slate-600 hover:text-[#0F172A]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 text-xs">
        {tab === "personal" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><span className="text-slate-500 block">Employee ID</span><span className="font-semibold">{employee.id}</span></div>
            <div><span className="text-slate-500 block">Full Name</span><span className="font-semibold">{employee.fullName}</span></div>
            <div><span className="text-slate-500 block">Date of Birth</span><span className="font-semibold">{formatDateReadable(employee.dateOfBirth)}</span></div>
            <div><span className="text-slate-500 block">Gender</span><span className="font-semibold">{employee.gender}</span></div>
            <div><span className="text-slate-500 block">Email</span><span className="font-semibold">{employee.email}</span></div>
            <div><span className="text-slate-500 block">Phone</span><span className="font-semibold">{employee.phone}</span></div>
            <div className="sm:col-span-2"><span className="text-slate-500 block">Address</span><span className="font-semibold">{employee.address}</span></div>
          </div>
        )}

        {tab === "employment" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><span className="text-slate-500 block">Department</span><span className="font-semibold">{employee.department}</span></div>
            <div><span className="text-slate-500 block">Designation</span><span className="font-semibold">{employee.designation}</span></div>
            <div><span className="text-slate-500 block">Joining Date</span><span className="font-semibold">{formatDateReadable(employee.joiningDate)}</span></div>
            <div><span className="text-slate-500 block">Employment Type</span><span className="font-semibold">{employee.employmentType}</span></div>
            <div><span className="text-slate-500 block">Reporting Manager</span><span className="font-semibold">{employee.reportingManager}</span></div>
            <div><span className="text-slate-500 block">Work Location</span><span className="font-semibold">{employee.workLocation}</span></div>
          </div>
        )}

        {tab === "background" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="font-semibold text-[#0F172A]">Emergency Contact</div>
              <div>Name: {employee.emergencyContactName} ({employee.emergencyContactRelation})</div>
              <div>Phone: {employee.emergencyContactPhone}</div>
              <div className="pt-2 font-semibold text-[#0F172A]">Education &amp; Skills</div>
              <div>Education: {employee.education}</div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {employee.skills.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-[#0F172A]">Bank Information</div>
              <div>Bank: {employee.bankName}</div>
              <div>Account Number: {employee.bankAccountNumber}</div>
              <div>IFSC: {employee.ifscCode}</div>
            </div>
          </div>
        )}

        {tab === "attendance" && (
          <div className="divide-y divide-[#E2E8F0]">
            {empAtt.map((a) => (
              <div key={a.id} className="py-2 flex items-center justify-between">
                <span>{formatDateReadable(a.date)}</span>
                <span>{a.checkIn ?? "—"} – {a.checkOut ?? "—"}</span>
                <span>{a.workingHours} hrs</span>
                <span className="font-medium">{a.status}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "leaves" && (
          <div className="divide-y divide-[#E2E8F0]">
            {empLeaves.length === 0 ? (
              <div className="text-slate-500">No leave applications.</div>
            ) : (
              empLeaves.map((l) => (
                <div key={l.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{l.leaveType} ({l.days}d)</div>
                    <div className="text-[11px] text-slate-500">{l.startDate} to {l.endDate} · {l.reason}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">{l.status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "payslips" && (
          <div className="divide-y divide-[#E2E8F0]">
            {empPayslips.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <div className="font-medium">{p.monthLabel}</div>
                  <div className="text-[11px] text-slate-500">Gross: {formatInr(p.grossSalary)} · Deductions: {formatInr(p.totalDeductions)}</div>
                </div>
                <div className="font-semibold text-[#0F172A]">{formatInr(p.netSalary)}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "documents" && (
          <div className="divide-y divide-[#E2E8F0]">
            {empDocs.length === 0 ? (
              <div className="text-slate-500">No uploaded documents.</div>
            ) : (
              empDocs.map((d) => (
                <div key={d.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{d.title}</div>
                    <div className="text-[11px] text-slate-500">{d.category} · {d.fileName}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">{d.status}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
