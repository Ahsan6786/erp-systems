import { SEED_ANNOUNCEMENTS } from "@/data/seed/peoplehub/operations";
import type { Announcement } from "@/types/peoplehub";
import { addNotification } from "./notifications";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getAnnouncements(): Announcement[] {
  ensureSeedInitialized();
  return safeReadStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
}

export function addAnnouncement(
  input: Omit<Announcement, "id" | "createdAt">
): Announcement {
  const created: Announcement = {
    ...input,
    id: generateUniqueId("ANN"),
    createdAt: new Date().toISOString(),
  };
  const list = getAnnouncements();
  safeWriteStorage(STORAGE_KEYS.ANNOUNCEMENTS, [created, ...list]);
  addNotification({
    type: "New Announcement",
    title: created.title,
    message: `New ${created.category} announcement for ${created.targetDepartment}.`,
    targetRole: "All",
    href: "/peoplehub/announcements",
  });
  return created;
}

export function updateAnnouncement(id: string, patch: Partial<Announcement>): void {
  const list = getAnnouncements();
  safeWriteStorage(
    STORAGE_KEYS.ANNOUNCEMENTS,
    list.map((a) => (a.id === id ? { ...a, ...patch } : a))
  );
}

export function deleteAnnouncement(id: string): void {
  const list = getAnnouncements();
  safeWriteStorage(
    STORAGE_KEYS.ANNOUNCEMENTS,
    list.filter((a) => a.id !== id)
  );
}
