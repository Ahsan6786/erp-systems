"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Download,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import {
  addEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
  updateEmployee,
} from "@/lib/storage/employees";
import { exportCsv, formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Employee } from "@/types/peoplehub";

const empSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(6, "Phone is required"),
  dateOfBirth: z.string().min(1, "DOB required"),
  gender: z.enum(["Male", "Female", "Other"]),
  address: z.string().min(3, "Address required"),
  joiningDate: z.string().min(1, "Joining date required"),
  department: z.string().min(1, "Department required"),
  designation: z.string().min(1, "Designation required"),
  employmentType: z.enum(["Full-Time", "Part-Time", "Contract", "Intern"]),
  reportingManager: z.string().min(2, "Manager required"),
  workLocation: z.enum(["Office", "Remote", "Hybrid"]),
  emergencyContactName: z.string().min(2, "Emergency contact required"),
  emergencyContactPhone: z.string().min(6, "Emergency phone required"),
  emergencyContactRelation: z.string().min(2, "Relation required"),
  education: z.string().min(2, "Education required"),
  skillsText: z.string(),
  bankName: z.string().min(2, "Bank name required"),
  bankAccountNumber: z.string().min(4, "Account number required"),
  ifscCode: z.string().min(4, "IFSC required"),
});

type EmpFormValues = z.infer<typeof empSchema>;

