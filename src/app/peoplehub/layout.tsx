import { Suspense } from "react";
import type { Metadata } from "next";
import { PeopleHubShell } from "@/components/peoplehub/PeopleHubShell";

export const metadata: Metadata = {
  title: "PeopleHub | Enterprise ESS Management",
  description: "Enterprise Employee Self-Service & HR Operations Platform",
};

export default function PeopleHubLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Loading PeopleHub...</div>}>
      <PeopleHubShell>{children}</PeopleHubShell>
    </Suspense>
  );
}
