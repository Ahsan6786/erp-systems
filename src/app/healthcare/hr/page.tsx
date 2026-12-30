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
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDate, formatINR } from "@/lib/utils";
import type { EquipmentItem, HospitalEmployee, HospitalInventoryItem } from "@/types/healthcare";

export default function HospitalAdminPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "employees";

  const employees = useHealthcareStore((s) => s.employees);
  const departments = useHealthcareStore((s) => s.departments);
  const inventory = useHealthcareStore((s) => s.inventory);
  const equipment = useHealthcareStore((s) => s.equipment);
  const addEmployee = useHealthcareStore((s) => s.addEmployee);
  const adjustHospitalInventory = useHealthcareStore((s) => s.adjustHospitalInventory);
  const updateEquipmentStatus = useHealthcareStore((s) => s.updateEquipmentStatus);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [tab, setTab] = useState(initialTab);
  const [addOpen, setAddOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState(departments[0]?.name ?? "General Medicine");
  const [designation, setDesignation] = useState("Staff Nurse");
  const [salary, setSalary] = useState("42000");

  const stats = useMemo(() => {
    const payroll = employees.reduce((s, e) => s + e.salary, 0);
    const present = employees.filter((e) => e.attendanceStatus === "Present").length;
    const lowInv = inventory.filter((i) => i.stock < i.minStock).length;
    const eqDue = equipment.filter((e) => e.status !== "Operational").length;
    return { count: employees.length, present, payroll, lowInv, eqDue };
  }, [employees, inventory, equipment]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `HEMP-${String(employees.length + 1).padStart(3, "0")}`;
    addEmployee({
      id,
      fullName,
      department,
      designation,
      phone: "+91 9822000111",
      joiningDate: "2026-12-30",
      salary: Number(salary) || 35000,
      shift: "Day",
      attendanceStatus: "Present",
      status: "Active",
    });
    addToast({ title: "Employee Added", description: fullName, variant: "success" });
    setAddOpen(false);
    setFullName("");
  };

  const empCols: ColumnDef<HospitalEmployee, unknown>[] = [
    { accessorKey: "id", header: "ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "fullName", header: "Name", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.fullName}</span> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs">{row.original.department}</span> },
    { accessorKey: "designation", header: "Designation", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.designation}</span> },
    { accessorKey: "shift", header: "Shift", cell: ({ row }) => <span className="text-xs">{row.original.shift}</span> },
    { accessorKey: "salary", header: "Monthly CTC", cell: ({ row }) => <span className="text-xs tabular-nums">{formatINR(row.original.salary)}</span> },
    { accessorKey: "attendanceStatus", header: "Today", cell: ({ row }) => <Badge>{row.original.attendanceStatus}</Badge> },
  ];

  const invCols: ColumnDef<HospitalInventoryItem, unknown>[] = [
    { accessorKey: "sku", header: "SKU", cell: ({ row }) => <span className="font-mono text-xs">{row.original.sku}</span> },
    { accessorKey: "name", header: "Item", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.name}</span> },
    { accessorKey: "category", header: "Category", cell: ({ row }) => <span className="text-xs">{row.original.category}</span> },
    { accessorKey: "stock", header: "Stock", cell: ({ row }) => <span className={`text-xs font-semibold tabular-nums ${row.original.stock < row.original.minStock ? "text-[#DC2626]" : ""}`}>{row.original.stock}</span> },
    { accessorKey: "unitCost", header: "Unit Cost", cell: ({ row }) => <span className="text-xs tabular-nums">{formatINR(row.original.unitCost)}</span> },
    {
      id: "action",
      header: "Adjust",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="secondary" size="sm" onClick={() => adjustHospitalInventory(row.original.id, 10)}>+10</Button>
          <Button variant="ghost" size="sm" onClick={() => adjustHospitalInventory(row.original.id, -5)}>-5</Button>
        </div>
      ),
    },
  ];

  const eqCols: ColumnDef<EquipmentItem, unknown>[] = [
    { accessorKey: "id", header: "ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span> },
    { accessorKey: "name", header: "Equipment", cell: ({ row }) => <div className="text-xs"><div className="font-semibold">{row.original.name}</div><div className="font-mono text-[10px] text-[#6B7280]">{row.original.serialNumber}</div></div> },
    { accessorKey: "department", header: "Department", cell: ({ row }) => <span className="text-xs">{row.original.department}</span> },
    { accessorKey: "nextMaintenance", header: "Next Service", cell: ({ row }) => <span className="text-xs tabular-nums">{formatDate(row.original.nextMaintenance)}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
    {
      id: "action",
      header: "Maintenance",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status !== "Operational" ? (
          <Button variant="secondary" size="sm" onClick={() => updateEquipmentStatus(row.original.id, "Operational")}>
            Mark Operational
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => updateEquipmentStatus(row.original.id, "Maintenance Due")}>
            Flag Service
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Hospital HR, Inventory & Equipment"
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Add Employee
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total Staff" value={stats.count} />
        <KpiCard label="Present Today" value={stats.present} tone="success" />
        <KpiCard label="Monthly Payroll" value={formatINR(stats.payroll)} tone="info" />
        <KpiCard label="Inv / Equip Alerts" value={`${stats.lowInv} / ${stats.eqDue}`} tone="warning" />
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: "employees", label: "Employees & Attendance", count: employees.length },
          { id: "payroll", label: "Payroll Overview", count: employees.length },
          { id: "inventory", label: "Hospital Inventory", count: inventory.length },
          { id: "equipment", label: "Biomedical Equipment", count: equipment.length },
        ]}
      />

      {(tab === "employees" || tab === "payroll") && (
        <DataTable
          data={employees as unknown as Record<string, unknown>[]}
          columns={empCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search employee name, department..."
          exportFilename="cityhospital-hospital-hr"
        />
      )}
      {tab === "inventory" && (
        <DataTable
          data={inventory as unknown as Record<string, unknown>[]}
          columns={invCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search SKU, item name..."
          exportFilename="cityhospital-hospital-inventory"
        />
      )}
      {tab === "equipment" && (
        <DataTable
          data={equipment as unknown as Record<string, unknown>[]}
          columns={eqCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search equipment, serial number..."
          exportFilename="cityhospital-hospital-equipment"
        />
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Hospital Employee"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="hemp-form">Save</Button>
          </>
        }
      >
        <form id="hemp-form" onSubmit={handleAdd} className="space-y-3">
          <FieldWrapper label="Full Name" required><Input value={fullName} onChange={(e) => setFullName(e.target.value)} required /></FieldWrapper>
          <FieldWrapper label="Department" required>
            <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
              {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Designation" required><Input value={designation} onChange={(e) => setDesignation(e.target.value)} required /></FieldWrapper>
          <FieldWrapper label="Monthly Salary (INR)" required><Input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} required /></FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
