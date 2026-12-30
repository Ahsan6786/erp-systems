"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input } from "@/components/ui/FormFields";
import { daysUntil, formatDate, formatINR } from "@/lib/utils";
import type { Medicine, Prescription, Supplier } from "@/types/healthcare";

export default function PharmacyPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "inventory";

  const medicines = useHealthcareStore((s) => s.medicines);
  const prescriptions = useHealthcareStore((s) => s.prescriptions);
  const suppliers = useHealthcareStore((s) => s.suppliers);
  const addMedicine = useHealthcareStore((s) => s.addMedicine);
  const dispensePrescription = useHealthcareStore((s) => s.dispensePrescription);
  const activeRole = useHealthcareStore((s) => s.settings.activeRole);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [tab, setTab] = useState(activeRole === "Patient" ? "prescriptions" : initialTab);
  const [addOpen, setAddOpen] = useState(false);

  const [medName, setMedName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [batchNo, setBatchNo] = useState("BCH-202699");
  const [stock, setStock] = useState("120");
  const [sellPrice, setSellPrice] = useState("145");
  const [expiryDate, setExpiryDate] = useState("2028-06-30");

  const scopedPrescriptions = useMemo(() => {
    if (activeRole === "Patient") return prescriptions.filter((r) => r.patientId === "PAT-2026-0001");
    if (activeRole === "Doctor") return prescriptions.filter((r) => r.doctorId === "DOC-001");
    return prescriptions;
  }, [prescriptions, activeRole]);

  const stats = useMemo(() => {
    const lowStock = medicines.filter((m) => m.stock < m.minStock).length;
    const expiring = medicines.filter((m) => {
      const d = daysUntil(m.expiryDate);
      return d !== null && d <= 30;
    }).length;
    const pendingRx = scopedPrescriptions.filter((r) => r.status === "Pending").length;
    return { count: medicines.length, lowStock, expiring, pendingRx };
  }, [medicines, scopedPrescriptions]);

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `MED-${String(medicines.length + 1).padStart(3, "0")}`;
    const sp = Number(sellPrice) || 100;
    addMedicine({
      id,
      name: medName,
      genericName,
      brand: "CityCare",
      category: "General",
      batchNumber: batchNo,
      manufacturer: "Cipla Ltd.",
      purchasePrice: Math.round(sp * 0.75),
      sellingPrice: sp,
      stock: Number(stock) || 50,
      minStock: 30,
      expiryDate,
      location: "Rack A-1",
    });
    addToast({ title: "Medicine Added", description: medName, variant: "success" });
    setAddOpen(false);
    setMedName("");
  };

  const medCols: ColumnDef<Medicine, unknown>[] = [
    { accessorKey: "id", header: "ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "name", header: "Medicine / Generic", cell: ({ row }) => <div className="text-xs"><div className="font-semibold">{row.original.name}</div><div className="text-[11px] text-[#6B7280]">{row.original.genericName} · {row.original.batchNumber}</div></div> },
    { accessorKey: "stock", header: "Stock", cell: ({ row }) => <span className={`text-xs font-semibold tabular-nums ${row.original.stock < row.original.minStock ? "text-[#DC2626]" : ""}`}>{row.original.stock}</span> },
    { accessorKey: "sellingPrice", header: "MRP", cell: ({ row }) => <span className="text-xs tabular-nums">{formatINR(row.original.sellingPrice)}</span> },
    { accessorKey: "expiryDate", header: "Expiry", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.expiryDate)}</span> },
    { accessorKey: "location", header: "Rack", cell: ({ row }) => <span className="font-mono text-xs text-[#6B7280]">{row.original.location}</span> },
  ];

  const rxCols: ColumnDef<Prescription, unknown>[] = [
    { accessorKey: "id", header: "Rx ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.patientName}</span> },
    { accessorKey: "doctorName", header: "Doctor", cell: ({ row }) => <span className="text-xs">{row.original.doctorName}</span> },
    { accessorKey: "diagnosis", header: "Diagnosis", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.diagnosis}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Dispense",
      enableSorting: false,
      cell: ({ row }) =>
        activeRole === "Patient" || activeRole === "Doctor" ? (
          <Badge>{row.original.status}</Badge>
        ) : row.original.status === "Pending" ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              const res = dispensePrescription(row.original.id);
              if (res.ok) {
                addToast({ title: "Dispensed & Billed", description: `${row.original.id} stock deducted.`, variant: "success" });
              } else {
                addToast({ title: "Cannot Dispense", description: res.error, variant: "danger" });
              }
            }}
          >
            Dispense &amp; Bill
          </Button>
        ) : (
          <span className="text-xs text-[#065F46]">Dispensed</span>
        ),
    },
  ];

  const supCols: ColumnDef<Supplier, unknown>[] = [
    { accessorKey: "id", header: "ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "name", header: "Supplier", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.name}</span> },
    { accessorKey: "category", header: "Category", cell: ({ row }) => <span className="text-xs">{row.original.category}</span> },
    { accessorKey: "city", header: "City", cell: ({ row }) => <span className="text-xs">{row.original.city}</span> },
    { accessorKey: "gstin", header: "GSTIN", cell: ({ row }) => <span className="font-mono text-xs">{row.original.gstin}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={activeRole === "Patient" ? "My Prescriptions" : "Pharmacy Management"}
        actions={
          activeRole !== "Patient" && activeRole !== "Doctor" ? (
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Add Medicine
            </Button>
          ) : undefined
        }
      />

      {activeRole !== "Patient" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <KpiCard label="Total Medicines" value={stats.count} />
          <KpiCard label="Pending Prescriptions" value={stats.pendingRx} tone="info" />
          <KpiCard label="Low Stock Alerts" value={stats.lowStock} tone="danger" />
          <KpiCard label="Expiring (<=30d)" value={stats.expiring} tone="warning" />
        </div>
      )}

      {activeRole !== "Patient" && (
        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: "inventory", label: "Medicine Inventory", count: medicines.length },
            { id: "prescriptions", label: "Prescriptions & Dispensing", count: scopedPrescriptions.length },
            { id: "suppliers", label: "Suppliers", count: suppliers.length },
          ]}
        />
      )}

      {tab === "inventory" && activeRole !== "Patient" && (
        <DataTable
          data={medicines as unknown as Record<string, unknown>[]}
          columns={medCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search medicine, generic name, batch..."
          exportFilename="cityhospital-pharmacy-inventory"
        />
      )}
      {(tab === "prescriptions" || activeRole === "Patient") && (
        <DataTable
          data={scopedPrescriptions as unknown as Record<string, unknown>[]}
          columns={rxCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search Rx ID, patient, doctor..."
          exportFilename="cityhospital-prescriptions"
        />
      )}
      {tab === "suppliers" && (
        <DataTable
          data={suppliers as unknown as Record<string, unknown>[]}
          columns={supCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search supplier name, GSTIN..."
          exportFilename="cityhospital-pharmacy-suppliers"
        />
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Medicine to Pharmacy"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="med-form">Save Medicine</Button>
          </>
        }
      >
        <form id="med-form" onSubmit={handleAddMed} className="space-y-3">
          <FieldWrapper label="Medicine Name" required><Input value={medName} onChange={(e) => setMedName(e.target.value)} required /></FieldWrapper>
          <FieldWrapper label="Generic Name" required><Input value={genericName} onChange={(e) => setGenericName(e.target.value)} required /></FieldWrapper>
          <div className="grid grid-cols-2 gap-2">
            <FieldWrapper label="Batch No." required><Input value={batchNo} onChange={(e) => setBatchNo(e.target.value)} required /></FieldWrapper>
            <FieldWrapper label="Initial Stock" required><Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} required /></FieldWrapper>
            <FieldWrapper label="Selling Price (INR)" required><Input type="number" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} required /></FieldWrapper>
            <FieldWrapper label="Expiry Date" required><Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required /></FieldWrapper>
          </div>
        </form>
      </Modal>
    </div>
  );
}
