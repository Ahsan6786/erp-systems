import { SEED_DOCUMENTS } from "@/data/seed/peoplehub/operations";
import type { DocumentCategory, DocumentStatus, EmployeeDocument } from "@/types/peoplehub";
import {
  deleteDocumentBlob,
  ensureSeedInitialized,
  generateUniqueId,
  safeReadStorage,
  safeWriteStorage,
  saveDocumentBlob,
  STORAGE_KEYS,
} from "./storage";

export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function getDocuments(): EmployeeDocument[] {
  ensureSeedInitialized();
  return safeReadStorage<EmployeeDocument[]>(STORAGE_KEYS.DOCUMENTS, SEED_DOCUMENTS);
}

export async function addDocument(input: {
  employeeId: string;
  employeeName: string;
  title: string;
  category: DocumentCategory;
  file?: File;
  status?: DocumentStatus;
}): Promise<{ ok: boolean; error?: string; data?: EmployeeDocument }> {
  if (input.file && input.file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return { ok: false, error: "File size exceeds 5 MB browser storage limit." };
  }

  let blobId: string | undefined;
  if (input.file) {
    blobId = generateUniqueId("BLOB");
    await saveDocumentBlob(blobId, input.file);
  }

  const created: EmployeeDocument = {
    id: generateUniqueId("DOC"),
    employeeId: input.employeeId,
    employeeName: input.employeeName,
    title: input.title.trim(),
    category: input.category,
    fileName: input.file ? input.file.name : `${input.title.replace(/\s+/g, "_")}.pdf`,
    fileSize: input.file ? input.file.size : 142000,
    mimeType: input.file ? input.file.type || "application/octet-stream" : "application/pdf",
    status: input.status ?? "Pending Review",
    uploadedAt: new Date().toISOString().slice(0, 10),
    blobId,
  };

  const list = getDocuments();
  safeWriteStorage(STORAGE_KEYS.DOCUMENTS, [created, ...list]);
  return { ok: true, data: created };
}

export function updateDocumentStatus(id: string, status: DocumentStatus): void {
  const list = getDocuments();
  safeWriteStorage(
    STORAGE_KEYS.DOCUMENTS,
    list.map((d) => (d.id === id ? { ...d, status } : d))
  );
}

export async function deleteDocument(id: string): Promise<boolean> {
  const list = getDocuments();
  const target = list.find((d) => d.id === id);
  if (!target) return false;
  if (target.blobId) {
    await deleteDocumentBlob(target.blobId);
  }
  return safeWriteStorage(
    STORAGE_KEYS.DOCUMENTS,
    list.filter((d) => d.id !== id)
  );
}
