"use client";

import { useEffect, useState } from "react";
import { getAnnouncements } from "@/lib/storage/announcements";
import { getAttendance } from "@/lib/storage/attendance";
import { getDocuments } from "@/lib/storage/documents";
import { getEmployees } from "@/lib/storage/employees";
import { getLeaveConfigs, getLeaves } from "@/lib/storage/leaves";
import { getNotifications } from "@/lib/storage/notifications";
import {
  getDepartments,
  getDesignations,
  getHolidays,
  getSettings,
} from "@/lib/storage/organization";
import { getPayslips } from "@/lib/storage/payroll";
import { getHrRequests } from "@/lib/storage/requests";
import {
  ensureSeedInitialized,
  getSession,
  setSession,
  subscribePeopleHub,
} from "@/lib/storage/storage";
import type {
  Announcement,
  AttendanceRecord,
  Department,
  Designation,
  Employee,
  EmployeeDocument,
  Holiday,
  HrRequest,
  LeaveApplication,
  LeaveTypeConfig,
  Payslip,
  PeopleHubNotification,
  PeopleHubRole,
  PeopleHubSession,
  PeopleHubSettings,
} from "@/types/peoplehub";

export const DEMO_ACCOUNTS: Record<
  PeopleHubRole,
  { email: string; employeeId: string; name: string; userId: string }
> = {
  "Super Admin": {
    userId: "USR-ADMIN",
    email: "admin@peoplehub.demo",
    employeeId: "EMP-1001",
    name: "Ahsan Imam Khan",
  },
  "HR Manager": {
    userId: "USR-HR",
    email: "hr@peoplehub.demo",
    employeeId: "EMP-1002",
    name: "Ananya Deshmukh",
  },
  Employee: {
    userId: "USR-EMP",
    email: "employee@peoplehub.demo",
    employeeId: "EMP-1003",
    name: "Zaid Qureshi",
  },
};

export interface PeopleHubSnapshot {
  mounted: boolean;
  session: PeopleHubSession | null;
  employees: Employee[];
  departments: Department[];
  designations: Designation[];
  attendance: AttendanceRecord[];
  leaves: LeaveApplication[];
  leaveConfigs: LeaveTypeConfig[];
  payslips: Payslip[];
  documents: EmployeeDocument[];
  requests: HrRequest[];
  announcements: Announcement[];
  holidays: Holiday[];
  notifications: PeopleHubNotification[];
  settings: PeopleHubSettings | null;
}

export function usePeopleHub(): PeopleHubSnapshot & {
  loginAsRole: (role: PeopleHubRole) => void;
  logout: () => void;
} {
  const [state, setState] = useState<PeopleHubSnapshot>({
    mounted: false,
    session: null,
    employees: [],
    departments: [],
    designations: [],
    attendance: [],
    leaves: [],
    leaveConfigs: [],
    payslips: [],
    documents: [],
    requests: [],
    announcements: [],
    holidays: [],
    notifications: [],
    settings: null,
  });

  useEffect(() => {
    ensureSeedInitialized();
    const load = () => {
      let currentSession = getSession();
      if (!currentSession) {
        // Default demo session on direct visit so every route works immediately
        const def = DEMO_ACCOUNTS["Super Admin"];
        currentSession = {
          ...def,
          role: "Super Admin",
          loginAt: new Date().toISOString(),
        };
        setSession(currentSession);
      }
      setState({
        mounted: true,
        session: currentSession,
        employees: getEmployees(),
        departments: getDepartments(),
        designations: getDesignations(),
        attendance: getAttendance(),
        leaves: getLeaves(),
        leaveConfigs: getLeaveConfigs(),
        payslips: getPayslips(),
        documents: getDocuments(),
        requests: getHrRequests(),
        announcements: getAnnouncements(),
        holidays: getHolidays(),
        notifications: getNotifications(),
        settings: getSettings(),
      });
    };

    load();
    return subscribePeopleHub(load);
  }, []);

  const loginAsRole = (role: PeopleHubRole) => {
    const acc = DEMO_ACCOUNTS[role];
    setSession({
      ...acc,
      role,
      loginAt: new Date().toISOString(),
    });
  };

  const logout = () => {
    setSession(null);
  };

  return { ...state, loginAsRole, logout };
}
