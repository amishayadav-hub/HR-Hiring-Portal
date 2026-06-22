"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  subscribeToJobs,
  subscribeToApplications,
  createJob,
  updateJob,
  deleteJob,
  getDepartmentFormConfig,
  saveDepartmentFormConfig,
  subscribeToDepartmentForms,
  updateDepartmentHiringStatus,
  logActivity
} from "@/lib/firestore";
import { Job, Application, CustomField, DepartmentFormConfig, DEPARTMENTS, Department, FIELD_TYPES } from "@/types";
import { useAuth } from "@/context/AuthContext";
import JobForm from "@/components/JobForm";
import FormBuilder from "@/components/FormBuilder";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Plus,
  Settings,
  Briefcase,
  Users,
  TrendingUp,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  MoreVertical,
  X,
  Save,
  Loader2,
  MapPin,
  Clock,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  UserPlus
} from "lucide-react";
import Link from "next/link";
import AddCandidateModal from "@/components/AddCandidateModal";

// Which stage-bucket an applicant belongs to on the department page
type ApplicantGroupKey = "new" | "shortlisted" | "scheduled" | "awaiting" | "closed";

function categorizeApplicant(app: Application): { group: ApplicantGroupKey; detail: string } {
  const rounds = [...(app.interviews || [])].sort((a, b) => a.roundNumber - b.roundNumber);
  const latest = rounds[rounds.length - 1];

  switch (app.status) {
    case "New":
    case "Reviewing":
      return { group: "new", detail: "" };

    case "Shortlisted":
      return { group: "shortlisted", detail: "First interview not scheduled" };

    case "Interview": {
      // Moved to Interview but no round booked yet → still awaiting first interview
      if (rounds.length === 0 || !latest) {
        return { group: "shortlisted", detail: "First interview not scheduled" };
      }
      // A) Interview booked and upcoming
      if (latest.status === "Scheduled") {
        return {
          group: "scheduled",
          detail: `Round ${latest.roundNumber} · ${latest.scheduledAt.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          })}`
        };
      }
      // B) Round done — awaiting feedback or next round
      if (latest.status === "Completed") {
        if (latest.feedback?.decision === "Selected") {
          return { group: "awaiting", detail: `Cleared Round ${latest.roundNumber} · awaiting Round ${latest.roundNumber + 1}` };
        }
        if (latest.feedbackSubmitted) {
          return { group: "awaiting", detail: `Round ${latest.roundNumber} completed` };
        }
        return { group: "awaiting", detail: `Round ${latest.roundNumber} done · awaiting feedback` };
      }
      return { group: "awaiting", detail: `Round ${latest.roundNumber} · ${latest.status}` };
    }

    case "Offered":
      return { group: "closed", detail: "Offer extended" };
    case "Hired":
      return { group: "closed", detail: "Hired" };
    case "Rejected":
      return { group: "closed", detail: "Rejected" };
    default:
      return { group: "closed", detail: app.status };
  }
}

