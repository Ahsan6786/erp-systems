import { SEED_PAYSLIPS } from "@/data/seed/peoplehub/payroll";
import type { Payslip } from "@/types/peoplehub";
import { addNotification } from "./notifications";
import {
  deleteDocumentBlob,
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  saveDocumentBlob,
  STORAGE_KEYS,
} from "./storage";

export function getPayslips(): Payslip[] {
  ensureSeedInitialized();
  return safeReadStorage<Payslip[]>(STORAGE_KEYS.PAYSLIPS, SEED_PAYSLIPS);
}

export async function addPayslip(
  input: Omit<Payslip, "id" | "grossSalary" | "totalDeductions" | "netSalary" | "generatedAt">,
  file?: File
): Promise<Payslip> {
  const list = getPayslips();
  const grossSalary = input.basicSalary + input.hra + input.allowances + input.bonuses;
  const totalDeductions = input.pf + input.professionalTax + input.otherDeductions;
  const netSalary = Math.max(0, grossSalary - totalDeductions);

  let blobId: string | undefined;
  let uploadedFileName = input.uploadedFileName;
  if (file) {
    blobId = generateUniqueId("PAYBLOB");
    uploadedFileName = file.name;
    await saveDocumentBlob(blobId, file);
  }

  const created: Payslip = {
    ...input,
    id: generateUniqueId("PAY"),
    grossSalary,
    totalDeductions,
    netSalary,
    generatedAt: new Date().toISOString().slice(0, 10),
    blobId,
    uploadedFileName,
  };

  safeWriteStorage(STORAGE_KEYS.PAYSLIPS, [created, ...list]);
  addNotification({
    type: "New Payslip",
    title: `Payslip Generated (${created.monthLabel})`,
    message: `Your salary statement for ${created.monthLabel} is now available.`,
    targetRole: "Employee",
    targetEmployeeId: created.employeeId,
    href: "/peoplehub/payroll",
  });
  return created;
}

export function updatePayslip(id: string, patch: Partial<Payslip>): Payslip | null {
  const list = getPayslips();
  let updated: Payslip | null = null;
  const next = list.map((p) => {
    if (p.id !== id) return p;
    const merged = { ...p, ...patch };
    const grossSalary = merged.basicSalary + merged.hra + merged.allowances + merged.bonuses;
    const totalDeductions = merged.pf + merged.professionalTax + merged.otherDeductions;
    updated = {
      ...merged,
      grossSalary,
      totalDeductions,
      netSalary: Math.max(0, grossSalary - totalDeductions),
    };
    return updated;
  });
  if (updated) {
    safeWriteStorage(STORAGE_KEYS.PAYSLIPS, next);
  }
  return updated;
}

export async function deletePayslip(id: string): Promise<boolean> {
  const list = getPayslips();
  const target = list.find((p) => p.id === id);
  if (!target) return false;
  if (target.blobId) {
    await deleteDocumentBlob(target.blobId);
  }
  return safeWriteStorage(
    STORAGE_KEYS.PAYSLIPS,
    list.filter((p) => p.id !== id)
  );
}
