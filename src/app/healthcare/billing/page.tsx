"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CreditCard, Plus, Printer } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDate, formatINR, triggerPrint } from "@/lib/utils";
import type { HospitalExpense, HospitalInvoice, HospitalPayment } from "@/types/healthcare";

export default function BillingPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "invoices";

  const invoices = useHealthcareStore((s) => s.invoices);
  const expenses = useHealthcareStore((s) => s.expenses);
  const patients = useHealthcareStore((s) => s.patients);
  const settings = useHealthcareStore((s) => s.settings);
  const addInvoice = useHealthcareStore((s) => s.addInvoice);
  const recordInvoicePayment = useHealthcareStore((s) => s.recordInvoicePayment);
  const updateExpenseStatus = useHealthcareStore((s) => s.updateExpenseStatus);
  const activeRole = useHealthcareStore((s) => s.settings.activeRole);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [tab, setTab] = useState(initialTab);
  const [createOpen, setCreateOpen] = useState(false);
  const [previewInv, setPreviewInv] = useState<HospitalInvoice | null>(null);
  const [payInv, setPayInv] = useState<HospitalInvoice | null>(null);

  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [billType, setBillType] = useState<HospitalInvoice["billType"]>("OPD");
  const [desc, setDesc] = useState("Consultation & Diagnostic Charges");
  const [amount, setAmount] = useState("1800");

  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState<HospitalPayment["mode"]>("UPI");

  const scopedInvoices = useMemo(() => {
    if (activeRole === "Patient") return invoices.filter((i) => i.patientId === "PAT-2026-0001");
    return invoices;
  }, [invoices, activeRole]);

  const stats = useMemo(() => {
    const billed = scopedInvoices.reduce((s, i) => s + i.totalAmount, 0);
    const collected = scopedInvoices.reduce((s, i) => s + i.paidAmount, 0);
    const expTotal = expenses.filter((e) => e.status === "Approved").reduce((s, e) => s + e.amount, 0);
    return { count: scopedInvoices.length, billed, collected, pending: billed - collected, expTotal };
  }, [scopedInvoices, expenses]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    const sub = Number(amount) || 500;
    const gst = billType === "Pharmacy" ? Math.round(sub * 0.12) : 0;
    const id = `HINV-2026-${String(invoices.length + 1).padStart(4, "0")}`;
    addInvoice({
      id,
      patientId,
      patientName: pat?.fullName ?? "Patient",
      billType,
      issueDate: "2026-12-30",
      lines: [{ description: desc, category: billType === "Pharmacy" ? "Pharmacy" : "Consultation", amount: sub }],
      subtotal: sub,
      gstAmount: gst,
      totalAmount: sub + gst,
      paidAmount: 0,
      status: "Pending",
      payments: [],
    });
    addToast({ title: "Bill Generated", description: id, variant: "success" });
    setCreateOpen(false);
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInv) return;
    const amt = Number(payAmount) || 0;
    if (amt <= 0) return;
    recordInvoicePayment(payInv.id, {
      id: `HPAY-${Date.now()}`,
      date: "2026-12-30",
      amount: amt,
      mode: payMode,
      reference: `TXN${Date.now().toString().slice(-6)}`,
    });
    addToast({ title: "Payment Recorded", description: `${formatINR(amt)} via ${payMode}`, variant: "success" });
    setPayInv(null);
  };

  const invCols: ColumnDef<HospitalInvoice, unknown>[] = [
    { accessorKey: "id", header: "Bill No.", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "billType", header: "Type", cell: ({ row }) => <span className="text-xs">{row.original.billType}</span> },
    { accessorKey: "issueDate", header: "Date", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.issueDate)}</span> },
    { accessorKey: "totalAmount", header: "Total", cell: ({ row }) => <span className="text-xs font-semibold tabular-nums">{formatINR(row.original.totalAmount)}</span> },
    { accessorKey: "paidAmount", header: "Paid", cell: ({ row }) => <span className="text-xs text-[#065F46] tabular-nums">{formatINR(row.original.paidAmount)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setPreviewInv(row.original)} className="p-1 text-[#4B5563] hover:text-[#2563EB] cursor-pointer" title="Print Bill">
            <Printer className="w-3.5 h-3.5" />
          </button>
          {row.original.status !== "Paid" && (
            <button
              type="button"
              onClick={() => {
                setPayInv(row.original);
                setPayAmount(String(row.original.totalAmount - row.original.paidAmount));
              }}
              className="p-1 text-[#4B5563] hover:text-[#059669] cursor-pointer"
              title="Record Payment"
            >
              <CreditCard className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const expCols: ColumnDef<HospitalExpense, unknown>[] = [
    { accessorKey: "id", header: "ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "date", header: "Date", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.date)}</span> },
    { accessorKey: "category", header: "Category", cell: ({ row }) => <span className="text-xs font-medium">{row.original.category}</span> },
    { accessorKey: "vendorName", header: "Vendor", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.vendorName}</span> },
    { accessorKey: "amount", header: "Amount", cell: ({ row }) => <span className="text-xs font-semibold tabular-nums">{formatINR(row.original.amount)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Approval",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status === "Pending" ? (
          <Button variant="secondary" size="sm" onClick={() => updateExpenseStatus(row.original.id, "Approved")}>
            Approve
          </Button>
        ) : (
          <span className="text-xs text-[#6B7280]">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={activeRole === "Patient" ? "My Bills & Payments" : "Billing, Payments & Expenses"}
        actions={
          activeRole !== "Patient" ? (
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Create Bill
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total Billed" value={formatINR(stats.billed)} />
        <KpiCard label="Collected" value={formatINR(stats.collected)} tone="success" />
        <KpiCard label="Outstanding" value={formatINR(stats.pending)} tone="warning" />
        {activeRole !== "Patient" && activeRole !== "Receptionist" && (
          <KpiCard label="Hospital Expenses" value={formatINR(stats.expTotal)} tone="danger" />
        )}
      </div>

      {activeRole !== "Patient" && activeRole !== "Receptionist" && (
        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: "invoices", label: "Patient Invoices", count: scopedInvoices.length },
            { id: "expenses", label: "Hospital Expenses", count: expenses.length },
          ]}
        />
      )}

      {(tab === "invoices" || activeRole === "Patient" || activeRole === "Receptionist") ? (
        <DataTable
          data={scopedInvoices as unknown as Record<string, unknown>[]}
          columns={invCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search bill no, patient..."
          exportFilename="cityhospital-hospital-invoices"
        />
      ) : (
        <DataTable
          data={expenses as unknown as Record<string, unknown>[]}
          columns={expCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search expense ID, category, vendor..."
          exportFilename="cityhospital-hospital-expenses"
        />
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Patient Bill"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="hinv-form">Generate Bill</Button>
          </>
        }
      >
        <form id="hinv-form" onSubmit={handleCreate} className="space-y-3">
          <FieldWrapper label="Patient" required>
            <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {patients.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Bill Type" required>
            <Select value={billType} onChange={(e) => setBillType(e.target.value as HospitalInvoice["billType"])}>
              <option value="OPD">OPD</option>
              <option value="IPD">IPD</option>
              <option value="Pharmacy">Pharmacy</option>
              <option value="Diagnostic">Diagnostic</option>
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Charge Description" required>
            <Input value={desc} onChange={(e) => setDesc(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Amount (INR)" required>
            <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewInv)}
        onClose={() => setPreviewInv(null)}
        title={`Hospital Bill — ${previewInv?.id ?? ""}`}
        size="md"
        footer={
          <Button variant="primary" onClick={triggerPrint}>
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </Button>
        }
      >
        {previewInv && (
          <div className="p-4 border border-[#E5E7EB] rounded text-xs space-y-4 print-full">
            <div className="flex justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <div className="font-bold text-sm">{settings.hospitalName}</div>
                <div className="text-[#6B7280]">{settings.location} · GSTIN: {settings.gstin}</div>
              </div>
              <div className="text-right font-mono">{previewInv.id}</div>
            </div>
            <div>Patient: <strong>{previewInv.patientName}</strong> ({previewInv.patientId}) · Date: {formatDate(previewInv.issueDate)}</div>
            <table className="w-full border border-[#E5E7EB]">
              <thead><tr className="bg-[#F7F8FA] border-b border-[#E5E7EB]"><th className="p-2 text-left">Description</th><th className="p-2 text-right">Amount</th></tr></thead>
              <tbody>
                {previewInv.lines.map((l, i) => (
                  <tr key={i}><td className="p-2">{l.description}</td><td className="p-2 text-right tabular-nums">{formatINR(l.amount)}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between font-semibold text-sm pt-2 border-t border-[#E5E7EB]">
              <span>Total Payable (Paid: {formatINR(previewInv.paidAmount)})</span>
              <span className="tabular-nums">{formatINR(previewInv.totalAmount)}</span>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(payInv)}
        onClose={() => setPayInv(null)}
        title={`Record Payment — ${payInv?.id ?? ""}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayInv(null)}>Cancel</Button>
            <Button variant="primary" type="submit" form="hpay-form">Confirm Payment</Button>
          </>
        }
      >
        <form id="hpay-form" onSubmit={handlePay} className="space-y-3">
          <FieldWrapper label="Amount (INR)" required><Input type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} required /></FieldWrapper>
          <FieldWrapper label="Payment Mode" required>
            <Select value={payMode} onChange={(e) => setPayMode(e.target.value as HospitalPayment["mode"])}>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Insurance">Insurance</option>
            </Select>
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
