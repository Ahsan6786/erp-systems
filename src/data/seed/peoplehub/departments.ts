import type {
  Department,
  Designation,
  Holiday,
  LeaveTypeConfig,
  PeopleHubSettings,
} from "@/types/peoplehub";

export const SEED_DEPARTMENTS: Department[] = [
  {
    id: "DEPT-01",
    name: "Engineering",
    code: "ENG",
    headEmployeeId: "EMP-1004",
    headName: "Tariq Al-Mansoor",
    description: "Product engineering, platform architecture, QA, and DevOps.",
    createdAt: "2024-01-15",
  },
  {
    id: "DEPT-02",
    name: "Human Resources",
    code: "HR",
    headEmployeeId: "EMP-1002",
    headName: "Ananya Deshmukh",
    description: "Talent acquisition, employee relations, payroll, and compliance.",
    createdAt: "2024-01-15",
  },
  {
    id: "DEPT-03",
    name: "Product & Design",
    code: "PRD",
    headEmployeeId: "EMP-1006",
    headName: "Claire Moreau",
    description: "Product management, UX research, and enterprise design systems.",
    createdAt: "2024-02-01",
  },
  {
    id: "DEPT-04",
    name: "Finance & Legal",
    code: "FIN",
    headEmployeeId: "EMP-1008",
    headName: "Siddharth Kulkarni",
    description: "Corporate accounting, treasury, tax compliance, and contracts.",
    createdAt: "2024-02-10",
  },
  {
    id: "DEPT-05",
    name: "Operations & Support",
    code: "OPS",
    headEmployeeId: "EMP-1010",
    headName: "Fatima Zahra",
    description: "Customer success, IT infrastructure, and workplace operations.",
    createdAt: "2024-03-01",
  },
  {
    id: "DEPT-06",
    name: "Sales & Marketing",
    code: "SAL",
    headEmployeeId: "EMP-1012",
    headName: "David Fernandes",
    description: "Enterprise sales, partnerships, and B2B demand generation.",
    createdAt: "2024-03-15",
  },
];

export const SEED_DESIGNATIONS: Designation[] = [
  { id: "DES-01", title: "Chief Technology Officer", departmentId: "DEPT-01", departmentName: "Engineering", level: "Executive", description: "Executive technology leadership" },
  { id: "DES-02", title: "VP of Human Resources", departmentId: "DEPT-02", departmentName: "Human Resources", level: "Director", description: "People strategy & HR operations" },
  { id: "DES-03", title: "Senior Software Engineer", departmentId: "DEPT-01", departmentName: "Engineering", level: "L4", description: "Full-stack & distributed systems" },
  { id: "DES-04", title: "Software Engineer", departmentId: "DEPT-01", departmentName: "Engineering", level: "L3", description: "Application & API development" },
  { id: "DES-05", title: "Engineering Manager", departmentId: "DEPT-01", departmentName: "Engineering", level: "M1", description: "Leads platform & product squads" },
  { id: "DES-06", title: "HR Business Partner", departmentId: "DEPT-02", departmentName: "Human Resources", level: "L3", description: "Employee lifecycle & policy support" },
  { id: "DES-07", title: "Lead Product Designer", departmentId: "DEPT-03", departmentName: "Product & Design", level: "L4", description: "Enterprise UI/UX architecture" },
  { id: "DES-08", title: "Product Manager", departmentId: "DEPT-03", departmentName: "Product & Design", level: "L4", description: "Roadmap & stakeholder alignment" },
  { id: "DES-09", title: "Finance Controller", departmentId: "DEPT-04", departmentName: "Finance & Legal", level: "M1", description: "Financial reporting & audits" },
  { id: "DES-10", title: "Operations Lead", departmentId: "DEPT-05", departmentName: "Operations & Support", level: "M1", description: "Service delivery & IT ops" },
  { id: "DES-11", title: "Enterprise Account Executive", departmentId: "DEPT-06", departmentName: "Sales & Marketing", level: "L4", description: "Enterprise client acquisition" },
  { id: "DES-12", title: "QA Automation Engineer", departmentId: "DEPT-01", departmentName: "Engineering", level: "L3", description: "End-to-end test automation" },
];

export const SEED_LEAVE_CONFIGS: LeaveTypeConfig[] = [
  { category: "Casual Leave", annualQuota: 12, carryForward: false, paid: true },
  { category: "Sick Leave", annualQuota: 10, carryForward: false, paid: true },
  { category: "Earned Leave", annualQuota: 15, carryForward: true, paid: true },
  { category: "Privilege Leave", annualQuota: 10, carryForward: true, paid: true },
  { category: "Maternity Leave", annualQuota: 180, carryForward: false, paid: true },
  { category: "Paternity Leave", annualQuota: 15, carryForward: false, paid: true },
  { category: "Unpaid Leave", annualQuota: 30, carryForward: false, paid: false },
  { category: "Compensatory Off", annualQuota: 6, carryForward: false, paid: true },
];

export const SEED_HOLIDAYS: Holiday[] = [
  { id: "HOL-01", name: "New Year's Day", date: "2026-01-01", category: "National", description: "Public holiday for New Year celebrations" },
  { id: "HOL-02", name: "Republic Day", date: "2026-01-26", category: "National", description: "National holiday" },
  { id: "HOL-03", name: "Eid al-Fitr", date: "2026-03-20", category: "Regional", description: "Festival holiday" },
  { id: "HOL-04", name: "Good Friday", date: "2026-04-03", category: "Optional", description: "Observance holiday" },
  { id: "HOL-05", name: "Maharashtra Day / Labour Day", date: "2026-05-01", category: "Regional", description: "State & Labour Day holiday" },
  { id: "HOL-06", name: "Independence Day", date: "2026-08-15", category: "National", description: "National Independence Day" },
  { id: "HOL-07", name: "Gandhi Jayanti", date: "2026-10-02", category: "National", description: "National holiday" },
  { id: "HOL-08", name: "Diwali (Laxmi Puja)", date: "2026-11-08", category: "National", description: "Festival of Lights" },
  { id: "HOL-09", name: "Company Foundation Day", date: "2026-12-18", category: "Company", description: "Annual company celebration day" },
  { id: "HOL-10", name: "Christmas Day", date: "2026-12-25", category: "National", description: "Christmas public holiday" },
  { id: "HOL-11", name: "New Year's Day 2027", date: "2027-01-01", category: "National", description: "New Year 2027 public holiday" },
];

export const SEED_SETTINGS: PeopleHubSettings = {
  companyName: "Enterprise Technologies Pvt. Ltd.",
  companyEmail: "peopleops@peoplehub.demo",
  companyPhone: "+91 20 4852 9100",
  companyAddress: "Tower B, Baner Business Bay, Pune, Maharashtra 411045",
  workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  workStartTime: "09:30",
  workEndTime: "18:30",
  lateGraceMinutes: 15,
  enableEmailAlerts: true,
  enableInAppNotifications: true,
  theme: "light",
};
