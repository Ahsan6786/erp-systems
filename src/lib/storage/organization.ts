import {
  SEED_DEPARTMENTS,
  SEED_DESIGNATIONS,
  SEED_HOLIDAYS,
  SEED_SETTINGS,
} from "@/data/seed/peoplehub/departments";
import type {
  Department,
  Designation,
  Holiday,
  PeopleHubSettings,
} from "@/types/peoplehub";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getDepartments(): Department[] {
  ensureSeedInitialized();
  return safeReadStorage<Department[]>(STORAGE_KEYS.DEPARTMENTS, SEED_DEPARTMENTS);
}

export function addDepartment(input: Omit<Department, "id" | "createdAt">): Department {
  const created: Department = {
    ...input,
    id: generateUniqueId("DEPT"),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  safeWriteStorage(STORAGE_KEYS.DEPARTMENTS, [...getDepartments(), created]);
  return created;
}

export function updateDepartment(id: string, patch: Partial<Department>): void {
  safeWriteStorage(
    STORAGE_KEYS.DEPARTMENTS,
    getDepartments().map((d) => (d.id === id ? { ...d, ...patch } : d))
  );
}

export function deleteDepartment(id: string): void {
  safeWriteStorage(
    STORAGE_KEYS.DEPARTMENTS,
    getDepartments().filter((d) => d.id !== id)
  );
}

export function getDesignations(): Designation[] {
  ensureSeedInitialized();
  return safeReadStorage<Designation[]>(STORAGE_KEYS.DESIGNATIONS, SEED_DESIGNATIONS);
}

export function addDesignation(input: Omit<Designation, "id">): Designation {
  const created: Designation = { ...input, id: generateUniqueId("DES") };
  safeWriteStorage(STORAGE_KEYS.DESIGNATIONS, [...getDesignations(), created]);
  return created;
}

export function updateDesignation(id: string, patch: Partial<Designation>): void {
  safeWriteStorage(
    STORAGE_KEYS.DESIGNATIONS,
    getDesignations().map((d) => (d.id === id ? { ...d, ...patch } : d))
  );
}

export function deleteDesignation(id: string): void {
  safeWriteStorage(
    STORAGE_KEYS.DESIGNATIONS,
    getDesignations().filter((d) => d.id !== id)
  );
}

export function getHolidays(): Holiday[] {
  ensureSeedInitialized();
  return safeReadStorage<Holiday[]>(STORAGE_KEYS.HOLIDAYS, SEED_HOLIDAYS);
}

export function addHoliday(input: Omit<Holiday, "id">): Holiday {
  const created: Holiday = { ...input, id: generateUniqueId("HOL") };
  const next = [...getHolidays(), created].sort((a, b) => a.date.localeCompare(b.date));
  safeWriteStorage(STORAGE_KEYS.HOLIDAYS, next);
  return created;
}

export function updateHoliday(id: string, patch: Partial<Holiday>): void {
  const next = getHolidays()
    .map((h) => (h.id === id ? { ...h, ...patch } : h))
    .sort((a, b) => a.date.localeCompare(b.date));
  safeWriteStorage(STORAGE_KEYS.HOLIDAYS, next);
}

export function deleteHoliday(id: string): void {
  safeWriteStorage(
    STORAGE_KEYS.HOLIDAYS,
    getHolidays().filter((h) => h.id !== id)
  );
}

export function getSettings(): PeopleHubSettings {
  ensureSeedInitialized();
  return safeReadStorage<PeopleHubSettings>(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
}

export function updateSettings(patch: Partial<PeopleHubSettings>): PeopleHubSettings {
  const next = { ...getSettings(), ...patch };
  safeWriteStorage(STORAGE_KEYS.SETTINGS, next);
  return next;
}