export default function EmployeesPage() {
  const { mounted, employees, departments, designations } = usePeopleHub();
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"name" | "id" | "joiningDate">("id");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Employee | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmpFormValues>({
    resolver: zodResolver(empSchema),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees
      .filter((e) => {
        if (deptFilter !== "All" && e.department !== deptFilter) return false;
        if (statusFilter !== "All" && e.employmentStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.fullName.localeCompare(b.fullName);
        if (sortBy === "joiningDate") return b.joiningDate.localeCompare(a.joiningDate);
        return a.id.localeCompare(b.id);
      });
  }, [employees, search, deptFilter, statusFilter, sortBy]);

  const openAdd = () => {
    setEditing(null);
    reset({
      fullName: "",
      email: "",
      phone: "+91 ",
      dateOfBirth: "1995-01-15",
      gender: "Male",
      address: "Pune, Maharashtra",
      joiningDate: new Date().toISOString().slice(0, 10),
      department: departments[0]?.name ?? "Engineering",
      designation: designations[0]?.title ?? "Software Engineer",
      employmentType: "Full-Time",
      reportingManager: "Ahsan Imam Khan",
      workLocation: "Hybrid",
      emergencyContactName: "",
      emergencyContactPhone: "+91 ",
      emergencyContactRelation: "Spouse",
      education: "B.Tech Computer Science",
      skillsText: "TypeScript, React",
      bankName: "HDFC Bank",
      bankAccountNumber: "XXXX-XXXX-0000",
      ifscCode: "HDFC0000104",
    });
    setModalOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    reset({
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone,
      dateOfBirth: emp.dateOfBirth,
      gender: emp.gender,
      address: emp.address,
      joiningDate: emp.joiningDate,
      department: emp.department,
      designation: emp.designation,
      employmentType: emp.employmentType,
      reportingManager: emp.reportingManager,
      workLocation: emp.workLocation,
      emergencyContactName: emp.emergencyContactName,
      emergencyContactPhone: emp.emergencyContactPhone,
      emergencyContactRelation: emp.emergencyContactRelation,
      education: emp.education,
      skillsText: emp.skills.join(", "),
      bankName: emp.bankName,
      bankAccountNumber: emp.bankAccountNumber,
      ifscCode: emp.ifscCode,
    });
    setModalOpen(true);
  };

  const onSubmit = (val: EmpFormValues) => {
    const deptObj = departments.find((d) => d.name === val.department);
    const desObj = designations.find((d) => d.title === val.designation);
    const initials = val.fullName
      .split(" ")
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    const skills = val.skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateEmployee(editing.id, {
        ...val,
        profilePhoto: initials,
        departmentId: deptObj?.id ?? editing.departmentId,
        designationId: desObj?.id ?? editing.designationId,
        skills,
      });
      showPeopleHubToast(`Updated ${val.fullName}`);
    } else {
      addEmployee({
        ...val,
        profilePhoto: initials,
        departmentId: deptObj?.id ?? "DEPT-01",
        designationId: desObj?.id ?? "DES-04",
        employmentStatus: "Active",
        skills,
      });
      showPeopleHubToast(`Added ${val.fullName} to PeopleHub`);
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    exportCsv(
      "peoplehub-employees.csv",
      ["Employee ID", "Full Name", "Email", "Department", "Designation", "Type", "Location", "Status", "Joining Date"],
      filtered.map((e) => [
        e.id,
        e.fullName,
        e.email,
        e.department,
        e.designation,
        e.employmentType,
        e.workLocation,
        e.employmentStatus,
        e.joiningDate,
      ])
    );
    showPeopleHubToast("Exported employees CSV");
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading employees...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Employee Management</h1>
          <p className="text-xs text-slate-500">
            {filtered.length} of {employees.length} employees shown
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Employee
          </button>
        </div>
      </div>

      {/* Filters & View Switch */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, email..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "name" | "id" | "joiningDate")}
            className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="id">Sort: Employee ID</option>
            <option value="name">Sort: Name (A-Z)</option>
            <option value="joiningDate">Sort: Latest Joined</option>
          </select>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`p-1.5 rounded text-xs cursor-pointer ${
              viewMode === "table" ? "bg-white text-[#0F172A] shadow-xs" : "text-slate-500"
            }`}
            title="Table view"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            className={`p-1.5 rounded text-xs cursor-pointer ${
              viewMode === "cards" ? "bg-white text-[#0F172A] shadow-xs" : "text-slate-500"
            }`}
            title="Card view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table or Card View */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-xs text-slate-500">
          No employees match your current filters.
        </div>
      ) : viewMode === "table" ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
                <th className="py-3 px-4 font-semibold">Employee</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Designation</th>
                <th className="py-3 px-4 font-semibold">Type / Location</th>
                <th className="py-3 px-4 font-semibold">Joined</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <Link href={`/peoplehub/employees/${emp.id}`} className="flex items-center gap-2.5">
                      <span className="h-8 w-8 rounded-lg bg-[#0F172A] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {emp.profilePhoto}
                      </span>
                      <div>
                        <div className="font-semibold text-[#0F172A] hover:text-[#2563EB]">
                          {emp.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {emp.id} · {emp.email}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{emp.department}</td>
                  <td className="py-3 px-4 text-slate-700">{emp.designation}</td>
                  <td className="py-3 px-4 text-slate-500">
                    {emp.employmentType} · {emp.workLocation}
                  </td>
                  <td className="py-3 px-4 text-slate-600 tabular-nums">
                    {formatDateReadable(emp.joiningDate)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        emp.employmentStatus === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {emp.employmentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <Link
                      href={`/peoplehub/employees/${emp.id}`}
                      className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 text-[11px] font-medium text-[#2563EB]"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(emp)}
                      className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 text-[11px] font-medium cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleEmployeeStatus(emp.id);
                        showPeopleHubToast(
                          `${emp.fullName} marked ${
                            emp.employmentStatus === "Active" ? "Inactive" : "Active"
                          }`
                        );
                      }}
                      className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 text-[11px] cursor-pointer"
                      title={emp.employmentStatus === "Active" ? "Deactivate" : "Activate"}
                    >
                      {emp.employmentStatus === "Active" ? (
                        <UserX className="w-3.5 h-3.5 inline text-amber-600" />
                      ) : (
                        <UserCheck className="w-3.5 h-3.5 inline text-emerald-600" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(emp)}
                      className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-red-50 text-[11px] cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline text-red-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((emp) => (
            <div key={emp.id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-lg bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center">
                    {emp.profilePhoto}
                  </span>
                  <div>
                    <Link
                      href={`/peoplehub/employees/${emp.id}`}
                      className="text-sm font-semibold text-[#0F172A] hover:text-[#2563EB]"
                    >
                      {emp.fullName}
                    </Link>
                    <div className="text-[11px] text-slate-500">{emp.designation}</div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    emp.employmentStatus === "Active"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {emp.employmentStatus}
                </span>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div>ID: {emp.id} · {emp.department}</div>
                <div className="truncate">{emp.email}</div>
                <div>Manager: {emp.reportingManager}</div>
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
                <Link
                  href={`/peoplehub/employees/${emp.id}`}
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  View Profile →
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(emp)}
                  className="text-xs text-slate-600 hover:text-[#0F172A] cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Employee Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {editing ? `Edit ${editing.fullName}` : "Add New Employee"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                <input {...register("fullName")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
                {errors.fullName && <p className="text-red-600 mt-0.5">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Work Email</label>
                <input {...register("email")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
                {errors.email && <p className="text-red-600 mt-0.5">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Phone</label>
                <input {...register("phone")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Date of Birth</label>
                <input type="date" {...register("dateOfBirth")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Gender</label>
                <select {...register("gender")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Joining Date</label>
                <input type="date" {...register("joiningDate")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Department</label>
                <select {...register("department")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Designation</label>
                <select {...register("designation")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
                  {designations.map((d) => (
                    <option key={d.id} value={d.title}>{d.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Employment Type</label>
                <select {...register("employmentType")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Intern">Intern</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Work Location</label>
                <select {...register("workLocation")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
                  <option value="Office">Office</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Reporting Manager</label>
                <input {...register("reportingManager")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Address</label>
                <input {...register("address")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Emergency Contact Name</label>
                <input {...register("emergencyContactName")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
                {errors.emergencyContactName && <p className="text-red-600 mt-0.5">{errors.emergencyContactName.message}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Emergency Contact Phone</label>
                <input {...register("emergencyContactPhone")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Relation</label>
                <input {...register("emergencyContactRelation")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Education</label>
                <input {...register("education")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Skills (comma separated)</label>
                <input {...register("skillsText")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Bank Name</label>
                <input {...register("bankName")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Bank Account</label>
                <input {...register("bankAccountNumber")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">IFSC Code</label>
                <input {...register("ifscCode")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-[#E2E8F0] text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#2563EB] text-white text-xs font-medium cursor-pointer"
                >
                  {editing ? "Save Changes" : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-sm p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#0F172A]">Delete Employee?</h3>
            <p className="text-xs text-slate-600">
              Are you sure you want to remove <strong>{confirmDelete.fullName}</strong> ({confirmDelete.id})?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="h-8 px-3 rounded-lg border border-[#E2E8F0] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteEmployee(confirmDelete.id);
                  showPeopleHubToast(`Deleted ${confirmDelete.fullName}`);
                  setConfirmDelete(null);
                }}
                className="h-8 px-3 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
