import { format, parseISO } from "date-fns";

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateReadable(dateStr?: string): string {
  if (!dateStr) return "—";
  try {
    const parsed = dateStr.includes("T") ? new Date(dateStr) : parseISO(dateStr);
    return format(parsed, "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

export function exportCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (val: string | number) => {
    const str = String(val ?? "");
    return str.includes(",") || str.includes('"') || str.includes("\n")
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export interface ToastItem {
  id: string;
  title: string;
  variant?: "success" | "error" | "info";
}

type ToastListener = (toast: ToastItem) => void;
const toastListeners = new Set<ToastListener>();

export function subscribeToasts(fn: ToastListener): () => void {
  toastListeners.add(fn);
  return () => toastListeners.delete(fn);
}

export function showPeopleHubToast(
  title: string,
  variant: "success" | "error" | "info" = "success"
): void {
  const item: ToastItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    variant,
  };
  toastListeners.forEach((fn) => fn(item));
}
