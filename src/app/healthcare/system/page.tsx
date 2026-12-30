"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { ConfirmDialog } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDateTime } from "@/lib/utils";
import type { HospitalAuditLog, HospitalRole } from "@/types/healthcare";

const ROLES: HospitalRole[] = [
  "Super Administrator",
  "Hospital Administrator",
  "Medical Director",
  "Doctor",
  "Nurse",
  "Receptionist",
  "Lab Technician",
  "Pharmacist",
  "Accountant",
  "HR Manager",
  "Ward Manager",
];

export default function HospitalSystemPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "notifications";

  const notifications = useHealthcareStore((s) => s.notifications);
  const auditLogs = useHealthcareStore((s) => s.auditLogs);
  const settings = useHealthcareStore((s) => s.settings);
  const markNotificationRead = useHealthcareStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useHealthcareStore((s) => s.markAllNotificationsRead);
  const setActiveRole = useHealthcareStore((s) => s.setActiveRole);
  const updateSettings = useHealthcareStore((s) => s.updateSettings);
  const resetDemoData = useHealthcareStore((s) => s.resetDemoData);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [tab, setTab] = useState(initialTab);
  const [resetOpen, setResetOpen] = useState(false);
  const [hospitalName, setHospitalName] = useState(settings.hospitalName);
  const [location, setLocation] = useState(settings.location);
  const [gstin, setGstin] = useState(settings.gstin);

  const auditCols: ColumnDef<HospitalAuditLog, unknown>[] = [
    { accessorKey: "timestamp", header: "Timestamp", cell: ({ row }) => <span className="text-xs tabular-nums text-[#6B7280]">{formatDateTime(row.original.timestamp)}</span> },
    { accessorKey: "user", header: "User / Role", cell: ({ row }) => <div className="text-xs"><div className="font-semibold">{row.original.user}</div><div className="text-[10px] text-[#6B7280]">{row.original.role}</div></div> },
    { accessorKey: "module", header: "Module", cell: ({ row }) => <Badge variant="neutral">{row.original.module}</Badge> },
    { accessorKey: "action", header: "Action", cell: ({ row }) => <span className="text-xs font-semibold">{row.original.action}</span> },
    { accessorKey: "referenceId", header: "Ref ID", cell: ({ row }) => <span className="font-mono text-xs text-[#2563EB]">{row.original.referenceId}</span> },
    { accessorKey: "description", header: "Description", cell: ({ row }) => <span className="text-xs text-[#4B5563]">{row.original.description}</span> },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="System, Permissions & Audit Logs"
        actions={
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </Button>
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: "notifications", label: "Notifications", count: notifications.filter((n) => !n.read).length },
          { id: "roles", label: "Users & Permissions" },
          { id: "audit", label: "Audit Logs", count: auditLogs.length },
          { id: "settings", label: "Hospital Settings" },
        ]}
      />

      {tab === "notifications" && (
        <Card>
          <CardHeader
            title="Hospital Alerts & Notifications"
            action={<Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>Mark All Read</Button>}
          />
          <CardBody className="p-0 divide-y divide-[#E5E7EB]">
            {notifications.map((n) => (
              <div key={n.id} className={`p-4 flex items-center justify-between gap-3 ${n.read ? "bg-white" : "bg-[#EFF6FF]"}`}>
                <div className="text-xs space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Badge variant={n.severity === "danger" ? "danger" : n.severity === "warning" ? "warning" : "info"}>{n.module}</Badge>
                    <span className="font-semibold text-[#172B4D]">{n.title}</span>
                  </div>
                  <div className="text-[#4B5563]">{n.message}</div>
                </div>
                {!n.read && (
                  <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>Mark Read</Button>
                )}
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {tab === "roles" && (
        <div className="space-y-4">
          <div className="px-4 py-2.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-md text-xs text-[#92400E]">
            <strong>Demonstration-Only Security:</strong> Role switching and permissions below are frontend-only simulations, not production authentication or server-enforced access control.
          </div>
          <Card>
            <CardHeader title="Active Simulated Role" />
            <CardBody className="flex items-center gap-3">
              <Select
                value={settings.activeRole}
                onChange={(e) => {
                  setActiveRole(e.target.value as HospitalRole);
                  addToast({ title: "Role Updated", description: e.target.value, variant: "info" });
                }}
                className="max-w-xs"
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === "audit" && (
        <DataTable
          data={auditLogs as unknown as Record<string, unknown>[]}
          columns={auditCols as ColumnDef<Record<string, unknown>, unknown>[]}
          searchPlaceholder="Search action, user, module, ref ID..."
          exportFilename="cityhospital-hospital-audit-logs"
        />
      )}

      {tab === "settings" && (
        <Card>
          <CardHeader title="Hospital Profile" />
          <CardBody>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSettings({ hospitalName, location, gstin });
                addToast({ title: "Settings Saved", variant: "success" });
              }}
              className="space-y-3 max-w-lg"
            >
              <FieldWrapper label="Hospital Name"><Input value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} /></FieldWrapper>
              <FieldWrapper label="Location"><Input value={location} onChange={(e) => setLocation(e.target.value)} /></FieldWrapper>
              <FieldWrapper label="GSTIN"><Input value={gstin} onChange={(e) => setGstin(e.target.value)} /></FieldWrapper>
              <Button variant="primary" type="submit">Save Hospital Settings</Button>
            </form>
          </CardBody>
        </Card>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset Hospital Demo Dataset"
        description="Restore all 500 patients, 35 doctors, 80 nurses, 150 beds, 1000 appointments, 200 admissions, 1000 lab records, 200 medicines, and 500 invoices?"
        confirmLabel="Reset All Data"
      />
    </div>
  );
}
