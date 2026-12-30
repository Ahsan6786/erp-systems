import { SEED_EMPLOYEES } from "@/data/seed/peoplehub/employees";
import type { Employee } from "@/types/peoplehub";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getEmployees(): Employee[] {
  ensureSeedInitialized();
  return safeReadStorage<Employee[]>(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
}

export function getEmployeeById(id: string): Employee | undefined {
  return getEmployees().find((e) => e.id === id);
}

export function addEmployee(
  input: Omit<Employee, "id" | "leaveBalances"> & {
    id?: string;
    leaveBalances?: Employee["leaveBalances"];
  }
): Employee {
  const list = getEmployees();
  const nextNum = 1001 + list.length + Math.floor(Math.random() * 5);
  const id = input.id || `EMP-${nextNum}`;
  const created: Employee = {
    ...input,
    id: list.some((e) => e.id === id) ? generateUniqueId("EMP") : id,
    leaveBalances: input.leaveBalances ?? {
      "Casual Leave": 12,
      "Sick Leave": 10,
      "Earned Leave": 15,
      "Privilege Leave": 10,
      "Maternity Leave": 180,
      "Paternity Leave": 15,
      "Unpaid Leave": 30,
      "Compensatory Off": 0,
    },
  };
  safeWriteStorage(STORAGE_KEYS.EMPLOYEES, [created, ...list]);
  return created;
}

export function updateEmployee(id: string, patch: Partial<Employee>): Employee | null {
  const list = getEmployees();
  let updated: Employee | null = null;
  const next = list.map((e) => {
    if (e.id !== id) return e;
    updated = { ...e, ...patch };
    return updated;
  });
  if (updated) {
    safeWriteStorage(STORAGE_KEYS.EMPLOYEES, next);
  }
  return updated;
}

export function deleteEmployee(id: string): boolean {
  const list = getEmployees();
  const next = list.filter((e) => e.id !== id);
  if (next.length === list.length) return false;
  return safeWriteStorage(STORAGE_KEYS.EMPLOYEES, next);
}

export function toggleEmployeeStatus(id: string): Employee | null {
  const emp = getEmployeeById(id);
  if (!emp) return null;
  return updateEmployee(id, {
    employmentStatus: emp.employmentStatus === "Active" ? "Inactive" : "Active",
  });
}

export function searchEmployees(query: string, department?: string, status?: string): Employee[] {
  const q = query.trim().toLowerCase();
  return getEmployees().filter((e) => {
    if (department && department !== "All" && e.department !== department) return false;
    if (status && status !== "All" && e.employmentStatus !== status) return false;
    if (!q) return true;
    return (
      e.fullName.toLowerCase().includes(q) ||
      e.id.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q) ||
      e.designation.toLowerCase().includes(q)
    );
  });
}
