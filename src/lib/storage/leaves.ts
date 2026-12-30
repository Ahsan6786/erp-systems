import { SEED_LEAVES } from "@/data/seed/peoplehub/leaves";
import { SEED_LEAVE_CONFIGS } from "@/data/seed/peoplehub/departments";
import type { LeaveApplication, LeaveCategory, LeaveTypeConfig } from "@/types/peoplehub";
import { getEmployees, updateEmployee } from "./employees";
import { addNotification } from "./notifications";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getLeaves(): LeaveApplication[] {
  ensureSeedInitialized();
  return safeReadStorage<LeaveApplication[]>(STORAGE_KEYS.LEAVES, SEED_LEAVES);
}

export function getLeaveConfigs(): LeaveTypeConfig[] {
  ensureSeedInitialized();
  return safeReadStorage<LeaveTypeConfig[]>(STORAGE_KEYS.LEAVE_CONFIGS, SEED_LEAVE_CONFIGS);
}

export function updateLeaveConfig(category: LeaveCategory, patch: Partial<LeaveTypeConfig>): void {
  const list = getLeaveConfigs();
  const next = list.map((c) => (c.category === category ? { ...c, ...patch } : c));
  safeWriteStorage(STORAGE_KEYS.LEAVE_CONFIGS, next);
}

export function allocateLeaveBalance(
  employeeId: string,
  category: LeaveCategory,
  newBalance: number
): void {
  const emp = getEmployees().find((e) => e.id === employeeId);
  if (!emp) return;
  updateEmployee(employeeId, {
    leaveBalances: {
      ...emp.leaveBalances,
      [category]: Math.max(0, newBalance),
    },
  });
}

export function calculateLeaveDays(startDate: string, endDate: string): number {
  const s = new Date(startDate);
  const e = new Date(endDate);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 0;
  return Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

export function applyForLeave(input: {
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveCategory;
  startDate: string;
  endDate: string;
  reason: string;
}): { ok: boolean; error?: string; data?: LeaveApplication } {
  const days = calculateLeaveDays(input.startDate, input.endDate);
  if (days <= 0) {
    return { ok: false, error: "End date must be on or after start date." };
  }

  const leaves = getLeaves();
  const overlap = leaves.find(
    (l) =>
      l.employeeId === input.employeeId &&
      (l.status === "Pending" || l.status === "Approved") &&
      !(input.endDate < l.startDate || input.startDate > l.endDate)
  );
  if (overlap) {
    return {
      ok: false,
      error: `Overlaps with existing ${overlap.status.toLowerCase()} leave (${overlap.startDate} to ${overlap.endDate}).`,
    };
  }

  const emp = getEmployees().find((e) => e.id === input.employeeId);
  const available = emp?.leaveBalances?.[input.leaveType] ?? 0;
  if (input.leaveType !== "Unpaid Leave" && days > available) {
    return {
      ok: false,
      error: `Insufficient ${input.leaveType} balance (${available} days available, ${days} requested).`,
    };
  }

  const created: LeaveApplication = {
    id: generateUniqueId("LVE"),
    ...input,
    days,
    status: "Pending",
    appliedAt: new Date().toISOString(),
  };

  safeWriteStorage(STORAGE_KEYS.LEAVES, [created, ...leaves]);
  return { ok: true, data: created };
}

export function approveLeave(id: string, reviewerName: string, comments?: string): LeaveApplication | null {
  const leaves = getLeaves();
  const target = leaves.find((l) => l.id === id);
  if (!target || target.status !== "Pending") return null;

  const updated: LeaveApplication = {
    ...target,
    status: "Approved",
    reviewedBy: reviewerName,
    reviewedAt: new Date().toISOString(),
    comments: comments?.trim() || "Approved",
  };
  safeWriteStorage(
    STORAGE_KEYS.LEAVES,
    leaves.map((l) => (l.id === id ? updated : l))
  );

  // Deduct balance automatically
  const emp = getEmployees().find((e) => e.id === target.employeeId);
  if (emp) {
    const currentBal = emp.leaveBalances[target.leaveType] ?? 0;
    updateEmployee(emp.id, {
      leaveBalances: {
        ...emp.leaveBalances,
        [target.leaveType]: Math.max(0, currentBal - target.days),
      },
    });
  }

  addNotification({
    type: "Leave Approved",
    title: `Leave Approved (${target.id})`,
    message: `Your ${target.leaveType} (${target.startDate} to ${target.endDate}) was approved by ${reviewerName}.`,
    targetRole: "Employee",
    targetEmployeeId: target.employeeId,
    href: "/peoplehub/leaves",
  });

  return updated;
}

export function rejectLeave(id: string, reviewerName: string, comments?: string): LeaveApplication | null {
  const leaves = getLeaves();
  const target = leaves.find((l) => l.id === id);
  if (!target || target.status !== "Pending") return null;

  const updated: LeaveApplication = {
    ...target,
    status: "Rejected",
    reviewedBy: reviewerName,
    reviewedAt: new Date().toISOString(),
    comments: comments?.trim() || "Rejected",
  };
  safeWriteStorage(
    STORAGE_KEYS.LEAVES,
    leaves.map((l) => (l.id === id ? updated : l))
  );

  addNotification({
    type: "Leave Rejected",
    title: `Leave Rejected (${target.id})`,
    message: `Your ${target.leaveType} request was rejected: ${updated.comments}`,
    targetRole: "Employee",
    targetEmployeeId: target.employeeId,
    href: "/peoplehub/leaves",
  });

  return updated;
}

export function cancelLeave(id: string): LeaveApplication | null {
  const leaves = getLeaves();
  const target = leaves.find((l) => l.id === id);
  if (!target || target.status !== "Pending") return null;

  const updated: LeaveApplication = { ...target, status: "Cancelled" };
  safeWriteStorage(
    STORAGE_KEYS.LEAVES,
    leaves.map((l) => (l.id === id ? updated : l))
  );
  return updated;
}
