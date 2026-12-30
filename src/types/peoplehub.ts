export type PeopleHubRole = "Super Admin" | "HR Manager" | "Employee";

export type EmploymentType = "Full-Time" | "Part-Time" | "Contract" | "Intern";
export type WorkLocation = "Office" | "Remote" | "Hybrid";
export type EmploymentStatus = "Active" | "Inactive";

export type AttendanceStatus =
  | "Present"
  | "Absent"
  | "Late"
  | "Half Day"
  | "On Leave"
  | "Holiday"
  | "Weekly Off";

export type LeaveCategory =
  | "Casual Leave"
  | "Sick Leave"
  | "Earned Leave"
  | "Privilege Leave"
  | "Maternity Leave"
  | "Paternity Leave"
  | "Unpaid Leave"
  | "Compensatory Off";

export type LeaveStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";

export type DocumentCategory =
  | "Offer Letter"
  | "Appointment Letter"
  | "Employment Agreement"
  | "Identity Documents"
  | "Education Certificates"
  | "Payslips"
  | "Experience Letter"
  | "Relieving Letter"
  | "Other Documents";

export type DocumentStatus = "Verified" | "Pending Review" | "Expired";

export type HrRequestCategory =
  | "Payroll Query"
  | "Attendance Correction"
  | "Leave Clarification"
  | "IT Support"
  | "Document Request"
  | "Profile Update"
  | "Employment Certificate"
  | "General HR Query";

export type HrRequestPriority = "Low" | "Medium" | "High" | "Urgent";
export type HrRequestStatus =
  | "Open"
  | "In Progress"
  | "Waiting for Employee"
  | "Resolved"
  | "Closed";

export type NotificationType =
  | "Leave Approved"
  | "Leave Rejected"
  | "New Payslip"
  | "HR Request Updated"
  | "New Announcement"
  | "Upcoming Holiday"
  | "Attendance Reminder";

export interface PeopleHubSession {
  userId: string;
  email: string;
  role: PeopleHubRole;
  employeeId: string;
  name: string;
  loginAt: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headEmployeeId?: string;
  headName?: string;
  description: string;
  createdAt: string;
}

export interface Designation {
  id: string;
  title: string;
  departmentId: string;
  departmentName: string;
  level: string;
  description: string;
}

export interface Employee {
  id: string; // e.g. EMP-1001
  fullName: string;
  profilePhoto: string; // initials or data URL
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  email: string;
  phone: string;
  address: string;
  joiningDate: string;
  departmentId: string;
  department: string;
  designationId: string;
  designation: string;
  employmentType: EmploymentType;
  reportingManagerId?: string;
  reportingManager: string;
  workLocation: WorkLocation;
  employmentStatus: EmploymentStatus;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  education: string;
  skills: string[];
  bankName: string;
  bankAccountNumber: string;
  ifscCode: string;
  leaveBalances: Record<LeaveCategory, number>;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string; // YYYY-MM-DD
  checkIn?: string; // HH:mm
  checkOut?: string; // HH:mm
  workingHours: number;
  status: AttendanceStatus;
  notes?: string;
}

export interface LeaveApplication {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveCategory;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  comments?: string;
}

export interface LeaveTypeConfig {
  category: LeaveCategory;
  annualQuota: number;
  carryForward: boolean;
  paid: boolean;
}

export interface Payslip {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  month: string; // e.g. "2026-11"
  monthLabel: string; // e.g. "November 2026"
  basicSalary: number;
  hra: number;
  allowances: number;
  bonuses: number;
  pf: number;
  professionalTax: number;
  otherDeductions: number;
  grossSalary: number;
  totalDeductions: number;
  netSalary: number;
  status: "Paid" | "Processing";
  generatedAt: string;
  uploadedFileName?: string;
  blobId?: string;
}

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: number;
  mimeType: string;
  status: DocumentStatus;
  uploadedAt: string;
  blobId?: string;
}

export interface HrRequestComment {
  id: string;
  authorName: string;
  authorRole: PeopleHubRole;
  message: string;
  createdAt: string;
}

export interface HrRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  category: HrRequestCategory;
  subject: string;
  description: string;
  priority: HrRequestPriority;
  status: HrRequestStatus;
  supportingInfo?: string;
  createdAt: string;
  updatedAt: string;
  comments: HrRequestComment[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: "General" | "Policy" | "Event" | "Payroll" | "IT & Security";
  targetDepartment: string; // "All" or department name
  pinned: boolean;
  publishDate: string;
  authorName: string;
  createdAt: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  category: "National" | "Regional" | "Company" | "Optional";
  description: string;
}

export interface PeopleHubNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  targetRole: PeopleHubRole | "All";
  targetEmployeeId?: string;
  read: boolean;
  createdAt: string;
  href?: string;
}

export interface PeopleHubSettings {
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  workingDays: string[];
  workStartTime: string;
  workEndTime: string;
  lateGraceMinutes: number;
  enableEmailAlerts: boolean;
  enableInAppNotifications: boolean;
  theme: "light" | "dark";
}
