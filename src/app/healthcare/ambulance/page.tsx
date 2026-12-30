"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FieldWrapper, Input, Select } from "@/components/ui/FormFields";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function AmbulancePage() {
  const ambulances = useHealthcareStore((s) => s.ambulances);
  const dispatches = useHealthcareStore((s) => s.dispatches);
  const dispatchAmbulance = useHealthcareStore((s) => s.dispatchAmbulance);
  const completeAmbulanceDispatch = useHealthcareStore((s) => s.completeAmbulanceDispatch);
  const addToast = useHealthcareStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const availAmbs = ambulances.filter((a) => a.status === "Available");
  const [ambId, setAmbId] = useState(availAmbs[0]?.id ?? "");
  const [patientName, setPatientName] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ambId) return;
    dispatchAmbulance(ambId, patientName, pickupLocation);
    addToast({ title: "Ambulance Dispatched", description: `${pickupLocation}`, variant: "warning" });
    setModalOpen(false);
    setPatientName("");
    setPickupLocation("");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Ambulance & Emergency Dispatch"
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)} disabled={availAmbs.length === 0}>
            <Plus className="w-3.5 h-3.5" />
            Dispatch Ambulance
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Ambulance Fleet" />
          <div className="divide-y divide-[#E5E7EB] text-xs">
            {ambulances.map((a) => (
              <div key={a.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-mono font-semibold text-[#172B4D]">{a.vehicleReg} ({a.type})</div>
                  <div className="text-[#6B7280]">Driver: {a.driverName} · {a.driverPhone} · Service: {formatDate(a.lastServiceDate)}</div>
                </div>
                <Badge>{a.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Dispatch Records" />
          <div className="divide-y divide-[#E5E7EB] text-xs">
            {dispatches.map((d) => (
              <div key={d.id} className="px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#172B4D]">{d.patientName} · <span className="font-mono">{d.vehicleReg}</span></div>
                  <div className="text-[#6B7280]">{d.pickupLocation} · {formatDateTime(d.dispatchTime)}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge>{d.status}</Badge>
                  {d.status !== "Completed" && (
                    <Button variant="secondary" size="sm" onClick={() => completeAmbulanceDispatch(d.id)}>
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Dispatch Emergency Ambulance"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="amb-form">Dispatch Now</Button>
          </>
        }
      >
        <form id="amb-form" onSubmit={handleDispatch} className="space-y-3">
          <FieldWrapper label="Available Ambulance" required>
            <Select value={ambId} onChange={(e) => setAmbId(e.target.value)}>
              {availAmbs.map((a) => <option key={a.id} value={a.id}>{a.vehicleReg} ({a.type})</option>)}
            </Select>
          </FieldWrapper>
          <FieldWrapper label="Patient / Caller Name" required>
            <Input value={patientName} onChange={(e) => setPatientName(e.target.value)} required />
          </FieldWrapper>
          <FieldWrapper label="Pickup Location (Pune)" required>
            <Input value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} required />
          </FieldWrapper>
        </form>
      </Modal>
    </div>
  );
}
