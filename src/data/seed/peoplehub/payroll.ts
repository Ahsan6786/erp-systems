import type { Payslip } from "@/types/peoplehub";
import { SEED_EMPLOYEES } from "./employees";

const SALARY_MAP: Record<string, { basic: number; hra: number; allow: number; bonus: number }> = {
  "EMP-1001": { basic: 165000, hra: 66000, allow: 38000, bonus: 15000 },
  "EMP-1002": { basic: 135000, hra: 54000, allow: 28000, bonus: 10000 },
  "EMP-1003": { basic: 88000, hra: 35200, allow: 18500, bonus: 5000 },
  "EMP-1004": { basic: 140000, hra: 56000, allow: 30000, bonus: 12000 },
  "EMP-1005": { basic: 62000, hra: 24800, allow: 14000, bonus: 0 },
  "EMP-1006": { basic: 95000, hra: 38000, allow: 20000, bonus: 5000 },
  "EMP-1007": { basic: 65000, hra: 26000, allow: 14500, bonus: 0 },
  "EMP-1008": { basic: 120000, hra: 48000, allow: 25000, bonus: 8000 },
  "EMP-1009": { basic: 92000, hra: 36800, allow: 19000, bonus: 5000 },
  "EMP-1010": { basic: 82000, hra: 32800, allow: 16500, bonus: 0 },
  "EMP-1011": { basic: 58000, hra: 23200, allow: 12000, bonus: 0 },
  "EMP-1012": { basic: 85000, hra: 34000, allow: 22000, bonus: 15000 },
  "EMP-1013": { basic: 25000, hra: 5000, allow: 5000, bonus: 0 },
  "EMP-1014": { basic: 55000, hra: 22000, allow: 10000, bonus: 0 },
};

const MONTHS = [
  { month: "2026-10", label: "October 2026", generatedAt: "2026-10-31" },
  { month: "2026-11", label: "November 2026", generatedAt: "2026-11-30" },
  { month: "2026-12", label: "December 2026", generatedAt: "2026-12-30" },
];

export const SEED_PAYSLIPS: Payslip[] = SEED_EMPLOYEES.flatMap((emp) => {
  const s = SALARY_MAP[emp.id] ?? { basic: 60000, hra: 24000, allow: 12000, bonus: 0 };
  return MONTHS.map((m) => {
    const bonus = m.month === "2026-12" ? s.bonus : 0;
    const pf = Math.round(s.basic * 0.12);
    const pt = 200;
    const otherDed = Math.round(s.basic * 0.02);
    const gross = s.basic + s.hra + s.allow + bonus;
    const totalDed = pf + pt + otherDed;
    const net = gross - totalDed;
    return {
      id: `PAY-${m.month.replace("-", "")}-${emp.id}`,
      employeeId: emp.id,
      employeeName: emp.fullName,
      department: emp.department,
      designation: emp.designation,
      month: m.month,
      monthLabel: m.label,
      basicSalary: s.basic,
      hra: s.hra,
      allowances: s.allow,
      bonuses: bonus,
      pf,
      professionalTax: pt,
      otherDeductions: otherDed,
      grossSalary: gross,
      totalDeductions: totalDed,
      netSalary: net,
      status: "Paid",
      generatedAt: m.generatedAt,
    };
  });
});
