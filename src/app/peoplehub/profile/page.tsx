"use client";

import { useMemo, useState } from "react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { updateEmployee } from "@/lib/storage/employees";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { Employee } from "@/types/peoplehub";

function ProfileForm({ me }: { me: Employee }) {
  const [phone, setPhone] = useState(me.phone);
  const [address, setAddress] = useState(me.address);
  const [emergencyName, setEmergencyName] = useState(me.emergencyContactName);
  const [emergencyPhone, setEmergencyPhone] = useState(me.emergencyContactPhone);
  const [skills, setSkills] = useState(me.skills.join(", "));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmployee(me.id, {
      phone,
      address,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
      skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
    });
    showPeopleHubToast("Profile updated successfully");
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-700 mb-1">Address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-700 mb-1">Emergency Contact Name</label>
          <input
            value={emergencyName}
            onChange={(e) => setEmergencyName(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-700 mb-1">Emergency Contact Phone</label>
          <input
            value={emergencyPhone}
            onChange={(e) => setEmergencyPhone(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-medium text-slate-700 mb-1">Skills (comma separated)</label>
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#E2E8F0]"
          />
        </div>
      </div>
      <div className="flex justify-end pt-2 border-t border-[#E2E8F0]">
        <button
          type="submit"
          className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium cursor-pointer"
        >
          Save Profile Changes
        </button>
      </div>
    </form>
  );
}

export default function MyProfilePage() {
  const { mounted, session, employees } = usePeopleHub();
  const me = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  if (!mounted || !me) {
    return <div className="p-6 text-xs text-slate-500">Loading profile...</div>;
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold text-[#0F172A]">My Profile</h1>
        <p className="text-xs text-slate-500">View and update your personal &amp; emergency details</p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-center gap-4">
        <div className="h-14 w-14 rounded-xl bg-[#0F172A] text-white font-semibold text-lg flex items-center justify-center">
          {me.profilePhoto}
        </div>
        <div>
          <div className="text-base font-semibold text-[#0F172A]">{me.fullName}</div>
          <div className="text-xs text-slate-500">
            {me.id} · {me.designation} · {me.department}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Joined {formatDateReadable(me.joiningDate)} · Reports to {me.reportingManager}
          </div>
        </div>
      </div>

      <ProfileForm key={me.id} me={me} />
    </div>
  );
}
