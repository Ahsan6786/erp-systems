import { SEED_ATTENDANCE } from "@/data/seed/peoplehub/attendance";
import type { AttendanceRecord } from "@/types/peoplehub";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getAttendance(): AttendanceRecord[] {
  ensureSeedInitialized();
  return safeReadStorage<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, SEED_ATTENDANCE);
}

export function addAttendance(input: Omit<AttendanceRecord, "id">): AttendanceRecord {
  const list = getAttendance();
  const created: AttendanceRecord = {
    ...input,
    id: generateUniqueId("ATT"),
  };
  safeWriteStorage(STORAGE_KEYS.ATTENDANCE, [created, ...list]);
  return created;
}

export function updateAttendance(id: string, patch: Partial<AttendanceRecord>): AttendanceRecord | null {
  const list = getAttendance();
  let updated: AttendanceRecord | null = null;
  const next = list.map((r) => {
    if (r.id !== id) return r;
    updated = { ...r, ...patch };
    return updated;
  });
  if (updated) {
    safeWriteStorage(STORAGE_KEYS.ATTENDANCE, next);
  }
  return updated;
}

export function checkInEmployee(
  employeeId: string,
  employeeName: string,
  department: string,
  dateStr: string,
  timeStr: string
): AttendanceRecord {
  const list = getAttendance();
  const existing = list.find((r) => r.employeeId === employeeId && r.date === dateStr);
  const [hh, mm] = timeStr.split(":").map(Number);
  const isLate = hh > 9 || (hh === 9 && mm > 45);
  if (existing) {
    return (
      updateAttendance(existing.id, {
        checkIn: timeStr,
        status: isLate ? "Late" : "Present",
      }) ?? existing
    );
  }
  return addAttendance({
    employeeId,
    employeeName,
    department,
    date: dateStr,
    checkIn: timeStr,
    workingHours: 0,
    status: isLate ? "Late" : "Present",
  });
}

export function checkOutEmployee(
  employeeId: string,
  dateStr: string,
  timeStr: string
): AttendanceRecord | null {
  const list = getAttendance();
  const existing = list.find((r) => r.employeeId === employeeId && r.date === dateStr);
  if (!existing || !existing.checkIn) return null;

  const [inH, inM] = existing.checkIn.split(":").map(Number);
  const [outH, outM] = timeStr.split(":").map(Number);
  const hours = Math.max(0.25, Number(((outH * 60 + outM - (inH * 60 + inM)) / 60).toFixed(2)));
  return updateAttendance(existing.id, {
    checkOut: timeStr,
    workingHours: hours,
  });
}
