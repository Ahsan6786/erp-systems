"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Download, Printer } from "lucide-react";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { exportToCSV, formatINR, formatNumber, triggerPrint } from "@/lib/utils";

const REPORTS = [
  "Patient Registration Report",
  "OPD Report",
  "IPD Report",
  "Appointment Report",
  "Doctor Performance",
  "Department Performance",
  "Bed Occupancy",
  "Laboratory Report",
  "Pharmacy Sales",
  "Medicine Inventory",
  "Revenue Report",
  "Expense Report",
  "Insurance Claims",
  "Discharge Report",
  "Employee Attendance",
] as const;

type ReportName = (typeof REPORTS)[number];

export default function HospitalReportsPage() {
  const [selected, setSelected] = useState<ReportName>("Patient Registration Report");
  const [search, setSearch] = useState("");

  const patients = useHealthcareStore((s) => s.patients);
  const appointments = useHealthcareStore((s) => s.appointments);
  const admissions = useHealthcareStore((s) => s.admissions);
  const doctors = useHealthcareStore((s) => s.doctors);
  const departments = useHealthcareStore((s) => s.departments);
  const beds = useHealthcareStore((s) => s.beds);
  const labRecords = useHealthcareStore((s) => s.labRecords);
  const medicines = useHealthcareStore((s) => s.medicines);
  const invoices = useHealthcareStore((s) => s.invoices);
  const expenses = useHealthcareStore((s) => s.expenses);
  const claims = useHealthcareStore((s) => s.claims);
  const employees = useHealthcareStore((s) => s.employees);

  const report = useMemo(() => {
    let chart: { name: string; value: number }[] = [];
    let cols: { key: string; label: string }[] = [];
    let rows: Record<string, string | number>[] = [];

    switch (selected) {
      case "Patient Registration Report": {
        const byDept: Record<string, number> = {};
        patients.forEach((p) => { byDept[p.primaryDepartment] = (byDept[p.primaryDepartment] || 0) + 1; });
        chart = Object.entries(byDept).slice(0, 8).map(([name, value]) => ({ name: name.slice(0, 8), value }));
        cols = [{ key: "id", label: "Patient ID" }, { key: "name", label: "Name" }, { key: "dept", label: "Department" }, { key: "date", label: "Reg. Date" }, { key: "status", label: "Status" }];
        rows = patients.slice(0, 60).map((p) => ({ id: p.id, name: p.fullName, dept: p.primaryDepartment, date: p.registrationDate, status: p.status }));
        break;
      }
      case "OPD Report":
      case "Appointment Report": {
        const bySt: Record<string, number> = {};
        appointments.forEach((a) => { bySt[a.status] = (bySt[a.status] || 0) + 1; });
        chart = Object.entries(bySt).map(([name, value]) => ({ name, value }));
        cols = [{ key: "id", label: "Appt ID" }, { key: "patient", label: "Patient" }, { key: "doctor", label: "Doctor" }, { key: "date", label: "Date" }, { key: "status", label: "Status" }];
        rows = appointments.slice(0, 60).map((a) => ({ id: a.id, patient: a.patientName, doctor: a.doctorName, date: a.date, status: a.status }));
        break;
      }
      case "IPD Report":
      case "Discharge Report": {
        const bySt: Record<string, number> = {};
        admissions.forEach((a) => { bySt[a.status] = (bySt[a.status] || 0) + 1; });
        chart = Object.entries(bySt).map(([name, value]) => ({ name, value }));
        cols = [{ key: "id", label: "Adm ID" }, { key: "patient", label: "Patient" }, { key: "ward", label: "Ward" }, { key: "date", label: "Admitted" }, { key: "status", label: "Status" }];
        rows = admissions.slice(0, 60).map((a) => ({ id: a.id, patient: a.patientName, ward: a.ward, date: a.admissionDate, status: a.status }));
        break;
      }
      case "Doctor Performance": {
        chart = doctors.slice(0, 10).map((d) => ({ name: d.fullName.replace("Dr. ", "").split(" ")[0], value: appointments.filter((a) => a.doctorId === d.id).length }));
        cols = [{ key: "id", label: "ID" }, { key: "name", label: "Doctor" }, { key: "dept", label: "Department" }, { key: "fee", label: "Fee (INR)" }, { key: "avail", label: "Availability" }];
        rows = doctors.map((d) => ({ id: d.id, name: d.fullName, dept: d.department, fee: d.consultationFee, avail: d.availability }));
        break;
      }
      case "Department Performance": {
        chart = departments.map((d) => ({ name: d.code, value: d.monthlyVisits }));
        cols = [{ key: "code", label: "Code" }, { key: "name", label: "Department" }, { key: "doctors", label: "Doctors" }, { key: "beds", label: "Beds" }, { key: "visits", label: "Monthly Visits" }];
        rows = departments.map((d) => ({ code: d.code, name: d.name, doctors: d.activeDoctors, beds: d.totalBeds, visits: d.monthlyVisits }));
        break;
      }
      case "Bed Occupancy": {
        const byW: Record<string, number> = {};
        beds.filter((b) => b.status === "Occupied").forEach((b) => { byW[b.ward] = (byW[b.ward] || 0) + 1; });
        chart = Object.entries(byW).map(([name, value]) => ({ name: name.slice(0, 10), value }));
        cols = [{ key: "bed", label: "Bed" }, { key: "ward", label: "Ward" }, { key: "rate", label: "Daily (INR)" }, { key: "patient", label: "Patient" }, { key: "status", label: "Status" }];
        rows = beds.slice(0, 60).map((b) => ({ bed: b.bedNumber, ward: b.ward, rate: b.dailyCharge, patient: b.assignedPatientName ?? "—", status: b.status }));
        break;
      }
      case "Laboratory Report": {
        const byCat: Record<string, number> = {};
        labRecords.forEach((l) => { byCat[l.category] = (byCat[l.category] || 0) + 1; });
        chart = Object.entries(byCat).map(([name, value]) => ({ name: name.slice(0, 10), value }));
        cols = [{ key: "id", label: "Lab ID" }, { key: "patient", label: "Patient" }, { key: "test", label: "Test" }, { key: "result", label: "Result" }, { key: "status", label: "Status" }];
        rows = labRecords.slice(0, 60).map((l) => ({ id: l.id, patient: l.patientName, test: l.testName, result: l.resultValue, status: l.status }));
        break;
      }
      case "Pharmacy Sales":
      case "Revenue Report": {
        const byType: Record<string, number> = {};
        invoices.forEach((i) => { byType[i.billType] = (byType[i.billType] || 0) + i.totalAmount; });
        chart = Object.entries(byType).map(([name, value]) => ({ name, value }));
        cols = [{ key: "id", label: "Bill No." }, { key: "patient", label: "Patient" }, { key: "type", label: "Type" }, { key: "total", label: "Total (INR)" }, { key: "status", label: "Status" }];
        rows = invoices.slice(0, 60).map((i) => ({ id: i.id, patient: i.patientName, type: i.billType, total: i.totalAmount, status: i.status }));
        break;
      }
      case "Medicine Inventory": {
        const byCat: Record<string, number> = {};
        medicines.forEach((m) => { byCat[m.category] = (byCat[m.category] || 0) + m.stock; });
        chart = Object.entries(byCat).slice(0, 8).map(([name, value]) => ({ name: name.slice(0, 10), value }));
        cols = [{ key: "id", label: "Med ID" }, { key: "name", label: "Medicine" }, { key: "stock", label: "Stock" }, { key: "mrp", label: "MRP (INR)" }, { key: "expiry", label: "Expiry" }];
        rows = medicines.slice(0, 60).map((m) => ({ id: m.id, name: m.name, stock: m.stock, mrp: m.sellingPrice, expiry: m.expiryDate }));
        break;
      }
      case "Expense Report": {
        const byC: Record<string, number> = {};
        expenses.forEach((e) => { byC[e.category] = (byC[e.category] || 0) + e.amount; });
        chart = Object.entries(byC).map(([name, value]) => ({ name: name.slice(0, 10), value }));
        cols = [{ key: "id", label: "Exp ID" }, { key: "category", label: "Category" }, { key: "vendor", label: "Vendor" }, { key: "amount", label: "Amount (INR)" }, { key: "status", label: "Status" }];
        rows = expenses.map((e) => ({ id: e.id, category: e.category, vendor: e.vendorName, amount: e.amount, status: e.status }));
        break;
      }
      case "Insurance Claims": {
        const byS: Record<string, number> = {};
        claims.forEach((c) => { byS[c.status] = (byS[c.status] || 0) + 1; });
        chart = Object.entries(byS).map(([name, value]) => ({ name, value }));
        cols = [{ key: "id", label: "Claim ID" }, { key: "patient", label: "Patient" }, { key: "provider", label: "Provider" }, { key: "claimed", label: "Claimed (INR)" }, { key: "status", label: "Status" }];
        rows = claims.map((c) => ({ id: c.id, patient: c.patientName, provider: c.provider, claimed: c.claimedAmount, status: c.status }));
        break;
      }
      case "Employee Attendance": {
        const byA: Record<string, number> = {};
        employees.forEach((e) => { byA[e.attendanceStatus] = (byA[e.attendanceStatus] || 0) + 1; });
        chart = Object.entries(byA).map(([name, value]) => ({ name, value }));
        cols = [{ key: "id", label: "Emp ID" }, { key: "name", label: "Name" }, { key: "dept", label: "Department" }, { key: "shift", label: "Shift" }, { key: "status", label: "Today" }];
        rows = employees.slice(0, 60).map((e) => ({ id: e.id, name: e.fullName, dept: e.department, shift: e.shift, status: e.attendanceStatus }));
        break;
      }
    }

    const q = search.trim().toLowerCase();
    const filteredRows = q
      ? rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q)))
      : rows;

    return { chart, cols, rows: filteredRows };
  }, [selected, search, patients, appointments, admissions, doctors, departments, beds, labRecords, medicines, invoices, expenses, claims, employees]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Hospital Reports & Analytics"
        actions={
          <>
            <Button variant="secondary" onClick={() => exportToCSV(`cityhospital-health-${selected.toLowerCase().replace(/\s+/g, "-")}`, report.rows, report.cols)}>
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
            <Button variant="primary" onClick={triggerPrint}>
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-1 no-print">
          <CardHeader title="15 Hospital Reports" />
          <div className="p-2 space-y-0.5 max-h-[560px] overflow-y-auto">
            {REPORTS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelected(r)}
                className={`w-full text-left px-3 py-2 rounded text-xs cursor-pointer ${
                  selected === r ? "bg-[#EFF6FF] text-[#2563EB] font-semibold" : "text-[#4B5563] hover:bg-[#F7F8FA]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-3 space-y-4 print-full">
          <Card className="no-print">
            <CardBody className="py-2.5">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inside report..."
                className="h-8 w-full rounded border border-[#E5E7EB] px-2.5 text-xs"
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={selected} subtitle={`${report.rows.length} rows`} />
            <CardBody className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.chart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6B7280" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          <Card>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA]">
                    {report.cols.map((c) => <th key={c.key} className="px-3 py-2 font-semibold uppercase text-[11px] text-[#4B5563]">{c.label}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {report.rows.map((r, i) => (
                    <tr key={i} className="hover:bg-[#F7F8FA]">
                      {report.cols.map((c) => {
                        const v = r[c.key];
                        return (
                          <td key={c.key} className="px-3 py-2 tabular-nums">
                            {c.label.includes("INR") && typeof v === "number" ? formatINR(v) : typeof v === "number" ? formatNumber(v) : v}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