export default function DepartmentJobsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const deptSlug = params.department as string;

  // Convert slug back to department name
  const department = DEPARTMENTS.find(
    d => d.toLowerCase().replace(/\s+/g, '-') === deptSlug
  ) as Department | undefined;

  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [departmentConfig, setDepartmentConfig] = useState<DepartmentFormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configFields, setConfigFields] = useState<CustomField[]>([]);
  const [savingConfig, setSavingConfig] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [applicantFilter, setApplicantFilter] = useState<"all" | "new" | "shortlisted" | "active" | "closed">("all");
  const [showAddCandidate, setShowAddCandidate] = useState(false);

  useEffect(() => {
    if (!department) {
      router.push("/dashboard/jobs");
      return;
    }

    const timer = setTimeout(() => setLoading(false), 100);
    const unsubJobs = subscribeToJobs((data) => {
      setJobs(data.filter(j => j.department === department));
    });
    const unsubApps = subscribeToApplications((data) => {
      setApplications(data.filter(a => a.department === department));
    });
    const unsubForms = subscribeToDepartmentForms((configs) => {
      const config = configs.find(c => c.department === department);
      setDepartmentConfig(config || null);
      setConfigFields(config?.customFields || []);
    });

    return () => {
      clearTimeout(timer);
      unsubJobs();
      unsubApps();
      unsubForms();
    };
  }, [department, router]);

  const handleCreateJob = async (data: Omit<Job, "id" | "createdAt" | "updatedAt">): Promise<void> => {
    try {
      const jobData = {
        ...data,
        department: department!,
        customFields: departmentConfig?.customFields || []
      };
      const jobId = await createJob(jobData);
      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "job_created",
          details: `Created job: ${data.title} in ${department}`,
          targetType: "job",
          targetId: jobId
        });
      }
      toast.success("Job created successfully!");
      setShowJobForm(false);
    } catch (error) {
      console.error("Error creating job:", error);
      toast.error("Failed to create job");
      throw error;
    }
  };

  const handleUpdateJob = async (data: Omit<Job, "id" | "createdAt" | "updatedAt">): Promise<void> => {
    if (!editingJob) return;
    try {
      await updateJob(editingJob.id, data);
      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "job_updated",
          details: `Updated job: ${data.title}`,
          targetType: "job",
          targetId: editingJob.id
        });
      }
      toast.success("Job updated successfully!");
      setEditingJob(null);
    } catch (error) {
      console.error("Error updating job:", error);
      toast.error(`Failed to update job: ${error instanceof Error ? error.message : "unknown error"}`);
      throw error;
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job?")) return;
    const job = jobs.find(j => j.id === jobId);
    try {
      await deleteJob(jobId);
      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "job_deleted",
          details: `Deleted job: ${job?.title || jobId}`,
          targetType: "job",
          targetId: jobId
        });
      }
      toast.success("Job deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete job");
      console.error(error);
    }
  };

  const handleToggleActive = async (job: Job) => {
    try {
      await updateJob(job.id, { isActive: !job.isActive });
      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "job_updated",
          details: `${job.isActive ? "Unpublished" : "Published"} job: ${job.title}`,
          targetType: "job",
          targetId: job.id
        });
      }
      toast.success(job.isActive ? "Job unpublished" : "Job published");
    } catch (error) {
      toast.error("Failed to update job");
      console.error(error);
    }
  };

  const handleSaveConfig = async () => {
    if (!department) return;
    setSavingConfig(true);
    try {
      await saveDepartmentFormConfig(department, configFields);
      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "department_config_updated",
          details: `Updated form config for ${department}`,
          targetType: "department"
        });
      }
      toast.success("Form configuration saved!");
      setShowConfigModal(false);
    } catch (error) {
      toast.error("Failed to save configuration");
      console.error(error);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleToggleHiring = async () => {
    if (!department) return;
    const newStatus = !(departmentConfig?.isHiring !== false);
    try {
      await updateDepartmentHiringStatus(department, newStatus);
      toast.success(newStatus ? "Hiring enabled - visible on website" : "Hiring disabled - hidden from website");
    } catch (error) {
      toast.error("Failed to update hiring status");
      console.error(error);
    }
  };

  // Check if hiring is enabled (default to true)
  const isHiring = departmentConfig?.isHiring !== false;

  // Stats
  const activeJobs = jobs.filter(j => j.isActive).length;
  const totalApplications = applications.length;
  const newApplications = applications.filter(a => a.status === "New").length;
  const shortlisted = applications.filter(a => a.status === "Shortlisted").length;

  // Group applicants by interview stage for the sectioned list
  const categorized = applications.map((app) => ({ app, ...categorizeApplicant(app) }));
  const groups = {
    new: categorized.filter((c) => c.group === "new"),
    shortlisted: categorized.filter((c) => c.group === "shortlisted"),
    scheduled: categorized.filter((c) => c.group === "scheduled"),
    awaiting: categorized.filter((c) => c.group === "awaiting"),
    closed: categorized.filter((c) => c.group === "closed")
  };

  // Filter tabs + the currently visible applicants
  const applicantTabs: { key: typeof applicantFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: categorized.length },
    { key: "new", label: "New", count: groups.new.length },
    { key: "shortlisted", label: "Awaiting 1st", count: groups.shortlisted.length },
    { key: "active", label: "Active", count: groups.scheduled.length + groups.awaiting.length },
    { key: "closed", label: "Closed", count: groups.closed.length }
  ];
  const visibleApplicants =
    applicantFilter === "all"
      ? categorized
      : applicantFilter === "active"
      ? categorized.filter((c) => c.group === "scheduled" || c.group === "awaiting")
      : categorized.filter((c) => c.group === applicantFilter);

  if (!department) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/jobs"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{department}</h1>
            <p className="text-gray-500">Manage {department} department jobs and form configuration</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Hiring Toggle */}
          <button
            onClick={handleToggleHiring}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-colors font-medium ${
              isHiring
                ? "bg-green-100 text-green-700 hover:bg-green-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {isHiring ? (
              <>
                <ToggleRight className="w-5 h-5" />
                Hiring Active
              </>
            ) : (
              <>
                <ToggleLeft className="w-5 h-5" />
                Hiring Paused
              </>
            )}
          </button>
          <button
            onClick={() => setShowConfigModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
          >
            <Settings className="w-5 h-5" />
            Configure Form
          </button>
          <button
            onClick={() => setShowAddCandidate(true)}
            className="flex items-center gap-2 px-4 py-2.5 border border-teal-200 bg-teal-50 text-teal-700 rounded-xl hover:bg-teal-100 transition-colors font-medium"
          >
            <UserPlus className="w-5 h-5" />
            Add Candidate
          </button>
          <button
            onClick={() => setShowJobForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            Create Job
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{activeJobs}</p>
              <p className="text-sm text-gray-500">Active Jobs</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalApplications}</p>
              <p className="text-sm text-gray-500">Total Applications</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{newApplications}</p>
              <p className="text-sm text-gray-500">New Applications</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{shortlisted}</p>
              <p className="text-sm text-gray-500">Shortlisted</p>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Fields Info */}
      {departmentConfig && departmentConfig.customFields.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-blue-900">Custom Form Fields Configured</p>
                <p className="text-sm text-blue-700">
                  {departmentConfig.customFields.length} custom field{departmentConfig.customFields.length !== 1 ? "s" : ""} will be shown to applicants
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowConfigModal(true)}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              Edit Fields
            </button>
          </div>
        </div>
      )}

      {/* Current Hiring - Jobs List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Current Hiring</h2>
        </div>

        {jobs.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {jobs.map((job) => {
              const appCount = applications.filter(a => a.jobId === job.id).length;
              return (
                <div key={job.id} className="p-5 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900 text-lg">{job.title}</h3>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          job.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {job.isActive ? "Active" : "Draft"}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {job.type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {appCount} applications
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">{job.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {job.skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 5 && (
                          <span className="text-xs text-gray-500">+{job.skills.length - 5} more</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="relative ml-4">
                      <button
                        onClick={() => setOpenMenu(openMenu === job.id ? null : job.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-5 h-5 text-gray-500" />
                      </button>
                      {openMenu === job.id && (
                        <div className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border border-gray-100 py-2 w-48 z-10">
                          <button
                            onClick={() => { setEditingJob(job); setOpenMenu(null); }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50"
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => { handleToggleActive(job); setOpenMenu(null); }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50"
                          >
                            {job.isActive ? (
                              <>
                                <EyeOff className="w-4 h-4" />
                                Unpublish
                              </>
                            ) : (
                              <>
                                <Eye className="w-4 h-4" />
                                Publish
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => { handleDeleteJob(job.id); setOpenMenu(null); }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs yet</h3>
            <p className="text-gray-500 mb-4">Create your first job posting for {department}</p>
            <button
              onClick={() => setShowJobForm(true)}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium"
            >
              <Plus className="w-5 h-5" />
              Create Job
            </button>
          </div>
        )}
      </div>

      {/* Applicants for this department */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mt-6">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Applicants</h2>
            <p className="text-sm text-gray-500">Click an applicant to open their interview pipeline</p>
          </div>
          <span className="text-sm text-gray-500">{applications.length} total</span>
        </div>

        {applications.length > 0 ? (
          <>
            {/* Filter tabs */}
            <div className="px-5 pt-4 flex flex-wrap gap-2">
              {applicantTabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setApplicantFilter(t.key)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    applicantFilter === t.key
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {t.label}
                  <span className={applicantFilter === t.key ? "ml-1.5 text-blue-100" : "ml-1.5 text-gray-400"}>
                    {t.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Compact list */}
            {visibleApplicants.length > 0 ? (
              <div className="divide-y divide-gray-100 mt-3">
                {visibleApplicants.map(({ app, group, detail }) => (
                  <ApplicantRow key={app.id} app={app} group={group} detail={detail} />
                ))}
              </div>
            ) : (
              <p className="p-10 text-center text-gray-500 text-sm">No applicants in this category</p>
            )}
          </>
        ) : (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No applications yet for {department}</p>
          </div>
        )}
      </div>

      {/* Add Candidate (Referral) Modal */}
      {showAddCandidate && (
        <AddCandidateModal
          defaultDepartment={department}
          onClose={() => setShowAddCandidate(false)}
        />
      )}

      {/* Job Form Modal */}
      {(showJobForm || editingJob) && (
        <JobForm
          job={editingJob}
          onSubmit={editingJob ? handleUpdateJob : handleCreateJob}
          onCancel={() => {
            setShowJobForm(false);
            setEditingJob(null);
          }}
        />
      )}

      {/* Configure Form Modal */}
      {showConfigModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && !savingConfig && setShowConfigModal(false)}
        >
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Configure {department} Application Form
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Add custom fields that candidates must fill when applying
                </p>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                disabled={savingConfig}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <FormBuilder
                fields={configFields}
                onChange={setConfigFields}
              />
            </div>

            <div className="flex gap-4 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowConfigModal(false)}
                disabled={savingConfig}
                className="flex-1 px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfig}
                disabled={savingConfig}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {savingConfig ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Configuration
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Per-stage colours for the compact applicant row
const STAGE_STYLE: Record<ApplicantGroupKey, { dot: string; text: string; fallback: string }> = {
  new: { dot: "bg-yellow-400", text: "text-yellow-700", fallback: "New" },
  shortlisted: { dot: "bg-purple-500", text: "text-purple-700", fallback: "Awaiting 1st interview" },
  scheduled: { dot: "bg-blue-500", text: "text-blue-700", fallback: "Scheduled" },
  awaiting: { dot: "bg-amber-500", text: "text-amber-700", fallback: "Awaiting feedback" },
  closed: { dot: "bg-gray-400", text: "text-gray-600", fallback: "Closed" }
};

// One compact applicant row; links straight to the candidate's pipeline
function ApplicantRow({ app, group, detail }: { app: Application; group: ApplicantGroupKey; detail: string }) {
  const style = STAGE_STYLE[group];
  const stageText = group === "new" ? app.status : detail || style.fallback;
  return (
    <Link
      href={`/dashboard/applications?candidate=${app.id}`}
      className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
    >
      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xs flex-shrink-0">
        {app.candidateName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-gray-900 text-sm truncate">{app.candidateName}</p>
          {app.referred && (
            <span className="text-[10px] font-medium bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded flex-shrink-0">Referred</span>
          )}
          <span className="text-xs text-gray-400 truncate hidden sm:inline">{app.jobTitle}</span>
          {!app.viewedAt && (
            <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded flex-shrink-0">New</span>
          )}
        </div>
        <p className={`flex items-center gap-1.5 text-xs mt-0.5 ${style.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${style.dot} flex-shrink-0`} />
          <span className="truncate">{stageText}</span>
        </p>
      </div>
      <span className="text-xs text-gray-400 flex-shrink-0 hidden md:block">
        {app.createdAt.toLocaleDateString("en-US", { day: "numeric", month: "short" })}
      </span>
      <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
    </Link>
  );
}
