"use client";

import { useState } from "react";
import { createApplication } from "@/lib/firestore";
import { DEPARTMENTS, Department } from "@/types";
import toast from "react-hot-toast";
import { X, Upload, Loader2, Link as LinkIcon, CheckCircle, UserPlus } from "lucide-react";

interface AddCandidateModalProps {
  // Pre-select a department (e.g. when opened from a department page)
  defaultDepartment?: Department;
  onClose: () => void;
  onAdded?: () => void;
}

const GOOGLE_SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "";

export default function AddCandidateModal({ defaultDepartment, onClose, onAdded }: AddCandidateModalProps) {
  const [form, setForm] = useState({
    department: (defaultDepartment || "Technical") as Department,
    jobTitle: "",
    candidateName: "",
    email: "",
    phone: "",
    resumeLink: "",
    note: ""
  });
  const [resumeFileName, setResumeFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Upload a resume file to Google Drive via Apps Script (same flow as the careers form)
  const uploadToDrive = async (file: File): Promise<string> => {
    if (!GOOGLE_SCRIPT_URL) throw new Error("Google Script URL not configured");
    const base64Data: string = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        action: "uploadResume",
        fileName: file.name,
        mimeType: file.type,
        fileData: base64Data,
        candidateName: form.candidateName || "Referred Candidate",
        jobTitle: form.jobTitle || "Referral"
      })
    });
    const result = await response.json();
    if (result.success && result.fileUrl) return result.fileUrl;
    throw new Error(result.error || "Upload failed");
  };

  const handleFileSelect = async (file: File) => {
    setResumeFileName(file.name);
    if (!GOOGLE_SCRIPT_URL) {
      toast.error("Upload not configured — paste a resume link instead");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToDrive(file);
      setForm((prev) => ({ ...prev, resumeLink: url }));
      toast.success("Resume uploaded");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Upload failed — please paste a link instead");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!form.candidateName.trim() || !form.email.trim() || !form.jobTitle.trim()) {
      toast.error("Name, email and role are required");
      return;
    }

    setSubmitting(true);
    try {
      await createApplication({
        jobId: "",
        jobTitle: form.jobTitle.trim(),
        department: form.department,
        candidateName: form.candidateName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        resumeLink: form.resumeLink.trim() || undefined,
        coverLetter: form.note.trim() || undefined,
        customFieldValues: {},
        referred: true
      });
      toast.success(`${form.candidateName} added as a referral`);
      onAdded?.();
      onClose();
    } catch (error) {
      console.error("Add candidate error:", error);
      toast.error(`Failed to add candidate: ${error instanceof Error ? error.message : "unknown error"}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end lg:items-center justify-center z-50 lg:p-4"
      onClick={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full lg:max-w-xl max-h-[95vh] lg:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 lg:p-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-teal-100 rounded-lg flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Add Candidate</h2>
              <p className="text-xs text-gray-500">Manually add a referral — tagged &ldquo;Referred&rdquo;</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 lg:p-6 space-y-4">
          {/* Department & Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department *</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value as Department })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role / Position *</label>
              <input
                type="text"
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g. Web Developer"
              />
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
            <input
              type="text"
              value={form.candidateName}
              onChange={(e) => setForm({ ...form, candidateName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Candidate name"
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="candidate@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+91 ..."
              />
            </div>
          </div>

          {/* Resume */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Resume</label>
            <div
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                uploading
                  ? "border-blue-400 bg-blue-50"
                  : form.resumeLink
                  ? "border-green-400 bg-green-50"
                  : "border-gray-200 hover:border-blue-400"
              }`}
            >
              <input
                type="file"
                id="referral-resume"
                accept=".pdf,.doc,.docx"
                className="hidden"
                disabled={submitting || uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              <label htmlFor="referral-resume" className="cursor-pointer block">
                {uploading ? (
                  <span className="flex items-center justify-center gap-2 text-blue-600 text-sm font-medium">
                    <Loader2 className="w-5 h-5 animate-spin" /> Uploading...
                  </span>
                ) : form.resumeLink ? (
                  <span className="flex items-center justify-center gap-2 text-green-600 text-sm font-medium">
                    <CheckCircle className="w-5 h-5" /> {resumeFileName || "Resume uploaded"} — click to change
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2 text-gray-500 text-sm">
                    <Upload className="w-5 h-5" /> Click to upload resume (PDF, DOC)
                  </span>
                )}
              </label>
            </div>

            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-medium">OR PASTE LINK</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="url"
                value={form.resumeLink}
                onChange={(e) => setForm({ ...form, resumeLink: e.target.value })}
                disabled={uploading}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://drive.google.com/..."
              />
            </div>
          </div>

          {/* Referral note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Referral note (optional)</label>
            <textarea
              rows={3}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Referred by ... / context about this candidate"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="flex-1 px-4 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Adding...
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" /> Add Referral
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
