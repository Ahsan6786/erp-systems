import { SEED_EMPLOYEES } from "@/data/seed/peoplehub/employees";
import {
  SEED_DEPARTMENTS,
  SEED_DESIGNATIONS,
  SEED_HOLIDAYS,
  SEED_LEAVE_CONFIGS,
  SEED_SETTINGS,
} from "@/data/seed/peoplehub/departments";
import { SEED_ATTENDANCE } from "@/data/seed/peoplehub/attendance";
import { SEED_LEAVES } from "@/data/seed/peoplehub/leaves";
import { SEED_PAYSLIPS } from "@/data/seed/peoplehub/payroll";
import {
  SEED_ANNOUNCEMENTS,
  SEED_DOCUMENTS,
  SEED_HR_REQUESTS,
  SEED_NOTIFICATIONS,
} from "@/data/seed/peoplehub/operations";
import type { PeopleHubSession } from "@/types/peoplehub";

export const PEOPLEHUB_DATA_VERSION = "1.0.0";

export const STORAGE_KEYS = {
  VERSION: "peoplehub:v1:version",
  EMPLOYEES: "peoplehub:v1:employees",
  DEPARTMENTS: "peoplehub:v1:departments",
  DESIGNATIONS: "peoplehub:v1:designations",
  ATTENDANCE: "peoplehub:v1:attendance",
  LEAVES: "peoplehub:v1:leaves",
  LEAVE_CONFIGS: "peoplehub:v1:leave_configs",
  PAYSLIPS: "peoplehub:v1:payslips",
  DOCUMENTS: "peoplehub:v1:documents",
  REQUESTS: "peoplehub:v1:requests",
  ANNOUNCEMENTS: "peoplehub:v1:announcements",
  HOLIDAYS: "peoplehub:v1:holidays",
  NOTIFICATIONS: "peoplehub:v1:notifications",
  SETTINGS: "peoplehub:v1:settings",
} as const;

export const SESSION_KEY = "peoplehub:v1:session";

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribePeopleHub(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitPeopleHubChange(): void {
  listeners.forEach((fn) => fn());
}

export function generateUniqueId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const ts = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${ts}${rand}`;
}

export function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    emitPeopleHubChange();
    return true;
  } catch (err) {
    console.error("PeopleHub storage write failed:", err);
    return false;
  }
}

export function ensureSeedInitialized(): void {
  if (typeof window === "undefined") return;
  try {
    const ver = window.localStorage.getItem(STORAGE_KEYS.VERSION);
    if (ver === PEOPLEHUB_DATA_VERSION) return;
    seedAllData();
  } catch {
    // ignore storage errors in restricted environments
  }
}

export function seedAllData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.VERSION, PEOPLEHUB_DATA_VERSION);
    window.localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(SEED_EMPLOYEES));
    window.localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(SEED_DEPARTMENTS));
    window.localStorage.setItem(STORAGE_KEYS.DESIGNATIONS, JSON.stringify(SEED_DESIGNATIONS));
    window.localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(SEED_ATTENDANCE));
    window.localStorage.setItem(STORAGE_KEYS.LEAVES, JSON.stringify(SEED_LEAVES));
    window.localStorage.setItem(STORAGE_KEYS.LEAVE_CONFIGS, JSON.stringify(SEED_LEAVE_CONFIGS));
    window.localStorage.setItem(STORAGE_KEYS.PAYSLIPS, JSON.stringify(SEED_PAYSLIPS));
    window.localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(SEED_DOCUMENTS));
    window.localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(SEED_HR_REQUESTS));
    window.localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(SEED_ANNOUNCEMENTS));
    window.localStorage.setItem(STORAGE_KEYS.HOLIDAYS, JSON.stringify(SEED_HOLIDAYS));
    window.localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_NOTIFICATIONS));
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(SEED_SETTINGS));
    emitPeopleHubChange();
  } catch (err) {
    console.error("Failed to seed PeopleHub data:", err);
  }
}

export function resetDemoData(): void {
  seedAllData();
}

export function exportAllData(): string {
  ensureSeedInitialized();
  const payload: Record<string, unknown> = {
    version: PEOPLEHUB_DATA_VERSION,
    exportedAt: new Date().toISOString(),
  };
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    if (name !== "VERSION") {
      payload[name] = safeReadStorage(key, null);
    }
  });
  return JSON.stringify(payload, null, 2);
}

export function importAllData(jsonString: string): { ok: boolean; error?: string } {
  if (typeof window === "undefined") return { ok: false, error: "Browser unavailable" };
  try {
    const parsed = JSON.parse(jsonString) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.EMPLOYEES)) {
      return { ok: false, error: "Invalid PeopleHub backup JSON format." };
    }
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      if (name !== "VERSION" && parsed[name] !== undefined) {
        window.localStorage.setItem(key, JSON.stringify(parsed[name]));
      }
    });
    window.localStorage.setItem(STORAGE_KEYS.VERSION, PEOPLEHUB_DATA_VERSION);
    emitPeopleHubChange();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Parse error" };
  }
}

// SessionStorage helpers for temporary auth session
export function getSession(): PeopleHubSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PeopleHubSession;
  } catch {
    return null;
  }
}

export function setSession(session: PeopleHubSession | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      window.sessionStorage.removeItem(SESSION_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
    emitPeopleHubChange();
  } catch {
    // ignore
  }
}

// IndexedDB helper for binary document storage (avoids localStorage quota limits)
const IDB_NAME = "spanyx_peoplehub_files";
const IDB_STORE = "documents";

function openFilesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDocumentBlob(blobId: string, file: Blob): Promise<void> {
  try {
    const db = await openFilesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(file, blobId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback silently if IndexedDB is blocked in private mode
  }
}

export async function getDocumentBlob(blobId: string): Promise<Blob | null> {
  try {
    const db = await openFilesDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(blobId);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteDocumentBlob(blobId: string): Promise<void> {
  try {
    const db = await openFilesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(blobId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}
