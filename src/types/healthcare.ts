export type HospitalRole =
  | "Super Administrator"
  | "Doctor"
  | "Receptionist"
  | "Patient"
  | "Hospital Administrator"
  | "Medical Director"
  | "Nurse"
  | "Lab Technician"
  | "Pharmacist"
  | "Accountant"
  | "HR Manager"
  | "Ward Manager";

export interface Patient {
  id: string;
  fullName: string;
  dob: string;
  gender: "Male" | "Female" | "Other";
  bloodGroup: "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-";
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  emergencyContact: string;
  guardianName: string;
  guardianRelation: string;
  insuranceProvider: string;
  insurancePolicyNo: string;
  registrationDate: string;
  primaryDepartment: string;
  status: "Active" | "Admitted" | "Discharged" | "Inactive";
  allergies: string[];
  medicalHistory: string[];
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headDoctorName: string;
  floor: string;
  totalBeds: number;
  activeDoctors: number;
  monthlyVisits: number;
  status: "Active" | "Inactive";
}

export interface Doctor {
  id: string;
  fullName: string;
  specialisation: string;
  department: string;
  qualification: string;
  experienceYears: number;
  phone: string;
  email: string;
  consultationFee: number;
  availability: "Available" | "In Consultation" | "On Round" | "Off Duty";
  employmentStatus: "Full-Time" | "Visiting" | "On Leave";
}

export interface Nurse {
  id: string;
  fullName: string;
  department: string;
  ward: string;
  shift: "Morning (07:00-15:00)" | "Evening (15:00-23:00)" | "Night (23:00-07:00)";
  phone: string;
  attendanceStatus: "Present" | "On Leave" | "Off Shift";
  assignedPatientsCount: number;
  handoverNote: string;
}

export type WardCategory =
  | "General Ward"
  | "Private Ward"
  | "Semi-Private Ward"
  | "ICU"
  | "NICU"
  | "PICU"
  | "Emergency"
  | "Maternity";

export type BedStatus = "Available" | "Occupied" | "Reserved" | "Maintenance";

export interface Bed {
  id: string;
  bedNumber: string;
  ward: WardCategory;
  department: string;
  dailyCharge: number;
  status: BedStatus;
  assignedPatientId: string | null;
  assignedPatientName: string | null;
  admissionId: string | null;
  admissionDate: string | null;
}

export type AppointmentStatus =
  | "Scheduled"
  | "Confirmed"
  | "Checked In"
  | "In Consultation"
  | "Completed"
  | "Cancelled"
  | "No Show";

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  consultationType: "OPD" | "Follow-up" | "Teleconsultation";
  reason: string;
  notes: string;
  status: AppointmentStatus;
  tokenNumber: number | null;
}

export interface OpdVisit {
  id: string;
  appointmentId: string | null;
  tokenNumber: number;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  visitDate: string;
  status: "Waiting" | "In Consultation" | "Completed";
  diagnosis: string;
  clinicalNotes: string;
  consultationFee: number;
  billed: boolean;
}

export type AdmissionStatus =
  | "Admission Requested"
  | "Admitted"
  | "Under Treatment"
  | "Discharge Requested"
  | "Discharged";

export interface Admission {
  id: string;
  patientId: string;
  patientName: string;
  admissionDate: string;
  department: string;
  doctorId: string;
  doctorName: string;
  nurseId: string | null;
  nurseName: string | null;
  ward: WardCategory;
  bedId: string | null;
  bedNumber: string | null;
  admissionType: "Planned" | "Emergency" | "Transfer";
  diagnosis: string;
  insuranceProvider: string;
  status: AdmissionStatus;
  doctorDischargeApproved: boolean;
  billingCleared: boolean;
  dischargeDate: string | null;
  dischargeSummary: string;
}

export interface EmergencyCase {
  id: string;
  patientId: string;
  patientName: string;
  arrivalTime: string;
  triage: "Critical" | "Urgent" | "Moderate" | "Minor";
  chiefComplaint: string;
  doctorId: string;
  doctorName: string;
  bedId: string | null;
  bedNumber: string | null;
  vitals: string;
  treatmentNotes: string;
  status: "Active" | "Admitted to IPD" | "Discharged";
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  patientName: string;
  authorName: string;
  authorRole: "Doctor" | "Nurse";
  date: string;
  noteType: "Consultation" | "Progress Note" | "Nursing Note" | "Discharge Note";
  content: string;
}

export interface PrescriptionItem {
  medicineId: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  days: number;
  quantity: number;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  items: PrescriptionItem[];
  status: "Pending" | "Dispensed" | "Cancelled";
}

export type SurgeryStatus =
  | "Requested"
  | "Approved"
  | "Scheduled"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export interface SurgeryRecord {
  id: string;
  patientId: string;
  patientName: string;
  otRoom: string;
  procedureName: string;
  surgeonId: string;
  surgeonName: string;
  anaesthetistName: string;
  scheduledDate: string;
  scheduledTime: string;
  preOpChecked: boolean;
  postOpNotes: string;
  status: SurgeryStatus;
}

