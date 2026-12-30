"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  generateHealthcareSeed,
  type HealthcareSeedDataset,
} from "@/data/healthcareSeed";
import type {
  Admission,
  Appointment,
  AppointmentStatus,
  BedStatus,
  ClaimStatus,
  ClinicalNote,
  Doctor,
  EmergencyCase,
  EquipmentItem,
  HospitalAuditLog,
  HospitalEmployee,
  HospitalExpense,
  HospitalInvoice,
  HospitalPayment,
  HospitalRole,
  HospitalSettings,
  InsuranceClaim,
  LabRecord,
  LabStatus,
  Medicine,
  Nurse,
  Patient,
  Prescription,
  RadiologyRecord,
  SurgeryRecord,
  SurgeryStatus,
} from "@/types/healthcare";

export interface HealthToast {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning" | "danger";
}

interface HealthcareState extends HealthcareSeedDataset {
  toasts: HealthToast[];
  addToast: (toast: Omit<HealthToast, "id">) => void;
  dismissToast: (id: string) => void;

  // Patients
  registerPatient: (patient: Patient) => void;
  updatePatient: (id: string, patch: Partial<Patient>) => void;

  // Appointments & OPD Workflow
  bookAppointment: (appt: Appointment) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  checkInAppointment: (id: string) => void;
  completeOpdConsultation: (params: {
    visitId: string;
    diagnosis: string;
    clinicalNotes: string;
    medicineId?: string;
    labTestName?: string;
  }) => void;

  // IPD, Beds & Discharge Workflow
  createAdmission: (adm: Admission) => void;
  allocateBedToAdmission: (admissionId: string, bedId: string) => boolean;
  updateBedStatus: (bedId: string, status: BedStatus) => void;
  addClinicalNote: (note: ClinicalNote) => void;
  approveDischargeDoctor: (admissionId: string) => void;
  clearDischargeBilling: (admissionId: string) => void;
  completeDischarge: (admissionId: string, summary: string) => boolean;

  // Emergency
  addEmergencyCase: (ec: EmergencyCase) => void;
  updateEmergencyStatus: (id: string, status: EmergencyCase["status"]) => void;

  // Doctors & Nursing
  addDoctor: (doc: Doctor) => void;
  updateDoctor: (id: string, patch: Partial<Doctor>) => void;
  addNurse: (nurse: Nurse) => void;
  updateNurse: (id: string, patch: Partial<Nurse>) => void;

  // OT & Ambulance
  addSurgery: (surgery: SurgeryRecord) => void;
  updateSurgeryStatus: (id: string, status: SurgeryStatus, postOpNotes?: string) => void;
  dispatchAmbulance: (ambulanceId: string, patientName: string, pickupLocation: string) => void;
  completeAmbulanceDispatch: (dispatchId: string) => void;

  // Laboratory & Radiology
  requestLabTest: (lab: LabRecord) => void;
  updateLabRecord: (id: string, patch: Partial<LabRecord>) => void;
  verifyLabReport: (id: string) => void;
  addRadiologyRecord: (rad: RadiologyRecord) => void;
  updateRadiologyRecord: (id: string, patch: Partial<RadiologyRecord>) => void;

  // Pharmacy
  addMedicine: (med: Medicine) => void;
  dispensePrescription: (prescriptionId: string) => { ok: boolean; error?: string };

  // Billing, Expenses & Insurance
  addInvoice: (inv: HospitalInvoice) => void;
  recordInvoicePayment: (invoiceId: string, payment: HospitalPayment) => void;
  addExpense: (exp: HospitalExpense) => void;
  updateExpenseStatus: (id: string, status: HospitalExpense["status"]) => void;
  addClaim: (claim: InsuranceClaim) => void;
  updateClaimStatus: (id: string, status: ClaimStatus, approvedAmount?: number) => void;

  // Administration (HR, Inventory, Equipment)
  addEmployee: (emp: HospitalEmployee) => void;
  adjustHospitalInventory: (id: string, delta: number) => void;
  updateEquipmentStatus: (id: string, status: EquipmentItem["status"]) => void;

  // System
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  setActiveRole: (role: HospitalRole) => void;
  setLanguage: (language: HospitalSettings["language"]) => void;
  updateSettings: (patch: Partial<HospitalSettings>) => void;
  resetDemoData: () => void;
}

const safeHealthStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Skip gracefully if browser quota is reached
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

function makeAudit(
  state: HealthcareState,
  action: string,
  module: string,
  referenceId: string,
  description: string
): HospitalAuditLog {
  return {
    id: `HAUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString().slice(0, 19),
    user: state.settings.activeUserName,
    role: state.settings.activeRole,
    action,
    module,
    referenceId,
    description,
  };
}

const initialHealthSeed = generateHealthcareSeed();

export const useHealthcareStore = create<HealthcareState>()(
  persist(
    (set, get) => ({
      ...initialHealthSeed,
      toasts: [],

      addToast: (toast) => {
        const id = `HTST-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        if (typeof window !== "undefined") {
          setTimeout(() => {
            get().dismissToast(id);
          }, 3800);
        }
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      // Patients
      registerPatient: (patient) =>
        set((s) => ({
          patients: [patient, ...s.patients],
          notifications: [
            {
              id: `HNTF-${Date.now()}`,
              timestamp: new Date().toISOString().slice(0, 19),
              title: "New Patient Registered",
              message: `${patient.fullName} (${patient.id}) registered in ${patient.primaryDepartment}.`,
              severity: "info",
              module: "Patients",
              read: false,
              href: `/healthcare/patients/${patient.id}`,
            },
            ...s.notifications,
          ],
          auditLogs: [
            makeAudit(s, "Patient Created", "Patients", patient.id, `Registered ${patient.fullName}`),
            ...s.auditLogs,
          ],
        })),

      updatePatient: (id, patch) =>
        set((s) => ({
          patients: s.patients.map((p) => (p.id === id ? { ...p, ...patch } : p)),
          auditLogs: [
            makeAudit(s, "Patient Updated", "Patients", id, "Updated patient demographics/medical profile."),
            ...s.auditLogs,
          ],
        })),

      // Appointments & OPD
      bookAppointment: (appt) =>
        set((s) => ({
          appointments: [appt, ...s.appointments],
          auditLogs: [
            makeAudit(s, "Appointment Booked", "Appointments", appt.id, `${appt.patientName} with ${appt.doctorName}`),
            ...s.auditLogs,
          ],
        })),

      updateAppointmentStatus: (id, status) =>
        set((s) => ({
          appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
          auditLogs: [
            makeAudit(
              s,
              status === "Cancelled" ? "Appointment Cancelled" : "Appointment Updated",
              "Appointments",
              id,
              `Status changed to ${status}`
            ),
            ...s.auditLogs,
          ],
        })),

      checkInAppointment: (id) =>
        set((s) => {
          const appt = s.appointments.find((a) => a.id === id);
          if (!appt) return s;
          const doc = s.doctors.find((d) => d.id === appt.doctorId);
          const nextToken = s.opdVisits.length + 1;
          const visitId = `OPD-2026-${String(s.opdVisits.length + 1).padStart(4, "0")}`;
          return {
            appointments: s.appointments.map((a) =>
              a.id === id ? { ...a, status: "Checked In", tokenNumber: nextToken } : a
            ),
            opdVisits: [
              {
                id: visitId,
                appointmentId: appt.id,
                tokenNumber: nextToken,
                patientId: appt.patientId,
                patientName: appt.patientName,
                doctorId: appt.doctorId,
                doctorName: appt.doctorName,
                department: appt.department,
                visitDate: "2026-12-30",
                status: "Waiting",
                diagnosis: "",
                clinicalNotes: "",
                consultationFee: doc?.consultationFee ?? 800,
                billed: false,
              },
              ...s.opdVisits,
            ],
          };
        }),

      completeOpdConsultation: ({ visitId, diagnosis, clinicalNotes, medicineId, labTestName }) =>
        set((s) => {
          const visit = s.opdVisits.find((v) => v.id === visitId);
          if (!visit) return s;
          const today = "2026-12-30";

          const newNotes: ClinicalNote[] = [
            {
              id: `NOTE-${Date.now()}`,
              patientId: visit.patientId,
              patientName: visit.patientName,
              authorName: visit.doctorName,
              authorRole: "Doctor",
              date: new Date().toISOString().slice(0, 19),
              noteType: "Consultation",
              content: `Diagnosis: ${diagnosis}. ${clinicalNotes}`,
            },
            ...s.clinicalNotes,
          ];

          let newPrescriptions = s.prescriptions;
          if (medicineId) {
            const med = s.medicines.find((m) => m.id === medicineId);
            if (med) {
              const rx: Prescription = {
                id: `RX-2026-${String(s.prescriptions.length + 1).padStart(4, "0")}`,
                patientId: visit.patientId,
                patientName: visit.patientName,
                doctorId: visit.doctorId,
                doctorName: visit.doctorName,
                date: today,
                diagnosis,
                items: [
                  {
                    medicineId: med.id,
                    medicineName: med.name,
                    dosage: "1 Tab",
                    frequency: "BD",
                    days: 5,
                    quantity: 10,
                  },
                ],
                status: "Pending",
              };
              newPrescriptions = [rx, ...s.prescriptions];
            }
          }

          let newLabs = s.labRecords;
          if (labTestName) {
            const lab: LabRecord = {
              id: `LAB-2026-${String(s.labRecords.length + 1).padStart(4, "0")}`,
              patientId: visit.patientId,
              patientName: visit.patientName,
              doctorId: visit.doctorId,
              doctorName: visit.doctorName,
              testName: labTestName,
              category: "Hematology",
              requestDate: today,
              sampleCollectedAt: null,
              resultValue: "Pending",
              unit: "—",
              referenceRange: "Normal",
              isAbnormal: false,
              verifiedBy: null,
              fee: 650,
              billed: false,
              status: "Requested",
            };
            newLabs = [lab, ...s.labRecords];
          }

          const inv: HospitalInvoice = {
            id: `HINV-2026-${String(s.invoices.length + 1).padStart(4, "0")}`,
            patientId: visit.patientId,
            patientName: visit.patientName,
            billType: "OPD",
            issueDate: today,
            lines: [
              {
                description: `OPD Consultation — ${visit.doctorName} (${visit.department})`,
                category: "Consultation",
                amount: visit.consultationFee,
              },
            ],
            subtotal: visit.consultationFee,
            gstAmount: 0,
            totalAmount: visit.consultationFee,
            paidAmount: 0,
            status: "Pending",
            payments: [],
          };

          return {
            opdVisits: s.opdVisits.map((v) =>
              v.id === visitId
                ? { ...v, status: "Completed", diagnosis, clinicalNotes, billed: true }
                : v
            ),
            appointments: s.appointments.map((a) =>
              a.id === visit.appointmentId ? { ...a, status: "Completed" } : a
            ),
            clinicalNotes: newNotes,
            prescriptions: newPrescriptions,
            labRecords: newLabs,
            invoices: [inv, ...s.invoices],
            auditLogs: [
              makeAudit(s, "OPD Consultation Completed", "OPD", visitId, `Completed visit for ${visit.patientName}`),
              ...s.auditLogs,
            ],
          };
        }),

      // IPD & Beds
      createAdmission: (adm) =>
        set((s) => ({
          admissions: [adm, ...s.admissions],
          patients: s.patients.map((p) =>
            p.id === adm.patientId ? { ...p, status: "Admitted" } : p
          ),
          auditLogs: [
            makeAudit(s, "Patient Admitted", "IPD", adm.id, `${adm.patientName} admitted to ${adm.department}`),
            ...s.auditLogs,
          ],
        })),

      allocateBedToAdmission: (admissionId, bedId) => {
        const s = get();
        const bed = s.beds.find((b) => b.id === bedId);
        const adm = s.admissions.find((a) => a.id === admissionId);
        if (!bed || !adm || bed.status === "Occupied" || bed.status === "Maintenance") {
          return false;
        }
        set((state) => ({
          beds: state.beds.map((b) => {
            if (b.id === adm.bedId) {
              return {
                ...b,
                status: "Available",
                assignedPatientId: null,
                assignedPatientName: null,
                admissionId: null,
                admissionDate: null,
              };
            }
            if (b.id === bedId) {
              return {
                ...b,
                status: "Occupied",
                assignedPatientId: adm.patientId,
                assignedPatientName: adm.patientName,
                admissionId: adm.id,
                admissionDate: adm.admissionDate,
              };
            }
            return b;
          }),
          admissions: state.admissions.map((a) =>
            a.id === admissionId
              ? {
                  ...a,
                  bedId: bed.id,
                  bedNumber: bed.bedNumber,
                  ward: bed.ward,
                  status: a.status === "Admission Requested" ? "Admitted" : a.status,
                }
              : a
          ),
          auditLogs: [
            makeAudit(state, "Bed Allocated", "Beds", bed.bedNumber, `Allocated to ${adm.patientName}`),
            ...state.auditLogs,
          ],
        }));
        return true;
      },

      updateBedStatus: (bedId, status) =>
        set((s) => ({
          beds: s.beds.map((b) =>
            b.id === bedId
              ? {
                  ...b,
                  status,
                  ...(status === "Available" || status === "Maintenance"
                    ? { assignedPatientId: null, assignedPatientName: null, admissionId: null, admissionDate: null }
                    : {}),
                }
              : b
          ),
        })),

      addClinicalNote: (note) =>
        set((s) => ({
          clinicalNotes: [note, ...s.clinicalNotes],
        })),

      approveDischargeDoctor: (admissionId) =>
        set((s) => ({
          admissions: s.admissions.map((a) =>
            a.id === admissionId
              ? { ...a, doctorDischargeApproved: true, status: "Discharge Requested" }
              : a
          ),
        })),

      clearDischargeBilling: (admissionId) =>
        set((s) => ({
          admissions: s.admissions.map((a) =>
            a.id === admissionId ? { ...a, billingCleared: true } : a
          ),
        })),

      completeDischarge: (admissionId, summary) => {
        const s = get();
        const adm = s.admissions.find((a) => a.id === admissionId);
        if (!adm || !adm.doctorDischargeApproved || !adm.billingCleared) {
          return false;
        }
        const today = "2026-12-30";
        set((state) => ({
          admissions: state.admissions.map((a) =>
            a.id === admissionId
              ? { ...a, status: "Discharged", dischargeDate: today, dischargeSummary: summary }
              : a
          ),
          patients: state.patients.map((p) =>
            p.id === adm.patientId ? { ...p, status: "Discharged" } : p
          ),
          beds: state.beds.map((b) =>
            b.id === adm.bedId
              ? {
                  ...b,
                  status: "Available",
                  assignedPatientId: null,
                  assignedPatientName: null,
                  admissionId: null,
                  admissionDate: null,
                }
              : b
          ),
          auditLogs: [
            makeAudit(state, "Patient Discharged", "Discharge", adm.id, `Discharged ${adm.patientName}`),
            ...state.auditLogs,
          ],
        }));
        return true;
      },

      // Emergency
      addEmergencyCase: (ec) =>
        set((s) => ({
          emergencyCases: [ec, ...s.emergencyCases],
        })),

      updateEmergencyStatus: (id, status) =>
        set((s) => ({
          emergencyCases: s.emergencyCases.map((e) => (e.id === id ? { ...e, status } : e)),
        })),

      // Doctors & Nurses
      addDoctor: (doc) =>
        set((s) => ({
          doctors: [doc, ...s.doctors],
        })),

      updateDoctor: (id, patch) =>
        set((s) => ({
          doctors: s.doctors.map((d) => (d.id === id ? { ...d, ...patch } : d)),
        })),

      addNurse: (nurse) =>
        set((s) => ({
          nurses: [nurse, ...s.nurses],
        })),

      updateNurse: (id, patch) =>
        set((s) => ({
          nurses: s.nurses.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),

      // OT & Ambulance
      addSurgery: (surgery) =>
        set((s) => ({
          surgeries: [surgery, ...s.surgeries],
        })),

      updateSurgeryStatus: (id, status, postOpNotes) =>
        set((s) => ({
          surgeries: s.surgeries.map((sg) =>
            sg.id === id
              ? { ...sg, status, postOpNotes: postOpNotes ?? sg.postOpNotes }
              : sg
          ),
        })),

      dispatchAmbulance: (ambulanceId, patientName, pickupLocation) =>
        set((s) => {
          const amb = s.ambulances.find((a) => a.id === ambulanceId);
          if (!amb) return s;
          return {
            ambulances: s.ambulances.map((a) =>
              a.id === ambulanceId ? { ...a, status: "Dispatched" } : a
            ),
            dispatches: [
              {
                id: `DSP-${Date.now().toString().slice(-4)}`,
                ambulanceId,
                vehicleReg: amb.vehicleReg,
                patientName,
                pickupLocation,
                dispatchTime: new Date().toISOString().slice(0, 19),
                status: "En Route",
              },
              ...s.dispatches,
            ],
          };
        }),

      completeAmbulanceDispatch: (dispatchId) =>
        set((s) => {
          const dsp = s.dispatches.find((d) => d.id === dispatchId);
          if (!dsp) return s;
          return {
            dispatches: s.dispatches.map((d) =>
              d.id === dispatchId ? { ...d, status: "Completed" } : d
            ),
            ambulances: s.ambulances.map((a) =>
              a.id === dsp.ambulanceId ? { ...a, status: "Available" } : a
            ),
          };
        }),

      // Laboratory & Radiology
      requestLabTest: (lab) =>
        set((s) => ({
          labRecords: [lab, ...s.labRecords],
        })),

      updateLabRecord: (id, patch) =>
        set((s) => ({
          labRecords: s.labRecords.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        })),

      verifyLabReport: (id) =>
        set((s) => {
          const lab = s.labRecords.find((l) => l.id === id);
          if (!lab) return s;
          const today = "2026-12-30";
          const newInv: HospitalInvoice[] = !lab.billed
            ? [
                {
                  id: `HINV-2026-${String(s.invoices.length + 1).padStart(4, "0")}`,
                  patientId: lab.patientId,
                  patientName: lab.patientName,
                  billType: "Diagnostic",
                  issueDate: today,
                  lines: [{ description: `Lab Test: ${lab.testName}`, category: "Laboratory", amount: lab.fee }],
                  subtotal: lab.fee,
                  gstAmount: 0,
                  totalAmount: lab.fee,
                  paidAmount: 0,
                  status: "Pending",
                  payments: [],
                },
              ]
            : [];
          return {
            labRecords: s.labRecords.map((l) =>
              l.id === id
                ? {
                    ...l,
                    status: "Completed" as LabStatus,
                    verifiedBy: s.settings.activeUserName,
                    billed: true,
                  }
                : l
            ),
            invoices: [...newInv, ...s.invoices],
          };
        }),

      addRadiologyRecord: (rad) =>
        set((s) => ({
          radiologyRecords: [rad, ...s.radiologyRecords],
        })),

      updateRadiologyRecord: (id, patch) =>
        set((s) => ({
          radiologyRecords: s.radiologyRecords.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),

      // Pharmacy
      addMedicine: (med) =>
        set((s) => ({
          medicines: [med, ...s.medicines],
        })),

      dispensePrescription: (prescriptionId) => {
        const s = get();
        const rx = s.prescriptions.find((r) => r.id === prescriptionId);
        if (!rx) return { ok: false, error: "Prescription not found." };
        if (rx.status === "Dispensed") return { ok: false, error: "Already dispensed." };

        for (const item of rx.items) {
          const med = s.medicines.find((m) => m.id === item.medicineId);
          if (!med || med.stock < item.quantity) {
            return {
              ok: false,
              error: `Insufficient stock for ${item.medicineName} (Avail: ${med?.stock ?? 0}, Req: ${item.quantity}).`,
            };
          }
        }

        const today = "2026-12-30";
        const subtotal = rx.items.reduce((sum, item) => {
          const med = s.medicines.find((m) => m.id === item.medicineId);
          return sum + (med ? med.sellingPrice * item.quantity : 0);
        }, 0);
        const gstAmount = Math.round(subtotal * 0.12);
        const totalAmount = subtotal + gstAmount;

        const inv: HospitalInvoice = {
          id: `HINV-2026-${String(s.invoices.length + 1).padStart(4, "0")}`,
          patientId: rx.patientId,
          patientName: rx.patientName,
          billType: "Pharmacy",
          issueDate: today,
          lines: rx.items.map((item) => {
            const med = s.medicines.find((m) => m.id === item.medicineId);
            return {
              description: `${item.medicineName} x ${item.quantity}`,
              category: "Pharmacy",
              amount: (med?.sellingPrice ?? 0) * item.quantity,
            };
          }),
          subtotal,
          gstAmount,
          totalAmount,
          paidAmount: 0,
          status: "Pending",
          payments: [],
        };

        set((state) => ({
          medicines: state.medicines.map((m) => {
            const match = rx.items.find((i) => i.medicineId === m.id);
            return match ? { ...m, stock: m.stock - match.quantity } : m;
          }),
          prescriptions: state.prescriptions.map((r) =>
            r.id === prescriptionId ? { ...r, status: "Dispensed" } : r
          ),
          invoices: [inv, ...state.invoices],
          auditLogs: [
            makeAudit(state, "Medicine Dispensed", "Pharmacy", rx.id, `Dispensed ${rx.items.length} items & billed ₹${totalAmount}`),
            ...state.auditLogs,
          ],
        }));
        return { ok: true };
      },

      // Billing & Insurance
      addInvoice: (inv) =>
        set((s) => ({
          invoices: [inv, ...s.invoices],
          auditLogs: [
            makeAudit(s, "Invoice Generated", "Billing", inv.id, `₹${inv.totalAmount} for ${inv.patientName}`),
            ...s.auditLogs,
          ],
        })),

      recordInvoicePayment: (invoiceId, payment) =>
        set((s) => ({
          invoices: s.invoices.map((inv) => {
            if (inv.id !== invoiceId) return inv;
            const nextPaid = Math.min(inv.totalAmount, inv.paidAmount + payment.amount);
            const nextStatus: HospitalInvoice["status"] =
              nextPaid >= inv.totalAmount ? "Paid" : "Partially Paid";
            return {
              ...inv,
              paidAmount: nextPaid,
              status: nextStatus,
              payments: [...inv.payments, payment],
            };
          }),
          auditLogs: [
            makeAudit(s, "Payment Recorded", "Billing", invoiceId, `₹${payment.amount} via ${payment.mode}`),
            ...s.auditLogs,
          ],
        })),

      addExpense: (exp) =>
        set((s) => ({
          expenses: [exp, ...s.expenses],
        })),

      updateExpenseStatus: (id, status) =>
        set((s) => ({
          expenses: s.expenses.map((e) => (e.id === id ? { ...e, status } : e)),
        })),

      addClaim: (claim) =>
        set((s) => ({
          claims: [claim, ...s.claims],
        })),

      updateClaimStatus: (id, status, approvedAmount) =>
        set((s) => ({
          claims: s.claims.map((c) =>
            c.id === id
              ? { ...c, status, approvedAmount: approvedAmount ?? c.approvedAmount }
              : c
          ),
        })),

      // Administration
      addEmployee: (emp) =>
        set((s) => ({
          employees: [emp, ...s.employees],
        })),

      adjustHospitalInventory: (id, delta) =>
        set((s) => ({
          inventory: s.inventory.map((it) =>
            it.id === id ? { ...it, stock: Math.max(0, it.stock + delta) } : it
          ),
        })),

      updateEquipmentStatus: (id, status) =>
        set((s) => ({
          equipment: s.equipment.map((eq) => (eq.id === id ? { ...eq, status } : eq)),
        })),

      // System
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      setActiveRole: (role) =>
        set((s) => ({
          settings: { ...s.settings, activeRole: role },
        })),

      setLanguage: (language) =>
        set((s) => ({
          settings: { ...s.settings, language },
        })),

      updateSettings: (patch) =>
        set((s) => ({
          settings: { ...s.settings, ...patch },
        })),

      resetDemoData: () => {
        const fresh = generateHealthcareSeed();
        set({
          ...fresh,
          toasts: [
            {
              id: `HTST-${Date.now()}`,
              title: "Hospital Demo Data Reset",
              description: "Restored 500 patients, 150 beds, 1000 labs & appointments.",
              variant: "info",
            },
          ],
        });
      },
    }),
    {
      name: "spanyx-healthcare-store-v1",
      storage: createJSONStorage(() => safeHealthStorage),
      partialize: (state) => {
        const { toasts: _t, ...rest } = state;
        void _t;
        return rest;
      },
    }
  )
);
