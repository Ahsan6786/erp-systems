import React, { Suspense } from "react";
import { HealthcareShell } from "@/components/healthcare/HealthcareShell";

export default function HealthcareLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F8FA]" />}>
      <HealthcareShell>{children}</HealthcareShell>
    </Suspense>
  );
}
