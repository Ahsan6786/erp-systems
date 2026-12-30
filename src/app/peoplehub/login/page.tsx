"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/hooks/usePeopleHub";
import { ensureSeedInitialized, setSession } from "@/lib/storage/storage";
import type { PeopleHubRole } from "@/types/peoplehub";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(4, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function PeopleHubLoginPage() {
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@peoplehub.demo",
      password: "demo123",
    },
  });

  const signInWithRole = (role: PeopleHubRole) => {
    ensureSeedInitialized();
    const acc = DEMO_ACCOUNTS[role];
    setSession({
      ...acc,
      role,
      loginAt: new Date().toISOString(),
    });
    router.push("/peoplehub");
  };

  const onSubmit = (data: LoginForm) => {
    setAuthError(null);
    if (data.password !== "demo123") {
      setAuthError("Invalid demonstration password. Use demo123.");
      return;
    }
    const matchedEntry = (Object.entries(DEMO_ACCOUNTS) as [PeopleHubRole, (typeof DEMO_ACCOUNTS)[PeopleHubRole]][]).find(
      ([, acc]) => acc.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (!matchedEntry) {
      setAuthError("Use one of the predefined demo emails listed below.");
      return;
    }
    signInWithRole(matchedEntry[0]);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="inline-flex h-10 w-10 rounded-xl bg-[#0F172A] text-white items-center justify-center font-bold text-sm mb-3">
            PH
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            PeopleHub
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Enterprise Employee Self-Service &amp; HR Management
          </p>
        </div>

        <div className="px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <strong>Demonstration Authentication Only:</strong> Credentials are simulated locally in
            the browser and are not suitable for production security without a server backend.
          </span>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Work Email
              </label>
              <input
                type="email"
                {...register("email")}
                className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#2563EB]"
                placeholder="admin@peoplehub.demo"
              />
              {errors.email && (
                <p className="text-[11px] text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                {...register("password")}
                className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#2563EB]"
                placeholder="demo123"
              />
              {errors.password && (
                <p className="text-[11px] text-red-600 mt-1">{errors.password.message}</p>
              )}
            </div>

            {authError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-9 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Sign In to PeopleHub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#E2E8F0]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              One-Click Demo Accounts (Password: demo123)
            </div>
            <div className="space-y-2">
              {(["Super Admin", "HR Manager", "Employee"] as PeopleHubRole[]).map((role) => {
                const acc = DEMO_ACCOUNTS[role];
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setValue("email", acc.email);
                      setValue("password", "demo123");
                      signInWithRole(role);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-slate-50 text-left flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0F172A]">{role}</div>
                      <div className="text-[11px] text-slate-500">{acc.email}</div>
                    </div>
                    <span className="text-[11px] font-medium text-[#2563EB]">Enter →</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link href="/" className="text-xs text-slate-500 hover:text-[#2563EB]">
            ← Back to Enterprise ERP Suite
          </Link>
        </div>
      </div>
    </div>
  );
}
