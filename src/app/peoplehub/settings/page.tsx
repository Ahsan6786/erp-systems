"use client";

import { useState } from "react";
import { Download, RotateCcw, ShieldAlert, Upload } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { updateSettings } from "@/lib/storage/organization";
import { exportAllData, importAllData, resetDemoData } from "@/lib/storage/storage";
import { showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { PeopleHubSettings } from "@/types/peoplehub";

function SettingsForm({ settings }: { settings: PeopleHubSettings }) {
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [companyEmail, setCompanyEmail] = useState(settings.companyEmail);
  const [companyPhone, setCompanyPhone] = useState(settings.companyPhone);
  const [companyAddress, setCompanyAddress] = useState(settings.companyAddress);
  const [workStart, setWorkStart] = useState(settings.workStartTime);
  const [workEnd, setWorkEnd] = useState(settings.workEndTime);
  const [graceMins, setGraceMins] = useState(settings.lateGraceMinutes);
  const [emailAlerts, setEmailAlerts] = useState(settings.enableEmailAlerts);
  const [inAppAlerts, setInAppAlerts] = useState(settings.enableInAppNotifications);
  const [theme, setTheme] = useState<"light" | "dark">(settings.theme);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      companyName,
      companyEmail,
      companyPhone,
      companyAddress,
      workStartTime: workStart,
      workEndTime: workEnd,
      lateGraceMinutes: Number(graceMins),
      enableEmailAlerts: emailAlerts,
      enableInAppNotifications: inAppAlerts,
      theme,
    });
    showPeopleHubToast("Settings saved to LocalStorage");
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-5 text-xs">
      <div>
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Company Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-medium mb-1">Company Name</label>
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
          <div>
            <label className="block font-medium mb-1">HR Contact Email</label>
            <input value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
          <div>
            <label className="block font-medium mb-1">Phone</label>
            <input value={companyPhone} onChange={(e) => setCompanyPhone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
          <div>
            <label className="block font-medium mb-1">Address</label>
            <input value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0]">
        <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Attendance &amp; Theme</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block font-medium mb-1">Work Start</label>
            <input type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
          <div>
            <label className="block font-medium mb-1">Work End</label>
            <input type="time" value={workEnd} onChange={(e) => setWorkEnd(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
          <div>
            <label className="block font-medium mb-1">Late Grace (mins)</label>
            <input type="number" value={graceMins} onChange={(e) => setGraceMins(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]" />
          </div>
          <div>
            <label className="block font-medium mb-1">Theme</label>
            <select value={theme} onChange={(e) => setTheme(e.target.value as "light" | "dark")} className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white">
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-5">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />
          <span>Enable simulated email notifications</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={inAppAlerts} onChange={(e) => setInAppAlerts(e.target.checked)} />
          <span>Enable in-app notification centre</span>
        </label>
      </div>

      <div className="flex justify-end pt-3 border-t border-[#E2E8F0]">
        <button type="submit" className="h-9 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer">
          Save Settings
        </button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { mounted, settings } = usePeopleHub();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportJson = () => {
    const json = exportAllData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `peoplehub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showPeopleHubToast("Exported PeopleHub JSON backup");
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importAllData(text);
    if (!res.ok) {
      showPeopleHubToast(res.error ?? "Import failed", "error");
      return;
    }
    showPeopleHubToast("Backup imported successfully");
  };

  if (!mounted || !settings) {
    return <div className="p-6 text-xs text-slate-500">Loading settings...</div>;
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold text-[#0F172A]">Settings &amp; Data Management</h1>
        <p className="text-xs text-slate-500">
          Company profile, attendance configuration, theme preferences, and browser storage controls
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <strong>Frontend-Only Demonstration Notice:</strong> All PeopleHub records are persisted
          in your individual browser&apos;s LocalStorage and IndexedDB. Changes do not synchronize
          across separate devices or users.
        </div>
      </div>

      <SettingsForm key={`${settings.companyName}-${settings.theme}`} settings={settings} />

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 text-xs">
        <h2 className="text-sm font-semibold text-[#0F172A]">Local Data Backup &amp; Reset</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="h-9 px-3.5 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export All Data (JSON)
          </button>
          <label className="h-9 px-3.5 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 font-medium inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import Backup (JSON)
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-9 px-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-sm p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#0F172A]">Reset Demo Data?</h3>
            <p className="text-slate-600">
              This will restore all employees, attendance, leaves, payslips, requests, and settings
              to the initial seed dataset.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="h-8 px-3 rounded-lg border border-[#E2E8F0]">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                  showPeopleHubToast("Demo data reset to defaults");
                }}
                className="h-8 px-4 rounded-lg bg-red-600 text-white font-medium cursor-pointer"
              >
                Reset Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
