"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Printer, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { addPayslip, updatePayslip } from "@/lib/storage/payroll";
import { getDocumentBlob } from "@/lib/storage/storage";
import { formatDateReadable, formatInr, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Payslip } from "@/types/peoplehub";

export default function PayrollPage() {
  const { mounted, session, employees, payslips } = usePeopleHub();
  const role = session?.role ?? "Super Admin";
  const isHrOrAdmin = role === "Super Admin" || role === "HR Manager";

  const currentEmp = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  const [monthFilter, setMonthFilter] = useState("All");
  const [empFilter, setEmpFilter] = useState("All");
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Payslip | null>(null);

  const [formEmpId, setFormEmpId] = useState("EMP-1003");
  const [formMonth, setFormMonth] = useState("2027-01");
  const [formBasic, setFormBasic] = useState(88000);
  const [formHra, setFormHra] = useState(35200);
  const [formAllowances, setFormAllowances] = useState(18500);
  const [formBonuses, setFormBonuses] = useState(0);
  const [formPf, setFormPf] = useState(10560);
  const [formPt, setFormPt] = useState(200);
  const [formOtherDed, setFormOtherDed] = useState(1760);
  const [formFile, setFormFile] = useState<File | undefined>(undefined);

  const scopedPayslips = useMemo(() => {
    return payslips
      .filter((p) => {
        if (!isHrOrAdmin && currentEmp && p.employeeId !== currentEmp.id) return false;
        if (isHrOrAdmin && empFilter !== "All" && p.employeeId !== empFilter) return false;
        if (monthFilter !== "All" && p.month !== monthFilter) return false;
        return true;
      })
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [payslips, isHrOrAdmin, currentEmp, empFilter, monthFilter]);

  const months = useMemo(
    () => Array.from(new Set(payslips.map((p) => p.month))).sort((a, b) => b.localeCompare(a)),
    [payslips]
  );

  const openAdd = () => {
    setEditing(null);
    setFormEmpId(employees[0]?.id ?? "EMP-1003");
    setFormMonth("2027-01");
    setFormBasic(80000);
    setFormHra(32000);
    setFormAllowances(15000);
    setFormBonuses(0);
    setFormPf(9600);
    setFormPt(200);
    setFormOtherDed(1600);
    setFormFile(undefined);
    setModalOpen(true);
  };

  const openEdit = (p: Payslip) => {
    setEditing(p);
    setFormEmpId(p.employeeId);
    setFormMonth(p.month);
    setFormBasic(p.basicSalary);
    setFormHra(p.hra);
    setFormAllowances(p.allowances);
    setFormBonuses(p.bonuses);
    setFormPf(p.pf);
    setFormPt(p.professionalTax);
    setFormOtherDed(p.otherDeductions);
    setFormFile(undefined);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === formEmpId);
    if (!emp) return;
    if (editing) {
      updatePayslip(editing.id, {
        basicSalary: Number(formBasic),
        hra: Number(formHra),
        allowances: Number(formAllowances),
        bonuses: Number(formBonuses),
        pf: Number(formPf),
        professionalTax: Number(formPt),
        otherDeductions: Number(formOtherDed),
      });
      showPeopleHubToast("Salary record updated");
    } else {
      const [yr, mo] = formMonth.split("-");
      const label = new Date(Number(yr), Number(mo) - 1, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
      await addPayslip(
        {
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          designation: emp.designation,
          month: formMonth,
          monthLabel: label,
          basicSalary: Number(formBasic),
          hra: Number(formHra),
          allowances: Number(formAllowances),
          bonuses: Number(formBonuses),
          pf: Number(formPf),
          professionalTax: Number(formPt),
          otherDeductions: Number(formOtherDed),
          status: "Paid",
        },
        formFile
      );
      showPeopleHubToast(`Generated payslip for ${emp.fullName}`);
    }
    setModalOpen(false);
  };

  const handleDownloadAttached = async (p: Payslip) => {
    if (p.blobId) {
      const blob = await getDocumentBlob(p.blobId);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = p.uploadedFileName || `${p.id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
    }
    setSelectedPayslip(p);
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading payroll...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">
            {isHrOrAdmin ? "Payroll & Payslip Management" : "My Payslips & Salary"}
          </h1>
          <p className="text-xs text-slate-500">
            Salary breakdowns, monthly statements, and printable demonstration payslips
          </p>
        </div>
        {isHrOrAdmin && (
          <button
            type="button"
            onClick={openAdd}
            className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Generate / Add Payslip
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap gap-2.5">
        {isHrOrAdmin && (
          <select
            value={empFilter}
            onChange={(e) => setEmpFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="All">All Employees</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.fullName}</option>
            ))}
          </select>
        )}
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
        >
          <option value="All">All Months</option>
          {months.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Payslips Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
              <th className="py-3 px-4 font-semibold">Month</th>
              <th className="py-3 px-4 font-semibold">Employee</th>
              <th className="py-3 px-4 font-semibold">Basic + HRA</th>
              <th className="py-3 px-4 font-semibold">Gross</th>
              <th className="py-3 px-4 font-semibold">Deductions</th>
              <th className="py-3 px-4 font-semibold">Net Pay</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {scopedPayslips.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-semibold text-[#0F172A]">{p.monthLabel}</td>
                <td className="py-3 px-4">
                  <div className="font-medium text-[#0F172A]">{p.employeeName}</div>
                  <div className="text-[11px] text-slate-500">{p.designation}</div>
                </td>
                <td className="py-3 px-4 tabular-nums">
                  {formatInr(p.basicSalary)} + {formatInr(p.hra)}
                </td>
                <td className="py-3 px-4 tabular-nums font-medium">{formatInr(p.grossSalary)}</td>
                <td className="py-3 px-4 tabular-nums text-red-600">-{formatInr(p.totalDeductions)}</td>
                <td className="py-3 px-4 tabular-nums font-semibold text-emerald-700">
                  {formatInr(p.netSalary)}
                </td>
                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleDownloadAttached(p)}
                    className="px-2.5 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 text-[11px] font-medium text-[#2563EB] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    Payslip PDF
                  </button>
                  {isHrOrAdmin && (
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="px-2.5 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 text-[11px] cursor-pointer"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Printable Demo Payslip Modal */}
      {selectedPayslip && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-2xl p-6 space-y-4 text-xs print-full">
            <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="text-base font-bold text-[#0F172A]">Enterprise Technologies Pvt. Ltd.</div>
                <div className="text-[11px] text-slate-500">
                  Salary Statement for {selectedPayslip.monthLabel} · Generated {formatDateReadable(selectedPayslip.generatedAt)}
                </div>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-800">
                  DEMONSTRATION PAYSLIP — NOT AN OFFICIAL TAX DOCUMENT
                </span>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-3 rounded-lg bg-[#2563EB] text-white font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button type="button" onClick={() => setSelectedPayslip(null)} className="p-1 text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
              <div><span className="text-slate-500 block">Employee</span><span className="font-semibold">{selectedPayslip.employeeName}</span></div>
              <div><span className="text-slate-500 block">Employee ID</span><span className="font-semibold">{selectedPayslip.employeeId}</span></div>
              <div><span className="text-slate-500 block">Department</span><span className="font-semibold">{selectedPayslip.department}</span></div>
              <div><span className="text-slate-500 block">Designation</span><span className="font-semibold">{selectedPayslip.designation}</span></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#E2E8F0] rounded-lg p-3 space-y-2">
                <div className="font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-1">Earnings</div>
                <div className="flex justify-between"><span>Basic Salary</span><span className="tabular-nums">{formatInr(selectedPayslip.basicSalary)}</span></div>
                <div className="flex justify-between"><span>HRA</span><span className="tabular-nums">{formatInr(selectedPayslip.hra)}</span></div>
                <div className="flex justify-between"><span>Special Allowances</span><span className="tabular-nums">{formatInr(selectedPayslip.allowances)}</span></div>
                <div className="flex justify-between"><span>Bonuses</span><span className="tabular-nums">{formatInr(selectedPayslip.bonuses)}</span></div>
                <div className="flex justify-between font-semibold border-t border-[#E2E8F0] pt-1.5">
                  <span>Gross Earnings</span><span className="tabular-nums">{formatInr(selectedPayslip.grossSalary)}</span>
                </div>
              </div>

              <div className="border border-[#E2E8F0] rounded-lg p-3 space-y-2">
                <div className="font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-1">Deductions</div>
                <div className="flex justify-between"><span>Provident Fund (PF)</span><span className="tabular-nums">{formatInr(selectedPayslip.pf)}</span></div>
                <div className="flex justify-between"><span>Professional Tax</span><span className="tabular-nums">{formatInr(selectedPayslip.professionalTax)}</span></div>
                <div className="flex justify-between"><span>Other Deductions</span><span className="tabular-nums">{formatInr(selectedPayslip.otherDeductions)}</span></div>
                <div className="flex justify-between font-semibold border-t border-[#E2E8F0] pt-1.5 text-red-600">
                  <span>Total Deductions</span><span className="tabular-nums">{formatInr(selectedPayslip.totalDeductions)}</span>
                </div>
              </div>
            </div>

            <div className="bg-[#0F172A] text-white rounded-lg p-4 flex items-center justify-between">
              <span className="text-xs font-medium">Net Salary Payable</span>
              <span className="text-lg font-bold tabular-nums">{formatInr(selectedPayslip.netSalary)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Salary Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {editing ? "Edit Salary Details" : "Generate / Upload Payslip"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block font-medium mb-1">Employee</label>
                <select
                  value={formEmpId}
                  onChange={(e) => setFormEmpId(e.target.value)}
                  disabled={!!editing}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName}</option>
                  ))}
                </select>
              </div>
              {!editing && (
                <div className="col-span-2">
                  <label className="block font-medium mb-1">Month (YYYY-MM)</label>
                  <input
                    type="month"
                    value={formMonth}
                    onChange={(e) => setFormMonth(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
              )}
              <div>
                <label className="block font-medium mb-1">Basic Salary</label>
                <input type="number" value={formBasic} onChange={(e) => setFormBasic(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium mb-1">HRA</label>
                <input type="number" value={formHra} onChange={(e) => setFormHra(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium mb-1">Allowances</label>
                <input type="number" value={formAllowances} onChange={(e) => setFormAllowances(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium mb-1">Bonuses</label>
                <input type="number" value={formBonuses} onChange={(e) => setFormBonuses(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium mb-1">PF</label>
                <input type="number" value={formPf} onChange={(e) => setFormPf(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium mb-1">Prof. Tax</label>
                <input type="number" value={formPt} onChange={(e) => setFormPt(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div className="col-span-2">
                <label className="block font-medium mb-1">Other Deductions</label>
                <input type="number" value={formOtherDed} onChange={(e) => setFormOtherDed(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              {!editing && (
                <div className="col-span-2">
                  <label className="block font-medium mb-1">Optional Payslip File (PDF)</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setFormFile(e.target.files?.[0])}
                    className="w-full text-xs"
                  />
                </div>
              )}
              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E8F0]">Cancel</button>
                <button type="submit" className="h-8 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
