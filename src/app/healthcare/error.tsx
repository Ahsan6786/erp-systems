"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function HealthcareError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 max-w-lg mx-auto my-10 space-y-3">
      <h2 className="text-base font-semibold text-[#172B4D]">
        Unable to load this hospital module
      </h2>
      <p className="text-xs text-[#6B7280] leading-relaxed">
        {error.message || "An unexpected client-side error occurred."}
      </p>
      <div className="flex items-center gap-2 pt-2">
        <Button variant="primary" onClick={reset}>
          Retry
        </Button>
        <Link href="/healthcare">
          <Button variant="secondary">Return to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
