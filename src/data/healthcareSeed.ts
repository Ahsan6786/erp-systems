import type {
  Admission,
  AdmissionStatus,
  Ambulance,
  AmbulanceDispatch,
  Appointment,
  AppointmentStatus,
  Bed,
  ClinicalNote,
  Department,
  Doctor,
  EmergencyCase,
  EquipmentItem,
  HospitalAuditLog,
  HospitalEmployee,
  HospitalExpense,
  HospitalInventoryItem,
  HospitalInvoice,
  HospitalNotification,
  HospitalSettings,
  InsuranceClaim,
  LabCategory,
  LabRecord,
  LabStatus,
  Medicine,
  Nurse,
  OpdVisit,
  Patient,
  Prescription,
  RadiologyRecord,
  Supplier,
  SurgeryRecord,
  WardCategory,
} from "@/types/healthcare";

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(2026123099);

function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, "0");
}

function addDays(baseIso: string, days: number): string {
  const d = new Date(baseIso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Rohan", "Siddharth", "Kiran", "Prashant", "Nikhil",
  "Ahsan", "Tariq", "Imran", "Bilal", "Zainab", "Fatima", "Ananya", "Priya",
  "Sneha", "Kavita", "Meera", "Pooja", "Neha", "Swati", "Gurpreet", "Harpreet",
  "David", "Maria", "Joseph", "Shruti", "Varun", "Tushar",
];

const LAST_NAMES = [
  "Deshmukh", "Kulkarni", "Joshi", "Patil", "Sharma", "Nair", "Iyer", "Reddy",
  "Khan", "Siddiqui", "Qureshi", "Ansari", "Shaikh", "Patel", "Mehta", "Agarwal",
  "Singh", "Kaur", "Fernandes", "Thomas", "Gokhale", "Bhat", "Chavan", "Shinde",
];

const PUNE_AREAS = [
  "Kothrud", "Baner", "Shivajinagar", "Viman Nagar", "Koregaon Park",
  "Hadapsar", "Aundh", "Wakad", "Hinjewadi", "Camp", "Deccan Gymkhana", "Swargate",
];

const BLOOD_GROUPS: Patient["bloodGroup"][] = [
  "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-",
];

const INSURANCE_PROVIDERS = [
  "Star Health Insurance",
  "HDFC ERGO Health",
  "ICICI Lombard",
  "Niva Bupa Health",
  "Bajaj Allianz Health",
  "Self-Pay / Uninsured",
];

export interface HealthcareSeedDataset {
  departments: Department[];
  doctors: Doctor[];
  nurses: Nurse[];
  beds: Bed[];
  patients: Patient[];
  appointments: Appointment[];
  opdVisits: OpdVisit[];
  admissions: Admission[];
  emergencyCases: EmergencyCase[];
  clinicalNotes: ClinicalNote[];
  prescriptions: Prescription[];
  surgeries: SurgeryRecord[];
  labRecords: LabRecord[];
  radiologyRecords: RadiologyRecord[];
  medicines: Medicine[];
  suppliers: Supplier[];
  invoices: HospitalInvoice[];
  expenses: HospitalExpense[];
  claims: InsuranceClaim[];
  ambulances: Ambulance[];
  dispatches: AmbulanceDispatch[];
  inventory: HospitalInventoryItem[];
  equipment: EquipmentItem[];
  employees: HospitalEmployee[];
  notifications: HospitalNotification[];
  auditLogs: HospitalAuditLog[];
  settings: HospitalSettings;
}

export function generateHealthcareSeed(): HealthcareSeedDataset {
  const today = "2026-12-30";

  // 1. 12 Departments
  const deptDefs = [
    { name: "Cardiology", code: "CARD", floor: "3rd Floor", spec: "MD, DM Cardiology", beds: 18 },
    { name: "Neurology", code: "NEUR", floor: "4th Floor", spec: "MD, DM Neurology", beds: 14 },
    { name: "Orthopedics", code: "ORTH", floor: "2nd Floor", spec: "MS Orthopedics", beds: 16 },
    { name: "General Medicine", code: "GMED", floor: "1st Floor", spec: "MD General Medicine", beds: 22 },
    { name: "Pediatrics", code: "PEDI", floor: "2nd Floor", spec: "MD Pediatrics", beds: 14 },
    { name: "Gynecology & Obstetrics", code: "GYNO", floor: "3rd Floor", spec: "MS OB-GYN", beds: 16 },
    { name: "Oncology", code: "ONCO", floor: "5th Floor", spec: "MD, DM Medical Oncology", beds: 10 },
    { name: "Gastroenterology", code: "GAST", floor: "4th Floor", spec: "MD, DM Gastroenterology", beds: 10 },
    { name: "Pulmonology", code: "PULM", floor: "5th Floor", spec: "MD Pulmonary Medicine", beds: 8 },
    { name: "Dermatology", code: "DERM", floor: "1st Floor", spec: "MD Dermatology", beds: 4 },
    { name: "ENT", code: "ENT", floor: "1st Floor", spec: "MS ENT", beds: 6 },
    { name: "Emergency & Trauma", code: "EMER", floor: "Ground Floor", spec: "MD Emergency Medicine", beds: 12 },
  ];

  // 2. 35 Doctors
  const doctors: Doctor[] = Array.from({ length: 35 }, (_, i) => {
    const dept = deptDefs[i % deptDefs.length];
    return {
      id: `DOC-${pad(i + 1, 3)}`,
      fullName: `Dr. ${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i * 3) % LAST_NAMES.length]}`,
      specialisation: dept.name,
      department: dept.name,
      qualification: dept.spec,
      experienceYears: randInt(5, 24),
      phone: `+91 98${pad(randInt(10000000, 99999999), 8)}`,
      email: `dr.${i + 1}@cityhospital.in`,
      consultationFee: dept.name === "Cardiology" || dept.name === "Neurology" ? 1200 : 800,
      availability: i % 8 === 0 ? "Off Duty" : i % 5 === 0 ? "In Consultation" : i % 7 === 0 ? "On Round" : "Available",
      employmentStatus: i % 9 === 0 ? "Visiting" : "Full-Time",
    };
  });

  const departments: Department[] = deptDefs.map((d, i) => {
    const deptDoc = doctors.find((doc) => doc.department === d.name) ?? doctors[0];
    return {
      id: `DEPT-${pad(i + 1, 2)}`,
      name: d.name,
      code: d.code,
      headDoctorName: deptDoc.fullName,
      floor: d.floor,
      totalBeds: d.beds,
      activeDoctors: doctors.filter((doc) => doc.department === d.name).length,
      monthlyVisits: randInt(180, 740),
      status: "Active",
    };
  });

  // 3. 80 Nurses
  const wardCategories: WardCategory[] = [
    "General Ward",
    "Private Ward",
    "Semi-Private Ward",
    "ICU",
    "NICU",
    "PICU",
    "Emergency",
    "Maternity",
  ];
  const shifts: Nurse["shift"][] = [
    "Morning (07:00-15:00)",
    "Evening (15:00-23:00)",
    "Night (23:00-07:00)",
  ];
  const nurses: Nurse[] = Array.from({ length: 80 }, (_, i) => ({
    id: `NRS-${pad(i + 1, 3)}`,
    fullName: `Nurse ${FIRST_NAMES[(i + 10) % FIRST_NAMES.length]} ${LAST_NAMES[(i * 2) % LAST_NAMES.length]}`,
    department: departments[i % departments.length].name,
    ward: wardCategories[i % wardCategories.length],
    shift: shifts[i % shifts.length],
    phone: `+91 97${pad(randInt(10000000, 99999999), 8)}`,
    attendanceStatus: i % 14 === 0 ? "On Leave" : i % 9 === 0 ? "Off Shift" : "Present",
    assignedPatientsCount: randInt(2, 6),
    handoverNote: "Vitals charted, IV medication schedule verified for shift.",
  }));

  // 4. 500 Patients
  const patients: Patient[] = Array.from({ length: 500 }, (_, i) => {
    const area = PUNE_AREAS[i % PUNE_AREAS.length];
    const dept = departments[i % departments.length].name;
    const regDate = addDays(today, -randInt(0, 180));
    const ins = INSURANCE_PROVIDERS[i % INSURANCE_PROVIDERS.length];
    return {
      id: `PAT-2026-${pad(i + 1, 4)}`,
      fullName: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i * 5) % LAST_NAMES.length]}`,
      dob: `${1955 + (i % 58)}-${pad((i % 12) + 1, 2)}-${pad((i % 27) + 1, 2)}`,
      gender: i % 19 === 0 ? "Other" : i % 2 === 0 ? "Male" : "Female",
      bloodGroup: BLOOD_GROUPS[i % BLOOD_GROUPS.length],
      phone: `+91 99${pad(randInt(10000000, 99999999), 8)}`,
      email: `patient.${i + 1}@example.in`,
      address: `Flat ${101 + (i % 40)}, ${area}, Pune`,
      city: "Pune",
      state: "Maharashtra",
      emergencyContact: `+91 98${pad(randInt(10000000, 99999999), 8)}`,
      guardianName: `${FIRST_NAMES[(i + 5) % FIRST_NAMES.length]} ${LAST_NAMES[(i * 5) % LAST_NAMES.length]}`,
      guardianRelation: i % 2 === 0 ? "Spouse" : "Parent",
      insuranceProvider: ins,
      insurancePolicyNo: ins === "Self-Pay / Uninsured" ? "N/A" : `POL-${20260000 + i}`,
      registrationDate: regDate,
      primaryDepartment: dept,
      status: "Active",
      allergies: i % 4 === 0 ? ["Penicillin"] : i % 7 === 0 ? ["Sulfa Drugs", "Dust"] : ["None Known"],
      medicalHistory: i % 3 === 0 ? ["Hypertension", "Type 2 Diabetes"] : ["No chronic history"],
    };
  });

  // 5. 150 Beds
  const bedWardRates: Record<WardCategory, number> = {
    "General Ward": 1800,
    "Semi-Private Ward": 3200,
    "Private Ward": 5500,
    ICU: 9500,
    NICU: 8800,
    PICU: 8500,
    Emergency: 4500,
    Maternity: 4800,
  };
  const beds: Bed[] = Array.from({ length: 150 }, (_, i) => {
    const ward = wardCategories[i % wardCategories.length];
    const dept = departments[i % departments.length].name;
    return {
      id: `BED-${pad(i + 1, 3)}`,
      bedNumber: `${ward.slice(0, 3).toUpperCase()}-${pad(i + 1, 3)}`,
      ward,
      department: dept,
      dailyCharge: bedWardRates[ward],
      status: i % 23 === 0 ? "Maintenance" : i % 19 === 0 ? "Reserved" : "Available",
      assignedPatientId: null,
      assignedPatientName: null,
      admissionId: null,
      admissionDate: null,
    };
  });

  // 6. 200 Admissions (first ~95 active occupying available beds cleanly)
  const diagnoses = [
    "Acute Coronary Syndrome",
    "Community-Acquired Pneumonia",
    "Lumbar Disc Prolapse",
    "Dengue Fever with Thrombocytopenia",
    "Laparoscopic Cholecystectomy",
    "Post-Stroke Rehabilitation",
    "Normal / Caesarean Delivery",
    "Acute Appendicitis",
  ];

  const admissions: Admission[] = Array.from({ length: 200 }, (_, i) => {
    const pat = patients[i];
    const doc = doctors[i % doctors.length];
    const nurse = nurses[i % nurses.length];
    const admDate = addDays(today, -randInt(0, 45));
    const isActive = i < 92;
    const status: AdmissionStatus = isActive
      ? i < 12
        ? "Discharge Requested"
        : i < 20
          ? "Admission Requested"
          : i < 40
            ? "Admitted"
            : "Under Treatment"
      : "Discharged";

    let assignedBed: Bed | undefined;
    if (status === "Admitted" || status === "Under Treatment" || status === "Discharge Requested") {
      assignedBed = beds.find((b) => b.status === "Available");
      if (assignedBed) {
        assignedBed.status = "Occupied";
        assignedBed.assignedPatientId = pat.id;
        assignedBed.assignedPatientName = pat.fullName;
        assignedBed.admissionId = `ADM-2026-${pad(i + 1, 4)}`;
        assignedBed.admissionDate = admDate;
        pat.status = "Admitted";
      }
    } else if (status === "Discharged") {
      pat.status = "Discharged";
    }

    return {
      id: `ADM-2026-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      admissionDate: admDate,
      department: doc.department,
      doctorId: doc.id,
      doctorName: doc.fullName,
      nurseId: nurse.id,
      nurseName: nurse.fullName,
      ward: assignedBed ? assignedBed.ward : wardCategories[i % wardCategories.length],
      bedId: assignedBed ? assignedBed.id : null,
      bedNumber: assignedBed ? assignedBed.bedNumber : null,
      admissionType: i % 5 === 0 ? "Emergency" : "Planned",
      diagnosis: diagnoses[i % diagnoses.length],
      insuranceProvider: pat.insuranceProvider,
      status,
      doctorDischargeApproved: status === "Discharged" || i % 3 === 0,
      billingCleared: status === "Discharged",
      dischargeDate: status === "Discharged" ? addDays(admDate, randInt(2, 7)) : null,
      dischargeSummary:
        status === "Discharged"
          ? "Patient stabilized and discharged in hemodynamically stable condition with oral medications."
          : "",
    };
  });

  // 7. 1000 Appointments
  const apptStatuses: AppointmentStatus[] = [
    "Completed", "Completed", "Completed", "Scheduled", "Confirmed", "Checked In", "In Consultation", "Cancelled",
  ];
  const timeSlots = ["09:30", "10:00", "10:30", "11:00", "11:30", "12:15", "14:30", "15:15", "16:00", "17:00"];
  const appointments: Appointment[] = Array.from({ length: 1000 }, (_, i) => {
    const pat = patients[i % patients.length];
    const doc = doctors[i % doctors.length];
    const isToday = i >= 920;
    const date = isToday ? today : addDays(today, -randInt(1, 60));
    const status = isToday
      ? (["Scheduled", "Confirmed", "Checked In", "In Consultation", "Completed"][i % 5] as AppointmentStatus)
      : apptStatuses[i % apptStatuses.length];
    return {
      id: `APT-2026-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      doctorId: doc.id,
      doctorName: doc.fullName,
      department: doc.department,
      date,
      time: timeSlots[i % timeSlots.length],
      consultationType: i % 7 === 0 ? "Follow-up" : i % 15 === 0 ? "Teleconsultation" : "OPD",
      reason: "Routine specialist consultation & evaluation.",
      notes: "",
      status,
      tokenNumber: isToday ? (i - 920) + 1 : null,
    };
  });

  // Today's OPD Visits Queue (derived from today's appointments)
  const opdVisits: OpdVisit[] = appointments
    .filter((a) => a.date === today)
    .slice(0, 32)
    .map((a, idx) => {
      const doc = doctors.find((d) => d.id === a.doctorId) ?? doctors[0];
      return {
        id: `OPD-2026-${pad(idx + 1, 4)}`,
        appointmentId: a.id,
        tokenNumber: a.tokenNumber ?? idx + 1,
        patientId: a.patientId,
        patientName: a.patientName,
        doctorId: a.doctorId,
        doctorName: a.doctorName,
        department: a.department,
        visitDate: today,
        status:
          a.status === "Completed"
            ? "Completed"
            : a.status === "In Consultation"
              ? "In Consultation"
              : "Waiting",
        diagnosis: a.status === "Completed" ? "Upper Respiratory Tract Infection" : "",
        clinicalNotes: a.status === "Completed" ? "Advised 5-day oral course and hydration." : "",
        consultationFee: doc.consultationFee,
        billed: a.status === "Completed",
      };
    });

  // 8. Emergency Cases
  const emergencyCases: EmergencyCase[] = Array.from({ length: 14 }, (_, i) => {
    const pat = patients[400 + i];
    const doc = doctors.find((d) => d.department === "Emergency & Trauma") ?? doctors[0];
    const erBed = beds.find((b) => b.ward === "Emergency" && b.status === "Available");
    return {
      id: `ER-2026-${pad(i + 1, 3)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      arrivalTime: `${today}T${pad(8 + (i % 10), 2)}:20:00`,
      triage: i < 3 ? "Critical" : i < 7 ? "Urgent" : i < 11 ? "Moderate" : "Minor",
      chiefComplaint:
        i < 3
          ? "Acute Chest Pain & Dyspnea"
          : i < 7
            ? "Road Traffic Injury — Fracture"
            : "High-Grade Fever & Dehydration",
      doctorId: doc.id,
      doctorName: doc.fullName,
      bedId: erBed?.id ?? null,
      bedNumber: erBed?.bedNumber ?? "ER-TRIAGE",
      vitals: "BP 130/84 · HR 96 · SpO2 97% · Temp 99.1°F",
      treatmentNotes: "IV access secured, ECG & baseline blood panel ordered.",
      status: i < 8 ? "Active" : i < 11 ? "Admitted to IPD" : "Discharged",
    };
  });

  // 9. 200 Medicines & 100 Suppliers
  const medNames = [
    { name: "Paracetamol 650mg Tab", gen: "Acetaminophen", cat: "Analgesic" },
    { name: "Amoxicillin + Clavulanate 625mg", gen: "Amoxicillin", cat: "Antibiotic" },
    { name: "Atorvastatin 20mg Tab", gen: "Atorvastatin", cat: "Cardiology" },
    { name: "Pantoprazole 40mg IV/Tab", gen: "Pantoprazole", cat: "Gastroenterology" },
    { name: "Metformin 500mg SR", gen: "Metformin", cat: "Endocrinology" },
    { name: "Ceftriaxone 1g Inj", gen: "Ceftriaxone", cat: "Antibiotic" },
    { name: "Insulin Glargine 100IU/ml", gen: "Insulin Glargine", cat: "Endocrinology" },
    { name: "Azithromycin 500mg Tab", gen: "Azithromycin", cat: "Antibiotic" },
    { name: "Enoxaparin 40mg Pre-filled", gen: "Enoxaparin", cat: "Anticoagulant" },
    { name: "Salbutamol Nebulizer Respules", gen: "Salbutamol", cat: "Pulmonology" },
  ];
  const manufacturers = ["Cipla Ltd.", "Sun Pharma", "Dr. Reddy's", "Lupin Ltd.", "Torrent Pharma"];

  const medicines: Medicine[] = Array.from({ length: 200 }, (_, i) => {
    const m = medNames[i % medNames.length];
    const isLow = i % 15 === 0;
    const isExpiring = i % 22 === 0;
    const purchasePrice = randInt(18, 420);
    return {
      id: `MED-${pad(i + 1, 3)}`,
      name: `${m.name} (Pack ${1 + (i % 4)})`,
      genericName: m.gen,
      brand: `${manufacturers[i % manufacturers.length].split(" ")[0]}Care`,
      category: m.cat,
      batchNumber: `BCH-${202600 + i}`,
      manufacturer: manufacturers[i % manufacturers.length],
      purchasePrice,
      sellingPrice: Math.round(purchasePrice * 1.28),
      stock: isLow ? randInt(4, 18) : randInt(45, 480),
      minStock: 30,
      expiryDate: isExpiring ? addDays(today, randInt(10, 28)) : addDays(today, randInt(120, 720)),
      location: `Rack ${String.fromCharCode(65 + (i % 8))}-${(i % 12) + 1}`,
    };
  });

  const supCats: Supplier["category"][] = [
    "Pharmaceuticals", "Surgical", "Lab Reagents", "Medical Devices", "General",
  ];
  const suppliers: Supplier[] = Array.from({ length: 100 }, (_, i) => ({
    id: `SUP-${pad(i + 1, 3)}`,
    name: `${LAST_NAMES[i % LAST_NAMES.length]} MedTech & Pharma Distributors`,
    category: supCats[i % supCats.length],
    contactPerson: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i + 2) % LAST_NAMES.length]}`,
    phone: `+91 98${pad(randInt(10000000, 99999999), 8)}`,
    city: i % 2 === 0 ? "Pune" : "Mumbai",
    gstin: `27AABCS${pad(1000 + i, 4)}M1Z4`,
    rating: Number((4.0 + rand() * 0.9).toFixed(1)),
    status: i === 95 ? "Inactive" : "Active",
  }));

  // 10. Prescriptions & Clinical Notes
  const prescriptions: Prescription[] = Array.from({ length: 40 }, (_, i) => {
    const pat = patients[i];
    const doc = doctors[i % doctors.length];
    const med1 = medicines[i % medicines.length];
    const med2 = medicines[(i + 5) % medicines.length];
    return {
      id: `RX-2026-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      doctorId: doc.id,
      doctorName: doc.fullName,
      date: addDays(today, -randInt(0, 14)),
      diagnosis: diagnoses[i % diagnoses.length],
      items: [
        { medicineId: med1.id, medicineName: med1.name, dosage: "1 Tab", frequency: "BD (Twice daily)", days: 5, quantity: 10 },
        { medicineId: med2.id, medicineName: med2.name, dosage: "1 Tab", frequency: "OD (Once daily)", days: 5, quantity: 5 },
      ],
      status: i < 12 ? "Pending" : "Dispensed",
    };
  });

  const clinicalNotes: ClinicalNote[] = Array.from({ length: 30 }, (_, i) => {
    const pat = patients[i];
    const doc = doctors[i % doctors.length];
    return {
      id: `NOTE-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      authorName: doc.fullName,
      authorRole: i % 3 === 0 ? "Nurse" : "Doctor",
      date: `${today}T10:30:00`,
      noteType: i % 3 === 0 ? "Nursing Note" : "Progress Note",
      content: "Patient afebrile, vitals stable. Continue current treatment plan and repeat CBC tomorrow morning.",
    };
  });

  // 11. 1000 Laboratory Records
  const labCats: LabCategory[] = [
    "Hematology", "Biochemistry", "Microbiology", "Pathology", "Immunology", "Clinical Chemistry",
  ];
  const labTests = [
    { name: "Complete Blood Count (CBC)", cat: "Hematology" as LabCategory, unit: "g/dL", range: "12.0 - 16.0", normal: "13.8", abnormal: "9.4", fee: 550 },
    { name: "Fasting Blood Glucose", cat: "Biochemistry" as LabCategory, unit: "mg/dL", range: "70 - 100", normal: "92", abnormal: "168", fee: 350 },
    { name: "Lipid Profile", cat: "Clinical Chemistry" as LabCategory, unit: "mg/dL", range: "< 200", normal: "178", abnormal: "245", fee: 950 },
    { name: "Liver Function Test (LFT)", cat: "Biochemistry" as LabCategory, unit: "U/L", range: "7 - 56", normal: "32", abnormal: "94", fee: 1100 },
    { name: "Blood Culture & Sensitivity", cat: "Microbiology" as LabCategory, unit: "Growth", range: "No Growth", normal: "No Growth", abnormal: "E. coli Isolated", fee: 1400 },
    { name: "CRP Quantitative", cat: "Immunology" as LabCategory, unit: "mg/L", range: "< 5.0", normal: "2.4", abnormal: "28.6", fee: 800 },
    { name: "HbA1c", cat: "Pathology" as LabCategory, unit: "%", range: "4.0 - 5.6", normal: "5.2", abnormal: "7.8", fee: 750 },
  ];
  const labStatuses: LabStatus[] = [
    "Completed", "Completed", "Completed", "Completed", "Awaiting Verification", "Processing", "Sample Collected", "Requested",
  ];
  const labRecords: LabRecord[] = Array.from({ length: 1000 }, (_, i) => {
    const pat = patients[i % patients.length];
    const doc = doctors[i % doctors.length];
    const t = labTests[i % labTests.length];
    const st = labStatuses[i % labStatuses.length];
    const isAbnormal = i % 6 === 0;
    const reqDate = addDays(today, -randInt(0, 40));
    return {
      id: `LAB-2026-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      doctorId: doc.id,
      doctorName: doc.fullName,
      testName: t.name,
      category: labCats[i % labCats.length],
      requestDate: reqDate,
      sampleCollectedAt: st !== "Requested" ? `${reqDate}T11:15:00` : null,
      resultValue: st === "Completed" || st === "Awaiting Verification" ? (isAbnormal ? t.abnormal : t.normal) : "Pending",
      unit: t.unit,
      referenceRange: t.range,
      isAbnormal: (st === "Completed" || st === "Awaiting Verification") && isAbnormal,
      verifiedBy: st === "Completed" ? "Dr. Pathologist (MD)" : null,
      fee: t.fee,
      billed: st === "Completed",
      status: st,
    };
  });

  // 12. Radiology & OT Surgeries
  const modalities: RadiologyRecord["modality"][] = ["X-Ray", "MRI", "CT Scan", "Ultrasound"];
  const radiologyRecords: RadiologyRecord[] = Array.from({ length: 30 }, (_, i) => {
    const pat = patients[i % patients.length];
    const mod = modalities[i % modalities.length];
    return {
      id: `RAD-2026-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      modality: mod,
      bodyPart: mod === "X-Ray" ? "Chest PA View" : mod === "MRI" ? "Brain / Spine" : mod === "CT Scan" ? "Thorax / Abdomen" : "Abdomen & Pelvis",
      requestedBy: doctors[i % doctors.length].fullName,
      radiologistName: "Dr. Meera Kulkarni (MD Radiology)",
      scheduledDate: addDays(today, -randInt(0, 10)),
      findings: i < 18 ? "Normal study. No acute focal lesion or effusion noted." : "Awaiting radiologist report entry.",
      fee: mod === "MRI" ? 6500 : mod === "CT Scan" ? 4500 : mod === "Ultrasound" ? 1800 : 750,
      status: i < 18 ? "Verified" : i < 24 ? "Completed" : "Scheduled",
    };
  });

  const surgeries: SurgeryRecord[] = Array.from({ length: 20 }, (_, i) => {
    const pat = patients[i % patients.length];
    const doc = doctors[i % doctors.length];
    return {
      id: `OT-2026-${pad(i + 1, 3)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      otRoom: `OT-${(i % 4) + 1}`,
      procedureName: ["Coronary Angiography", "Total Knee Replacement", "Laparoscopic Cholecystectomy", "Appendectomy"][i % 4],
      surgeonId: doc.id,
      surgeonName: doc.fullName,
      anaesthetistName: "Dr. Prashant Joshi (MD Anaesthesia)",
      scheduledDate: addDays(today, randInt(-5, 5)),
      scheduledTime: ["08:30", "11:00", "14:00", "16:30"][i % 4],
      preOpChecked: i < 14,
      postOpNotes: i < 8 ? "Procedure uneventful. Shifted to PACU in stable condition." : "",
      status: i < 8 ? "Completed" : i < 12 ? "Scheduled" : i < 16 ? "Approved" : "Requested",
    };
  });

  // 13. 500 Hospital Invoices
  const billTypes: HospitalInvoice["billType"][] = ["OPD", "IPD", "Pharmacy", "Diagnostic"];
  const invoices: HospitalInvoice[] = Array.from({ length: 500 }, (_, i) => {
    const pat = patients[i % patients.length];
    const bType = billTypes[i % billTypes.length];
    const issueDate = i >= 475 ? today : addDays(today, -randInt(1, 60));
    const amt1 = bType === "IPD" ? randInt(18, 85) * 1000 : bType === "Diagnostic" ? randInt(12, 65) * 100 : randInt(6, 25) * 100;
    const gst = bType === "Pharmacy" ? Math.round(amt1 * 0.12) : 0;
    const total = amt1 + gst;
    const status: HospitalInvoice["status"] =
      i % 7 === 0 ? "Pending" : i % 9 === 0 ? "Partially Paid" : "Paid";
    const paid = status === "Paid" ? total : status === "Partially Paid" ? Math.round(total * 0.5) : 0;
    return {
      id: `HINV-2026-${pad(i + 1, 4)}`,
      patientId: pat.id,
      patientName: pat.fullName,
      billType: bType,
      issueDate,
      lines: [
        {
          description: `${bType} Hospital Services & Charges`,
          category: bType === "IPD" ? "Room" : bType === "Pharmacy" ? "Pharmacy" : bType === "Diagnostic" ? "Laboratory" : "Consultation",
          amount: amt1,
        },
      ],
      subtotal: amt1,
      gstAmount: gst,
      totalAmount: total,
      paidAmount: paid,
      status,
      payments:
        paid > 0
          ? [
              {
                id: `HPAY-${i + 1}`,
                date: issueDate,
                amount: paid,
                mode: i % 3 === 0 ? "UPI" : i % 2 === 0 ? "Card" : "Cash",
                reference: `TXN${20260000 + i}`,
              },
            ]
          : [],
    };
  });

  // 14. Expenses & Insurance Claims
  const expCats: HospitalExpense["category"][] = [
    "Pharmacy Purchase", "Lab Reagents", "Equipment Maintenance", "Utilities", "Staff & Payroll", "Other",
  ];
  const expenses: HospitalExpense[] = Array.from({ length: 40 }, (_, i) => ({
    id: `HEXP-2026-${pad(i + 1, 3)}`,
    date: addDays(today, -randInt(0, 45)),
    category: expCats[i % expCats.length],
    description: `${expCats[i % expCats.length]} — Monthly hospital operations`,
    amount: randInt(8, 95) * 1000,
    vendorName: suppliers[i % suppliers.length].name,
    status: i < 8 ? "Pending" : "Approved",
  }));

  const claimStatuses: InsuranceClaim["status"][] = [
    "Settled", "Approved", "Under Review", "Submitted", "Draft", "Rejected",
  ];
  const claims: InsuranceClaim[] = Array.from({ length: 30 }, (_, i) => {
    const adm = admissions[i];
    const claimed = randInt(35, 180) * 1000;
    const st = claimStatuses[i % claimStatuses.length];
    return {
      id: `CLM-2026-${pad(i + 1, 3)}`,
      patientId: adm.patientId,
      patientName: adm.patientName,
      provider: adm.insuranceProvider === "Self-Pay / Uninsured" ? "Star Health Insurance" : adm.insuranceProvider,
      policyNumber: `POL-${20260000 + i}`,
      preAuthCode: `PA-${90010 + i}`,
      admissionId: adm.id,
      claimedAmount: claimed,
      approvedAmount: st === "Approved" || st === "Settled" ? Math.round(claimed * 0.9) : 0,
      submittedDate: adm.admissionDate,
      status: st,
    };
  });

  // 15. Ambulances, Inventory, Equipment, 100 Employees
  const ambulances: Ambulance[] = Array.from({ length: 8 }, (_, i) => ({
    id: `AMB-${pad(i + 1, 2)}`,
    vehicleReg: `MH-12-EM-${1010 + i * 11}`,
    type: i < 3 ? "ALS (ICU)" : i < 6 ? "BLS" : "Patient Transport",
    driverName: `${FIRST_NAMES[i]} ${LAST_NAMES[i]}`,
    driverPhone: `+91 98${pad(randInt(10000000, 99999999), 8)}`,
    status: i < 2 ? "Dispatched" : i === 7 ? "Maintenance" : "Available",
    lastServiceDate: addDays(today, -randInt(10, 50)),
  }));

  const dispatches: AmbulanceDispatch[] = [
    {
      id: "DSP-001",
      ambulanceId: ambulances[0].id,
      vehicleReg: ambulances[0].vehicleReg,
      patientName: emergencyCases[0].patientName,
      pickupLocation: "Baner Road, Pune",
      dispatchTime: `${today}T09:40:00`,
      status: "En Route",
    },
    {
      id: "DSP-002",
      ambulanceId: ambulances[1].id,
      vehicleReg: ambulances[1].vehicleReg,
      patientName: emergencyCases[1].patientName,
      pickupLocation: "Kothrud Depot, Pune",
      dispatchTime: `${today}T08:15:00`,
      status: "Arrived at Hospital",
    },
  ];

  const invCats: HospitalInventoryItem["category"][] = [
    "Medical Supplies", "Surgical Equipment", "Consumables", "Laboratory Supplies", "General Supplies", "Medical Devices",
  ];
  const inventory: HospitalInventoryItem[] = Array.from({ length: 40 }, (_, i) => ({
    id: `HINV-ITEM-${pad(i + 1, 3)}`,
    sku: `HSKU-${1001 + i}`,
    name: ["Sterile Surgical Gloves (Box)", "IV Cannula 20G", "N95 Respirator Masks", "ECG Electrodes Pack", "EDTA Blood Collection Tubes", "Disposable Syringe 5ml"][i % 6] + ` #${i + 1}`,
    category: invCats[i % invCats.length],
    stock: i % 8 === 0 ? randInt(5, 18) : randInt(40, 400),
    minStock: 25,
    unitCost: randInt(120, 2400),
    location: `Central Store A-${(i % 6) + 1}`,
  }));

  const equipment: EquipmentItem[] = Array.from({ length: 24 }, (_, i) => ({
    id: `EQP-${pad(i + 1, 3)}`,
    name: ["1.5T MRI Scanner", "128-Slice CT Scanner", "ICU Ventilator Puritan Bennett", "Multipara Patient Monitor", "Defibrillator Biphasic", "Automated Hematology Analyzer"][i % 6],
    category: i % 2 === 0 ? "Critical Care" : "Diagnostics",
    serialNumber: `SN-SPX-${40000 + i * 17}`,
    department: departments[i % departments.length].name,
    purchaseDate: "2023-06-15",
    warrantyExpiry: "2028-06-15",
    nextMaintenance: i < 3 ? addDays(today, 5) : addDays(today, 60),
    status: i === 2 ? "Under Repair" : i < 4 ? "Maintenance Due" : "Operational",
  }));

  const employees: HospitalEmployee[] = Array.from({ length: 100 }, (_, i) => ({
    id: `HEMP-${pad(i + 1, 3)}`,
    fullName: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i * 4) % LAST_NAMES.length]}`,
    department: departments[i % departments.length].name,
    designation: i < 35 ? "Medical Officer / Consultant" : i < 75 ? "Staff Nurse / Technician" : "Hospital Administration",
    phone: `+91 98${pad(randInt(10000000, 99999999), 8)}`,
    joiningDate: addDays("2021-01-01", randInt(10, 1500)),
    salary: i < 35 ? randInt(75, 180) * 1000 : randInt(28, 65) * 1000,
    shift: (["Day", "Evening", "Night"] as const)[i % 3],
    attendanceStatus: i % 15 === 0 ? "On Leave" : i % 33 === 0 ? "Absent" : "Present",
    status: "Active",
  }));

  const notifications: HospitalNotification[] = [
    {
      id: "HNTF-001",
      timestamp: `${today}T10:15:00`,
      title: "Pending Lab Verification",
      message: "Multiple Hematology and Biochemistry results are awaiting pathologist verification.",
      severity: "warning",
      module: "Laboratory",
      read: false,
      href: "/healthcare/laboratory",
    },
    {
      id: "HNTF-002",
      timestamp: `${today}T09:50:00`,
      title: "Low Medicine Stock Alert",
      message: "14 pharmacy SKUs have dropped below minimum safety stock.",
      severity: "danger",
      module: "Pharmacy",
      read: false,
      href: "/healthcare/pharmacy",
    },
    {
      id: "HNTF-003",
      timestamp: `${today}T09:10:00`,
      title: "Discharge Requests Pending",
      message: "12 IPD patients have pending discharge approvals or billing clearance.",
      severity: "info",
      module: "Discharge",
      read: false,
      href: "/healthcare/discharge",
    },
    {
      id: "HNTF-004",
      timestamp: `${today}T08:30:00`,
      title: "Equipment Maintenance Due",
      message: "3 biomedical devices require scheduled calibration within 7 days.",
      severity: "warning",
      module: "Administration",
      read: true,
      href: "/healthcare/hr",
    },
  ];

  const auditLogs: HospitalAuditLog[] = [
    {
      id: "HAUD-001",
      timestamp: `${today}T10:00:00`,
      user: "Dr. Siddharth Deshmukh",
      role: "Super Administrator",
      action: "System Initialized",
      module: "System",
      referenceId: "CITY-HOSP",
      description: "Loaded City Hospital demonstration dataset.",
    },
    {
      id: "HAUD-002",
      timestamp: `${today}T09:35:00`,
      user: "Reception Desk",
      role: "Receptionist",
      action: "Appointment Checked In",
      module: "OPD",
      referenceId: appointments[920].id,
      description: `Issued OPD token #${appointments[920].tokenNumber ?? 1}.`,
    },
  ];

  const settings: HospitalSettings = {
    hospitalName: "City Hospital",
    location: "Pune, Maharashtra",
    gstin: "27AABCS8821H1Z9",
    phone: "+91 20 6720 9000",
    email: "admin@cityhospital.in",
    language: "en",
    activeRole: "Super Administrator",
    activeUserName: "Dr. Siddharth Deshmukh",
  };

  return {
    departments,
    doctors,
    nurses,
    beds,
    patients,
    appointments,
    opdVisits,
    admissions,
    emergencyCases,
    clinicalNotes,
    prescriptions,
    surgeries,
    labRecords,
    radiologyRecords,
    medicines,
    suppliers,
    invoices,
    expenses,
    claims,
    ambulances,
    dispatches,
    inventory,
    equipment,
    employees,
    notifications,
    auditLogs,
    settings,
  };
}
