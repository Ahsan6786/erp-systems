"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CheckCheck } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/storage/notifications";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";

export default function NotificationsPage() {
  const { mounted, session, notifications } = usePeopleHub();
  const role = session?.role ?? "Super Admin";

  const scoped = useMemo(
    () =>
      notifications.filter(
        (n) =>
          n.targetRole === "All" ||
          n.targetRole === role ||
          (n.targetEmployeeId && n.targetEmployeeId === session?.employeeId)
      ),
    [notifications, role, session?.employeeId]
  );

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading notifications...</div>;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">Notification Centre</h1>
          <p className="text-xs text-slate-500">Automated alerts for leaves, payslips, HR requests, and announcements</p>
        </div>
        <button
          type="button"
          onClick={() => {
            markAllNotificationsRead();
            showPeopleHubToast("All notifications marked as read");
          }}
          className="h-9 px-3.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Mark All Read
        </button>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
        {scoped.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No notifications available.</div>
        ) : (
          scoped.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start justify-between gap-4 ${!n.read ? "bg-blue-50/40" : ""}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-700">
                    {n.type}
                  </span>
                  <span className="text-[11px] text-slate-400">{formatDateReadable(n.createdAt)}</span>
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">{n.title}</div>
                <p className="text-xs text-slate-600">{n.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.href && (
                  <Link href={n.href} className="text-xs text-[#2563EB] hover:underline">
                    Open
                  </Link>
                )}
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-2.5 py-1 rounded border border-[#E2E8F0] text-[11px] cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
