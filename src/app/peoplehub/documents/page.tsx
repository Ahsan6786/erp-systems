"use client";

import { useMemo, useState } from "react";
import { Download, Eye, Plus, Search, Trash2, X } from "lucide-react";
import { usePeopleHub } from "@/hooks/usePeopleHub";
import { addDocument, deleteDocument, updateDocumentStatus } from "@/lib/storage/documents";
import { getDocumentBlob } from "@/lib/storage/storage";
import { formatDateReadable, showPeopleHubToast } from "@/lib/peoplehub-utils";
import type { DocumentCategory, DocumentStatus, EmployeeDocument } from "@/types/peoplehub";

const DOC_CATEGORIES: DocumentCategory[] = [
  "Offer Letter",
  "Appointment Letter",
  "Employment Agreement",
  "Identity Documents",
  "Education Certificates",
  "Payslips",
  "Experience Letter",
  "Relieving Letter",
  "Other Documents",
];

export default function DocumentsPage() {
  const { mounted, session, employees, documents } = usePeopleHub();
  const role = session?.role ?? "Super Admin";
  const isHrOrAdmin = role === "Super Admin" || role === "HR Manager";

  const currentEmp = useMemo(
    () => employees.find((e) => e.id === session?.employeeId) ?? employees[0],
    [employees, session?.employeeId]
  );

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<EmployeeDocument | null>(null);

  const [formEmpId, setFormEmpId] = useState(currentEmp?.id ?? "EMP-1003");
  const [formTitle, setFormTitle] = useState("");
  const [formCat, setFormCat] = useState<DocumentCategory>("Identity Documents");
  const [formFile, setFormFile] = useState<File | undefined>(undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (!isHrOrAdmin && currentEmp && d.employeeId !== currentEmp.id) return false;
      if (catFilter !== "All" && d.category !== catFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.employeeName.toLowerCase().includes(q)
      );
    });
  }, [documents, isHrOrAdmin, currentEmp, catFilter, search]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!formTitle.trim()) {
      setUploadError("Document title is required.");
      return;
    }
    const targetEmp = employees.find((x) => x.id === (isHrOrAdmin ? formEmpId : currentEmp?.id));
    if (!targetEmp) return;
    const res = await addDocument({
      employeeId: targetEmp.id,
      employeeName: targetEmp.fullName,
      title: formTitle,
      category: formCat,
      file: formFile,
      status: isHrOrAdmin ? "Verified" : "Pending Review",
    });
    if (!res.ok) {
      setUploadError(res.error ?? "Upload failed.");
      return;
    }
    showPeopleHubToast("Document uploaded (IndexedDB + metadata saved)");
    setFormTitle("");
    setFormFile(undefined);
    setUploadOpen(false);
  };

  const handleDownload = async (doc: EmployeeDocument) => {
    if (doc.blobId) {
      const blob = await getDocumentBlob(doc.blobId);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = doc.fileName;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
    }
    // Simulated demo text file download for seeded docs
    const demoText = `PEOPLEHUB - DEMONSTRATION DOCUMENT\nTitle: ${doc.title}\nEmployee: ${doc.employeeName} (${doc.employeeId})\nCategory: ${doc.category}\nStatus: ${doc.status}\nUploaded: ${doc.uploadedAt}\n`;
    const blob = new Blob([demoText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.fileName.replace(/\.pdf$/i, ".txt");
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!mounted) return <div className="p-6 text-xs text-slate-500">Loading documents...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#0F172A]">
            {isHrOrAdmin ? "Document Management" : "My Documents"}
          </h1>
          <p className="text-xs text-slate-500">
            Metadata persisted in LocalStorage; uploaded files stored locally in IndexedDB (5 MB limit)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setUploadError(null);
            setFormEmpId(currentEmp?.id ?? "EMP-1003");
            setUploadOpen(true);
          }}
          className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Upload Document
        </button>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#E2E8F0] text-xs"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
        >
          <option value="All">All Categories</option>
          {DOC_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-500 uppercase text-[10px]">
              <th className="py-3 px-4 font-semibold">Document</th>
              <th className="py-3 px-4 font-semibold">Employee</th>
              <th className="py-3 px-4 font-semibold">Category</th>
              <th className="py-3 px-4 font-semibold">Uploaded</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredDocs.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="py-3 px-4">
                  <div className="font-semibold text-[#0F172A]">{d.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {d.fileName} · {(d.fileSize / 1024).toFixed(0)} KB
                  </div>
                </td>
                <td className="py-3 px-4">{d.employeeName}</td>
                <td className="py-3 px-4">{d.category}</td>
                <td className="py-3 px-4 tabular-nums">{formatDateReadable(d.uploadedAt)}</td>
                <td className="py-3 px-4">
                  {isHrOrAdmin ? (
                    <select
                      value={d.status}
                      onChange={(e) => {
                        updateDocumentStatus(d.id, e.target.value as DocumentStatus);
                        showPeopleHubToast("Document status updated");
                      }}
                      className="h-7 px-2 rounded border border-[#E2E8F0] text-[11px] bg-white"
                    >
                      <option value="Verified">Verified</option>
                      <option value="Pending Review">Pending Review</option>
                      <option value="Expired">Expired</option>
                    </select>
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        d.status === "Verified"
                          ? "bg-emerald-50 text-emerald-700"
                          : d.status === "Pending Review"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {d.status}
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(d)}
                    className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 cursor-pointer"
                    title="View details"
                  >
                    <Eye className="w-3.5 h-3.5 inline" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(d)}
                    className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-100 cursor-pointer"
                    title="Download"
                  >
                    <Download className="w-3.5 h-3.5 inline text-[#2563EB]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteDocument(d.id);
                      showPeopleHubToast("Document deleted");
                    }}
                    className="px-2 py-1 rounded border border-[#E2E8F0] hover:bg-red-50 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline text-red-600" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">Upload Document</h3>
              <button type="button" onClick={() => setUploadOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="space-y-3">
              {isHrOrAdmin && (
                <div>
                  <label className="block font-medium mb-1">Employee</label>
                  <select
                    value={formEmpId}
                    onChange={(e) => setFormEmpId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                  >
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>{e.fullName}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block font-medium mb-1">Document Title</label>
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Passport Copy"
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Category</label>
                <select
                  value={formCat}
                  onChange={(e) => setFormCat(e.target.value as DocumentCategory)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white"
                >
                  {DOC_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Select File (Max 5 MB)</label>
                <input
                  type="file"
                  onChange={(e) => setFormFile(e.target.files?.[0])}
                  className="w-full text-xs"
                />
              </div>
              {uploadError && (
                <div className="p-2 rounded bg-red-50 border border-red-200 text-red-700">{uploadError}</div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setUploadOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E8F0]">Cancel</button>
                <button type="submit" className="h-8 px-4 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer">Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl w-full max-w-md p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">{previewDoc.title}</h3>
              <button type="button" onClick={() => setPreviewDoc(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-1.5 text-slate-600 bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
              <div>Employee: <strong>{previewDoc.employeeName}</strong> ({previewDoc.employeeId})</div>
              <div>Category: {previewDoc.category}</div>
              <div>File: {previewDoc.fileName} ({(previewDoc.fileSize / 1024).toFixed(0)} KB)</div>
              <div>Status: {previewDoc.status}</div>
              <div>Uploaded: {formatDateReadable(previewDoc.uploadedAt)}</div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownload(previewDoc)}
                className="h-8 px-3.5 rounded-lg bg-[#2563EB] text-white font-medium cursor-pointer"
              >
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
