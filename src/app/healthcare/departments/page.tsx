"use client";

import React from "react";
import { useHealthcareStore } from "@/store/useHealthcareStore";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function DepartmentsPage() {
  const departments = useHealthcareStore((s) => s.departments);

  return (
    <div className="space-y-4">
      <PageHeader title="Clinical Departments" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => (
          <Card key={d.id}>
            <CardHeader
              title={`${d.code} · ${d.name}`}
              subtitle={`${d.floor} · Head: ${d.headDoctorName}`}
              action={<Badge>{d.status}</Badge>}
            />
            <CardBody className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-[#F7F8FA] border border-[#E5E7EB] rounded">
                <div className="text-[#6B7280]">Doctors</div>
                <div className="font-semibold tabular-nums mt-0.5">{d.activeDoctors}</div>
              </div>
              <div className="p-2 bg-[#F7F8FA] border border-[#E5E7EB] rounded">
                <div className="text-[#6B7280]">Beds</div>
                <div className="font-semibold tabular-nums mt-0.5">{d.totalBeds}</div>
              </div>
              <div className="p-2 bg-[#F7F8FA] border border-[#E5E7EB] rounded">
                <div className="text-[#6B7280]">Monthly Visits</div>
                <div className="font-semibold tabular-nums mt-0.5">{d.monthlyVisits}</div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
