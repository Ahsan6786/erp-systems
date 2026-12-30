import { SEED_HR_REQUESTS } from "@/data/seed/peoplehub/operations";
import type {
  HrRequest,
  HrRequestCategory,
  HrRequestPriority,
  HrRequestStatus,
  PeopleHubRole,
} from "@/types/peoplehub";
import { addNotification } from "./notifications";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getHrRequests(): HrRequest[] {
  ensureSeedInitialized();
  return safeReadStorage<HrRequest[]>(STORAGE_KEYS.REQUESTS, SEED_HR_REQUESTS);
}

export function createHrRequest(input: {
  employeeId: string;
  employeeName: string;
  department: string;
  category: HrRequestCategory;
  subject: string;
  description: string;
  priority: HrRequestPriority;
  supportingInfo?: string;
}): HrRequest {
  const now = new Date().toISOString();
  const created: HrRequest = {
    id: generateUniqueId("REQ"),
    ...input,
    status: "Open",
    createdAt: now,
    updatedAt: now,
    comments: [],
  };
  const list = getHrRequests();
  safeWriteStorage(STORAGE_KEYS.REQUESTS, [created, ...list]);
  return created;
}

export function updateHrRequestStatus(id: string, status: HrRequestStatus): HrRequest | null {
  const list = getHrRequests();
  let updated: HrRequest | null = null;
  const next = list.map((r) => {
    if (r.id !== id) return r;
    updated = { ...r, status, updatedAt: new Date().toISOString() };
    return updated;
  });
  if (updated) {
    safeWriteStorage(STORAGE_KEYS.REQUESTS, next);
    const req = updated as HrRequest;
    addNotification({
      type: "HR Request Updated",
      title: `HR Request ${req.id} → ${status}`,
      message: `Your request "${req.subject}" status changed to ${status}.`,
      targetRole: "Employee",
      targetEmployeeId: req.employeeId,
      href: "/peoplehub/requests",
    });
  }
  return updated;
}

export function addHrRequestComment(
  id: string,
  authorName: string,
  authorRole: PeopleHubRole,
  message: string
): HrRequest | null {
  const list = getHrRequests();
  let updated: HrRequest | null = null;
  const now = new Date().toISOString();
  const next = list.map((r) => {
    if (r.id !== id) return r;
    updated = {
      ...r,
      updatedAt: now,
      comments: [
        ...r.comments,
        {
          id: generateUniqueId("CMT"),
          authorName,
          authorRole,
          message: message.trim(),
          createdAt: now,
        },
      ],
    };
    return updated;
  });
  if (updated) {
    safeWriteStorage(STORAGE_KEYS.REQUESTS, next);
  }
  return updated;
}