export type LabCategory =
  | "Hematology"
  | "Biochemistry"
  | "Microbiology"
  | "Pathology"
  | "Immunology"
  | "Clinical Chemistry";

export type LabStatus =
  | "Requested"
  | "Sample Collected"
  | "Processing"
  | "Awaiting Verification"
  | "Completed"
  | "Cancelled";

export interface LabRecord {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  testName: string;
  category: LabCategory;
  requestDate: string;
  sampleCollectedAt: string | null;
  resultValue: string;
  unit: string;
  referenceRange: string;
  isAbnormal: boolean;
  verifiedBy: string | null;
  fee: number;
  billed: boolean;
  status: LabStatus;
}

export interface RadiologyRecord {
  id: string;
  patientId: string;
  patientName: string;
  modality: "X-Ray" | "MRI" | "CT Scan" | "Ultrasound";
  bodyPart: string;
  requestedBy: string;
  radiologistName: string;
  scheduledDate: string;
  findings: string;
  fee: number;
  status: "Requested" | "Scheduled" | "Completed" | "Verified";
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  brand: string;
  category: string;
  batchNumber: string;
  manufacturer: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  expiryDate: string;
  location: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: "Pharmaceuticals" | "Surgical" | "Lab Reagents" | "Medical Devices" | "General";
  contactPerson: string;
  phone: string;
  city: string;
  gstin: string;
  rating: number;
  status: "Active" | "Inactive";
}

export interface HospitalInvoiceLine {
  description: string;
  category:
    | "Consultation"
    | "Laboratory"
    | "Radiology"
    | "Pharmacy"
    | "Procedure"
    | "Room"
    | "Surgery";
  amount: number;
}

export interface HospitalPayment {
  id: string;
  date: string;
  amount: number;
  mode: "Cash" | "UPI" | "Card" | "Bank Transfer" | "Insurance";
  reference: string;
}

export interface HospitalInvoice {
  id: string;
  patientId: string;
  patientName: string;
  billType: "OPD" | "IPD" | "Pharmacy" | "Diagnostic";
  issueDate: string;
  lines: HospitalInvoiceLine[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount: number;
  status: "Pending" | "Partially Paid" | "Paid" | "Refunded";
  payments: HospitalPayment[];
}

export interface HospitalExpense {
  id: string;
  date: string;
  category: "Pharmacy Purchase" | "Lab Reagents" | "Equipment Maintenance" | "Utilities" | "Staff & Payroll" | "Other";
  description: string;
  amount: number;
  vendorName: string;
  status: "Pending" | "Approved" | "Rejected";
}

export type ClaimStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Rejected"
  | "Settled";

export interface InsuranceClaim {
  id: string;
  patientId: string;
  patientName: string;
  provider: string;
  policyNumber: string;
  preAuthCode: string;
  admissionId: string | null;
  claimedAmount: number;
  approvedAmount: number;
  submittedDate: string;
  status: ClaimStatus;
}

export interface Ambulance {
  id: string;
  vehicleReg: string;
  type: "ALS (ICU)" | "BLS" | "Patient Transport";
  driverName: string;
  driverPhone: string;
  status: "Available" | "Dispatched" | "Maintenance";
  lastServiceDate: string;
}

export interface AmbulanceDispatch {
  id: string;
  ambulanceId: string;
  vehicleReg: string;
  patientName: string;
  pickupLocation: string;
  dispatchTime: string;
  status: "En Route" | "Arrived at Hospital" | "Completed";
}

export interface HospitalInventoryItem {
  id: string;
  sku: string;
  name: string;
  category:
    | "Medical Supplies"
    | "Surgical Equipment"
    | "Consumables"
    | "Laboratory Supplies"
    | "General Supplies"
    | "Medical Devices";
  stock: number;
  minStock: number;
  unitCost: number;
  location: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  serialNumber: string;
  department: string;
  purchaseDate: string;
  warrantyExpiry: string;
  nextMaintenance: string;
  status: "Operational" | "Maintenance Due" | "Under Repair";
}

export interface HospitalEmployee {
  id: string;
  fullName: string;
  department: string;
  designation: string;
  phone: string;
  joiningDate: string;
  salary: number;
  shift: "Day" | "Evening" | "Night";
  attendanceStatus: "Present" | "On Leave" | "Absent";
  status: "Active" | "Inactive";
}

export interface HospitalNotification {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "danger";
  module: string;
  read: boolean;
  href: string;
}

export interface HospitalAuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: HospitalRole;
  action: string;
  module: string;
  referenceId: string;
  description: string;
}

export interface HospitalSettings {
  hospitalName: string;
  location: string;
  gstin: string;
  phone: string;
  email: string;
  language: "en" | "ar" | "fr" | "es" | "hi";
  activeRole: HospitalRole;
  activeUserName: string;
}
