import type { AttendanceRecord } from "@/types/peoplehub";
import { SEED_EMPLOYEES } from "./employees";

function buildSeedAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const activeEmployees = SEED_EMPLOYEES.filter((e) => e.employmentStatus === "Active");
  // Generate realistic December 2026 attendance up to Dec 30, 2026
  for (let day = 1; day <= 30; day++) {
    const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
    const dow = new Date(2026, 11, day).getDay(); // 0=Sun, 6=Sat

    for (let idx = 0; idx < activeEmployees.length; idx++) {
      const emp = activeEmployees[idx];
      if (dow === 0 || dow === 6) {
        records.push({
          id: `ATT-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          workingHours: 0,
          status: "Weekly Off",
        });
        continue;
      }

      if (day === 18 || day === 25) {
        records.push({
          id: `ATT-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          workingHours: 0,
          status: "Holiday",
          notes: day === 18 ? "Company Foundation Day" : "Christmas Day",
        });
        continue;
      }

      // Skip today (Dec 30) for EMP-1003 so user can test live Check In!
      if (day === 30 && emp.id === "EMP-1003") {
        continue;
      }

      const mod = (day + idx) % 14;
      if (mod === 5) {
        records.push({
          id: `ATT-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          workingHours: 0,
          status: "On Leave",
          notes: "Approved leave",
        });
      } else if (mod === 9) {
        records.push({
          id: `ATT-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkIn: "10:05",
          checkOut: "18:45",
          workingHours: 8.67,
          status: "Late",
          notes: "Traffic delay",
        });
      } else if (mod === 12) {
        records.push({
          id: `ATT-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkIn: "09:30",
          checkOut: "13:45",
          workingHours: 4.25,
          status: "Half Day",
        });
      } else {
        const inMin = 18 + ((idx * 3 + day) % 14);
        const outHour = 18;
        const outMin = 25 + ((idx * 5 + day) % 25);
        records.push({
          id: `ATT-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkIn: `09:${String(inMin).padStart(2, "0")}`,
          checkOut: `${outHour}:${String(outMin).padStart(2, "0")}`,
          workingHours: Number((8.9 + ((idx + day) % 7) * 0.1).toFixed(2)),
          status: "Present",
        });
      }
    }
  }
  return records;
}

export const SEED_ATTENDANCE: AttendanceRecord[] = buildSeedAttendance();
