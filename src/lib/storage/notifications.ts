import { SEED_NOTIFICATIONS } from "@/data/seed/peoplehub/operations";
import type { PeopleHubNotification } from "@/types/peoplehub";
import {
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from "./storage";

export function getNotifications(): PeopleHubNotification[] {
  ensureSeedInitialized();
  return safeReadStorage<PeopleHubNotification[]>(
    STORAGE_KEYS.NOTIFICATIONS,
    SEED_NOTIFICATIONS
  );
}

export function addNotification(
  input: Omit<PeopleHubNotification, "id" | "read" | "createdAt">
): PeopleHubNotification {
  const created: PeopleHubNotification = {
    ...input,
    id: generateUniqueId("NTF"),
    read: false,
    createdAt: new Date().toISOString(),
  };
  const list = getNotifications();
  safeWriteStorage(STORAGE_KEYS.NOTIFICATIONS, [created, ...list].slice(0, 80));
  return created;
}

export function markNotificationRead(id: string): void {
  const list = getNotifications();
  safeWriteStorage(
    STORAGE_KEYS.NOTIFICATIONS,
    list.map((n) => (n.id === id ? { ...n, read: true } : n))
  );
}

export function markAllNotificationsRead(): void {
  const list = getNotifications();
  safeWriteStorage(
    STORAGE_KEYS.NOTIFICATIONS,
    list.map((n) => ({ ...n, read: true }))
  );
}
