"use client";

import { useEffect, useState, useRef } from "react";
import {
  subscribeToApplications,
  updateApplicationStatus,
  deleteApplication,
  markApplicationViewed,
  getOldUnviewedApplications,
  deleteOldUnviewedApplications,
  logActivity,
  scheduleInterview,
  submitInterviewFeedback,
  updateInterviewStatus,
  getDepartmentInterviewPipeline,
  getJob
} from "@/lib/firestore";
import { Application, DEPARTMENTS, APPLICATION_STATUSES, ApplicationStatus, InterviewRound, InterviewFeedback, DepartmentInterviewPipeline, Job } from "@/types";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { ApplicationsSkeleton } from "@/components/Skeleton";
import InterviewScheduler from "@/components/InterviewScheduler";
import FeedbackForm from "@/components/FeedbackForm";
import CandidatePipeline from "@/components/CandidatePipeline";
import DepartmentSidebar from "@/components/DepartmentSidebar";
import AddCandidateModal from "@/components/AddCandidateModal";
import {
  Users,
  Search,
  Filter,
  Mail,
  Phone,
  FileText,
  ExternalLink,
  Trash2,
  ChevronDown,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  Check,
  X,
  AlertTriangle,
  Calendar,
  Video,
  MessageSquare,
  Play,
  LayoutGrid,
  List,
  Sparkles,
  Loader2,
  Target,
  UserPlus
} from "lucide-react";

// Shape returned by the /api/ai/analyze route
interface AIAnalysis {
  summary: string;
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  usedResume: boolean;
}

const statusColors: Record<ApplicationStatus, string> = {
  New: "bg-yellow-100 text-yellow-700",
  Reviewing: "bg-blue-100 text-blue-700",
  Shortlisted: "bg-purple-100 text-purple-700",
  Interview: "bg-indigo-100 text-indigo-700",
  Offered: "bg-green-100 text-green-700",
  Hired: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700"
};

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDept, setFilterDept] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);
  const [oldUnviewedCount, setOldUnviewedCount] = useState(0);
  const [showScheduler, setShowScheduler] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<InterviewRound | null>(null);
  const [viewMode, setViewMode] = useState<"pipeline" | "list">("pipeline");
  const [changingStatus, setChangingStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "shortlisted" | "interview" | "hired">("all");
  const [showAddCandidate, setShowAddCandidate] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showResumePreview, setShowResumePreview] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<Record<string, AIAnalysis>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  useEffect(() => {
    // Fast UI - show content immediately
    const timer = setTimeout(() => setLoading(false), 100);
    const unsub = subscribeToApplications((data) => {
      setApplications(data);
    });

    // Check for old unviewed applications
    const checkOldApps = async () => {
      try {
        const oldApps = await getOldUnviewedApplications(7);
        setOldUnviewedCount(oldApps.length);
      } catch (error) {
        console.error("Failed to check old applications:", error);
      }
    };
    checkOldApps();

    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);

  // Keep the selected application in sync with live subscription updates
  // (so the detail panel reflects new interview rounds / feedback / status instantly)
  useEffect(() => {
    setSelectedApp((prev) => {
      if (!prev) return prev;
      const fresh = applications.find((a) => a.id === prev.id);
      return fresh || prev;
    });
  }, [applications]);

  // Auto-open a candidate's detail panel when arriving from the dashboard (?candidate=ID)
  const autoSelectedRef = useRef(false);
  useEffect(() => {
    if (autoSelectedRef.current || applications.length === 0) return;
    const candidateId = new URLSearchParams(window.location.search).get("candidate");
    if (!candidateId) {
      autoSelectedRef.current = true;
      return;
    }
    const app = applications.find((a) => a.id === candidateId);
    if (!app) return; // data may still be streaming in — try again on next update
    autoSelectedRef.current = true;
    // Switch to the tab that contains this candidate so they're visible in the list too
    if (app.status === "Shortlisted") setActiveTab("shortlisted");
    else if (app.status === "Interview" || app.status === "Offered") setActiveTab("interview");
    else if (app.status === "Hired") setActiveTab("hired");
    else setActiveTab("all");
    handleSelectApp(app);
    // Drop the query param so a refresh doesn't re-trigger it
    window.history.replaceState(null, "", "/dashboard/applications");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applications]);

  // Load the job tied to the selected application (for skills + description).
  // Keyed on the application id so it only refetches when a different candidate is opened.
  useEffect(() => {
    if (!selectedApp?.id) {
      setSelectedJob(null);
      return;
    }
    let active = true;
    setShowResumePreview(false);
    getJob(selectedApp.jobId)
      .then((job) => {
        if (active) setSelectedJob(job);
      })
      .catch((err) => console.error("Failed to load job:", err));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedApp?.id]);

  // Mark application as viewed when selected
  const handleSelectApp = async (app: Application) => {
    setSelectedApp(app);
    if (!app.viewedAt) {
      try {
        await markApplicationViewed(app.id);
      } catch (error) {
        console.error("Failed to mark as viewed:", error);
      }
    }
  };

  // Handle auto-cleanup of old unviewed applications
  const handleAutoCleanup = async () => {
    if (!confirm(`Are you sure you want to delete ${oldUnviewedCount} old unviewed application(s)? These are applications older than 1 week that haven't been reviewed. This cannot be undone.`)) return;
    try {
      const deletedCount = await deleteOldUnviewedApplications(7);
      toast.success(`${deletedCount} old unviewed application(s) deleted`);
      setOldUnviewedCount(0);
    } catch (error) {
      toast.error("Failed to cleanup old applications");
      console.error(error);
    }
  };

  const handleStatusChange = async (appId: string, status: ApplicationStatus): Promise<void> => {
    const app = applications.find(a => a.id === appId);

    // Prevent double-clicks and show loading state
    if (changingStatus === appId) {
      console.log("Status change already in progress for this app");
      return;
    }

    setChangingStatus(appId);

    try {
      console.log(`Changing status of ${appId} to ${status}...`);
      await updateApplicationStatus(appId, status);
      console.log(`Status changed successfully!`);

      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "application_status_changed",
          details: `Changed status of ${app?.candidateName || "application"} to ${status}`,
          targetType: "application",
          targetId: appId
        });
      }
      toast.success(`Status updated to ${status}`);
      setStatusMenuOpen(null);
    } catch (error) {
      toast.error("Failed to update status. Check console for details.");
      console.error("Status change error:", error);
      throw error; // Re-throw for chaining
    } finally {
      setChangingStatus(null);
    }
  };

  const handleDelete = async (appId: string) => {
    if (!confirm("Are you sure you want to delete this application?")) return;
    const app = applications.find(a => a.id === appId);
    try {
      await deleteApplication(appId);
      // Log activity
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown",
          action: "application_deleted",
          details: `Deleted application from ${app?.candidateName || "unknown"}`,
          targetType: "application",
          targetId: appId
        });
      }
      toast.success("Application deleted");
      setSelectedApp(null);
    } catch (error) {
      toast.error("Failed to delete application");
      console.error(error);
    }
  };

  // Generate an AI summary + skill match for the selected candidate (via Gemini)
  const handleAnalyze = async () => {
    if (!selectedApp) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeLink: selectedApp.resumeUrl || selectedApp.resumeLink || "",
          candidateName: selectedApp.candidateName,
          jobTitle: selectedApp.jobTitle,
          jobDescription: selectedJob?.description || "",
          jobSkills: selectedJob?.skills || [],
          coverLetter: selectedApp.coverLetter || "",
          customFieldValues: selectedApp.customFieldValues || {}
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "AI analysis failed");
      }
      setAiAnalysis((prev) => ({ ...prev, [selectedApp.id]: data as AIAnalysis }));
      toast.success("AI summary ready");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI analysis failed");
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  // Best-effort rejection email via Google Apps Script (no-cors, like the interview scheduler)
  const sendRejectionEmailFor = async (app: Application) => {
    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
    if (!scriptUrl) return false;
    try {
      await fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "sendRejectionEmail",
          candidateName: app.candidateName,
          candidateEmail: app.email,
          jobTitle: app.jobTitle
        })
      });
      return true;
    } catch (error) {
      console.error("Rejection email error:", error);
      return false;
    }
  };

  // Reject an applicant: set status to Rejected + auto-send the rejection email
  const rejectApplicant = async (app: Application, options?: { skipConfirm?: boolean }) => {
    if (!options?.skipConfirm && !confirm(`Reject ${app.candidateName} and send a rejection email to ${app.email}?`)) {
      return;
    }
    setRejecting(true);
    try {
      await handleStatusChange(app.id, "Rejected");
      const sent = await sendRejectionEmailFor(app);
      if (sent) toast.success(`Rejection email sent to ${app.email}`);
    } catch (error) {
      console.error("Reject error:", error);
    } finally {
      setRejecting(false);
    }
  };

  // Detail-panel "Reject Candidate" button
  const handleReject = () => {
    if (!selectedApp) return;
    rejectApplicant(selectedApp);
  };

  // Handle scheduling interview
  const handleScheduleInterview = async (interviewData: Omit<InterviewRound, "id" | "createdAt">) => {
    if (!selectedApp) return;
    try {
      await scheduleInterview(selectedApp.id, interviewData);
      toast.success("Interview scheduled successfully!");
      setShowScheduler(false);
    } catch (error) {
      toast.error("Failed to schedule interview");
      console.error(error);
      throw error;
    }
  };

  // Handle submitting feedback — then auto-advance the pipeline based on the decision
  const handleSubmitFeedback = async (feedback: InterviewFeedback) => {
    if (!selectedApp || !selectedInterview) return;
    const app = selectedApp;
    const currentRound = selectedInterview.roundNumber;
    try {
      await submitInterviewFeedback(app.id, selectedInterview.id, feedback);
      setShowFeedbackForm(false);
      setSelectedInterview(null);

      if (feedback.decision === "Rejected") {
        // Rejected at this stage → stop the process + email the candidate
        await rejectApplicant(app, { skipConfirm: true });
        toast.success(`${app.candidateName} rejected after ${selectedInterview.roundName}`);
        return;
      }

      // Selected → follow the department's interview pipeline for the next move
      const pipeline = await getDepartmentInterviewPipeline(app.department);
      const totalRounds = pipeline?.totalRounds ?? 0;

      if (totalRounds > 0 && currentRound >= totalRounds) {
        // Cleared the final configured round → Hired
        await handleStatusChange(app.id, "Hired");
        toast.success(`${app.candidateName} cleared all ${totalRounds} rounds — moved to Hired! 🎉`);
      } else if (totalRounds > 0) {
        toast.success(`Round ${currentRound} cleared. Next move: schedule round ${currentRound + 1} of ${totalRounds}.`);
      } else {
        toast.success("Feedback saved. Use 'Make Offer' / 'Mark as Hired' to proceed (no pipeline configured for this department).");
      }
    } catch (error) {
      toast.error("Failed to submit feedback");
      console.error(error);
      throw error;
    }
  };

  // Mark interview as completed
  const handleMarkInterviewComplete = async (interview: InterviewRound) => {
    if (!selectedApp) return;
    try {
      await updateInterviewStatus(selectedApp.id, interview.id, "Completed");
      toast.success("Interview marked as completed");
      // Show feedback form
      setSelectedInterview(interview);
      setShowFeedbackForm(true);
    } catch (error) {
      toast.error("Failed to update interview");
      console.error(error);
    }
  };

  // Calculate application counts per department
  const applicationCounts = DEPARTMENTS.reduce((acc, dept) => {
    acc[dept] = applications.filter(app => app.department === dept).length;
    return acc;
  }, {} as Record<string, number>);

  // Filter applications based on active tab and selected department
  const filteredApps = applications.filter((app) => {
    // First filter by tab
    if (activeTab === "all") {
      // All Applications tab: show New, Reviewing only
      if (!["New", "Reviewing"].includes(app.status)) {
        return false;
      }
    } else if (activeTab === "shortlisted") {
      // Shortlisted tab: only show Shortlisted
      if (app.status !== "Shortlisted") {
        return false;
      }
    } else if (activeTab === "interview") {
      // Interview tab: only show Interview, Offered
      if (!["Interview", "Offered"].includes(app.status)) {
        return false;
      }
    } else if (activeTab === "hired") {
      // Hired tab: only show Hired
      if (app.status !== "Hired") {
        return false;
      }
    }

    const matchesSearch =
      app.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = filterDept === "all" || app.department === filterDept;
    const matchesStatus = filterStatus === "all" || app.status === filterStatus;
    const matchesSelectedDept = selectedDepartment === "all" || app.department === selectedDepartment;
    return matchesSearch && matchesDept && matchesStatus && matchesSelectedDept;
  });

  // Stats
  const newCount = applications.filter((a) => a.status === "New").length;
  const reviewingCount = applications.filter((a) => a.status === "Reviewing").length;
  const shortlistedCount = applications.filter((a) => a.status === "Shortlisted").length;
  const interviewCount = applications.filter((a) => a.status === "Interview").length;
  const offeredCount = applications.filter((a) => a.status === "Offered").length;
  const hiredCount = applications.filter((a) => a.status === "Hired").length;
  const rejectedCount = applications.filter((a) => a.status === "Rejected").length;

  // Bulk delete rejected applications
  const handleDiscardRejected = async () => {
    const rejected = applications.filter((a) => a.status === "Rejected");
    if (rejected.length === 0) {
      toast.error("No rejected applications to discard");
      return;
    }
    if (!confirm(`Are you sure you want to permanently delete ${rejected.length} rejected application(s)? This cannot be undone.`)) return;
    try {
      await Promise.all(rejected.map((app) => deleteApplication(app.id)));
      toast.success(`${rejected.length} rejected application(s) discarded`);
      setSelectedApp(null);
    } catch (error) {
      toast.error("Failed to discard applications");
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 min-w-0">
      {/* Department Sidebar - Desktop only */}
      <div className="hidden lg:block">
        <DepartmentSidebar
          selectedDepartment={selectedDepartment}
          onSelectDepartment={setSelectedDepartment}
          applicationCounts={applicationCounts}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          tabCounts={{
            all: newCount + reviewingCount,
            shortlisted: shortlistedCount,
            interview: interviewCount + offeredCount,
            hired: hiredCount
          }}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="mb-4 lg:mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
              {selectedDepartment === "all" ? "Applications" : `${selectedDepartment} - Applications`}
            </h1>
            <p className="text-sm lg:text-base text-gray-500">
              Review and manage candidate applications
            </p>
          </div>
          {/* Actions */}
          <div className="flex items-center gap-2 lg:gap-3">
          <button
            onClick={() => setShowAddCandidate(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 lg:py-2 border border-teal-200 bg-teal-50 text-teal-700 rounded-lg hover:bg-teal-100 transition-colors text-sm font-medium"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Candidate</span>
          </button>
          {/* View Toggle */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode("pipeline")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === "pipeline"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
          </div>
        </div>


        {/* Quick Stats - Contextual based on tab */}
        {activeTab === "all" && (
          /* Stats for All Applications tab */
          <div className="grid grid-cols-3 gap-2 lg:gap-4 mb-4 lg:mb-6">
            <div className="bg-yellow-50 rounded-xl p-3 lg:p-4 border border-yellow-100">
              <div className="flex items-center gap-2 lg:gap-3">
                <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-yellow-600" />
                <div>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900">{newCount}</p>
                  <p className="text-xs lg:text-sm text-gray-600">New</p>
                </div>
              </div>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 lg:p-4 border border-blue-100">
              <div className="flex items-center gap-2 lg:gap-3">
                <FileText className="w-4 h-4 lg:w-5 lg:h-5 text-blue-600" />
                <div>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900">{reviewingCount}</p>
                  <p className="text-xs lg:text-sm text-gray-600">Reviewing</p>
                </div>
              </div>
            </div>
            <div className="bg-red-50 rounded-xl p-3 lg:p-4 border border-red-100">
              <div className="flex items-center gap-2 lg:gap-3">
                <XCircle className="w-4 h-4 lg:w-5 lg:h-5 text-red-600" />
                <div>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900">{rejectedCount}</p>
                  <p className="text-xs lg:text-sm text-gray-600">Rejected</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "shortlisted" && (
          /* Stats for Shortlisted tab */
          <div className="bg-purple-50 rounded-xl p-4 mb-4 lg:mb-6 border border-purple-100">
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-purple-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{shortlistedCount}</p>
                <p className="text-sm text-purple-700">Candidates shortlisted and ready for interview scheduling</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "interview" && (
          /* Stats for Interview tab */
          <div className="grid grid-cols-2 gap-2 lg:gap-4 mb-4 lg:mb-6">
            <div className="bg-indigo-50 rounded-xl p-3 lg:p-4 border border-indigo-100">
              <div className="flex items-center gap-2 lg:gap-3">
                <Video className="w-4 h-4 lg:w-5 lg:h-5 text-indigo-600" />
                <div>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900">{interviewCount}</p>
                  <p className="text-xs lg:text-sm text-gray-600">In Interview</p>
                </div>
              </div>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3 lg:p-4 border border-emerald-100">
              <div className="flex items-center gap-2 lg:gap-3">
                <Mail className="w-4 h-4 lg:w-5 lg:h-5 text-emerald-600" />
                <div>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900">{offeredCount}</p>
                  <p className="text-xs lg:text-sm text-gray-600">Offered</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "hired" && (
          /* Stats for Hired tab */
          <div className="bg-green-50 rounded-xl p-4 mb-4 lg:mb-6 border border-green-100">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{hiredCount}</p>
                <p className="text-sm text-green-700">Successfully hired candidates</p>
              </div>
            </div>
          </div>
        )}

        {/* Warning: Old Unviewed Applications - Only show on All tab */}
        {activeTab === "all" && oldUnviewedCount > 0 && (
          <div className="mb-4 lg:mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-amber-800">
                  {oldUnviewedCount} Unreviewed Application{oldUnviewedCount > 1 ? 's' : ''} Older Than 1 Week
                </h3>
                <p className="text-xs text-amber-700 mt-1">
                  These applications haven't been viewed and are over 1 week old. They will be automatically deleted if not reviewed.
                </p>
                <button
                  onClick={handleAutoCleanup}
                  className="mt-2 flex items-center gap-2 px-3 py-1.5 bg-amber-100 text-amber-800 rounded-lg hover:bg-amber-200 transition-colors text-xs font-medium"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete Old Unviewed Applications
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Discard Rejected Button - Only show on All tab */}
        {activeTab === "all" && rejectedCount > 0 && (
          <div className="mb-4 lg:mb-6">
            <button
              onClick={handleDiscardRejected}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium border border-red-200"
            >
              <Trash2 className="w-4 h-4" />
              Discard {rejectedCount} Rejected Application{rejectedCount > 1 ? 's' : ''} from Memory
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl lg:rounded-2xl p-3 lg:p-4 mb-4 lg:mb-6 shadow-sm border border-gray-100">
          <div className="flex flex-col gap-2 lg:gap-4">
            <div className="relative">
              <Search className="absolute left-3 lg:left-4 top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 lg:pl-12 pr-4 py-2.5 lg:py-3 border border-gray-200 rounded-xl text-sm lg:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="flex-1 px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-200 rounded-xl text-sm lg:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Depts</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="flex-1 px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-200 rounded-xl text-sm lg:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Applications View - Pipeline or List */}
        {viewMode === "pipeline" ? (
          /* Pipeline View */
          <CandidatePipeline
            applications={filteredApps}
            onSelectApplication={handleSelectApp}
            onStatusChange={handleStatusChange}
            onReject={(app) => rejectApplicant(app)}
            onScheduleInterview={(app) => {
              // First change status to Interview, then open scheduler
              handleSelectApp(app);
              handleStatusChange(app.id, "Interview").then(() => {
                setShowScheduler(true);
              }).catch(() => {
                // If status change fails, don't open scheduler
              });
            }}
            selectedAppId={selectedApp?.id}
            changingStatusId={changingStatus}
          />
        ) : (
          /* List View */
          filteredApps.length > 0 ? (
            <div className="space-y-2 lg:space-y-3">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  onClick={() => handleSelectApp(app)}
                  className={`bg-white rounded-xl p-3 lg:p-4 shadow-sm border cursor-pointer transition-all hover:shadow-md ${
                    selectedApp?.id === app.id
                      ? "border-blue-500 ring-2 ring-blue-100"
                      : "border-gray-100"
                  }`}
                >
                  <div className="flex items-center gap-3 lg:gap-4">
                    <div className="relative">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm lg:text-base">
                        {app.candidateName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                      </div>
                      {/* Unviewed indicator - blue dot */}
                      {!app.viewedAt && (
                        <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm lg:text-base text-gray-900 truncate">
                          {app.candidateName}
                        </h3>
                        {app.referred && (
                          <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">
                            Referred
                          </span>
                        )}
                        {!app.viewedAt && (
                          <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                            New
                          </span>
                        )}
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            statusColors[app.status]
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs lg:text-sm text-gray-500 truncate">{app.jobTitle}</p>
                      <div className="flex items-center gap-2 lg:gap-4 mt-1 flex-wrap">
                        <span className="text-xs text-gray-400 flex items-center gap-1 hidden sm:flex">
                          <Mail className="w-3 h-3" />
                          {app.email}
                        </span>
                        <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {app.department}
                        </span>
                        {/* Show interview count */}
                        {app.interviews && app.interviews.length > 0 && (
                          <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <Video className="w-3 h-3" />
                            {app.interviews.filter(i => i.status === "Completed").length}/{app.interviews.length} rounds
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Quick Actions - Move forward or reject */}
                    <div className="flex items-center gap-1">
                      {app.status === "New" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(app.id, "Reviewing");
                          }}
                          className="px-2 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-xs font-medium"
                          title="Start Reviewing"
                        >
                          Review
                        </button>
                      )}
                      {app.status === "Reviewing" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(app.id, "Shortlisted");
                          }}
                          className="px-2 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors text-xs font-medium"
                          title="Shortlist"
                        >
                          Shortlist
                        </button>
                      )}
                      {app.status === "Shortlisted" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(app.id, "Interview");
                          }}
                          className="px-2 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-xs font-medium"
                          title="Move to Interview"
                        >
                          Interview
                        </button>
                      )}
                      {app.status !== "Rejected" && app.status !== "Hired" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            rejectApplicant(app);
                          }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Reject & email candidate"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-gray-400">
                        {app.createdAt.toLocaleDateString()}
                      </p>
                      <div className="relative mt-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setStatusMenuOpen(statusMenuOpen === app.id ? null : app.id);
                          }}
                          className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                        >
                          Change Status
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        {statusMenuOpen === app.id && (
                          <div className="absolute right-0 top-8 bg-white rounded-xl shadow-lg border border-gray-100 py-2 w-40 z-10">
                            {APPLICATION_STATUSES.map((status) => (
                              <button
                                key={status}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(app.id, status);
                                }}
                                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                  app.status === status
                                    ? "text-blue-600 font-medium"
                                    : "text-gray-700"
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <ChevronDown className="w-5 h-5 text-gray-400 sm:hidden" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl lg:rounded-2xl p-8 lg:p-12 text-center shadow-sm border border-gray-100">
              <Users className="w-10 h-10 lg:w-12 lg:h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-base lg:text-lg font-semibold text-gray-900 mb-2">
                No applications found
              </h3>
              <p className="text-sm lg:text-base text-gray-500">
                {searchQuery || filterDept !== "all" || filterStatus !== "all"
                  ? "Try adjusting your filters"
                  : "Applications will appear here when candidates apply"}
              </p>
            </div>
          )
        )}
      </div>

      {/* Application Detail Panel - Mobile Modal / Desktop Sidebar */}
      {selectedApp && (
        <>
          {/* Mobile Overlay */}
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setSelectedApp(null)}
          />

          {/* Panel */}
          <div className="fixed lg:relative inset-x-0 bottom-0 lg:inset-auto lg:w-96 lg:flex-shrink-0 bg-white rounded-t-2xl lg:rounded-2xl shadow-lg lg:shadow-sm border border-gray-100 h-[85vh] lg:h-fit z-50 lg:sticky lg:top-8 overflow-y-auto">
            <div className="p-4 lg:p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium px-3 py-1 rounded-full ${
                      statusColors[selectedApp.status]
                    }`}
                  >
                    {selectedApp.status}
                  </span>
                  {selectedApp.referred && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-teal-100 text-teal-700">
                      Referred
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDelete(selectedApp.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setSelectedApp(null)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3 lg:gap-4">
                <div className="w-14 h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-lg lg:text-xl font-semibold">
                  {selectedApp.candidateName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <h2 className="text-lg lg:text-xl font-bold text-gray-900">
                    {selectedApp.candidateName}
                  </h2>
                  <p className="text-sm lg:text-base text-gray-500">{selectedApp.jobTitle}</p>
                </div>
              </div>
            </div>

            <div className="p-4 lg:p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Email</p>
                <a
                  href={`mailto:${selectedApp.email}`}
                  className="flex items-center gap-2 text-blue-600 hover:underline text-sm lg:text-base"
                >
                  <Mail className="w-4 h-4" />
                  {selectedApp.email}
                </a>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Phone</p>
                <a
                  href={`tel:${selectedApp.phone}`}
                  className="flex items-center gap-2 text-gray-900 text-sm lg:text-base"
                >
                  <Phone className="w-4 h-4" />
                  {selectedApp.phone}
                </a>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Department</p>
                <p className="text-gray-900 text-sm lg:text-base">{selectedApp.department}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Applied On</p>
                <p className="text-gray-900 text-sm lg:text-base">
                  {selectedApp.createdAt.toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  })}
                </p>
              </div>

              {(selectedApp.resumeUrl || selectedApp.resumeLink) && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Resume</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowResumePreview(true)}
                      className="flex-1 flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-3 rounded-xl hover:bg-blue-100 transition-colors"
                    >
                      <FileText className="w-5 h-5" />
                      <span className="font-medium">View Resume</span>
                    </button>
                    <a
                      href={selectedApp.resumeUrl || selectedApp.resumeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in new tab"
                      className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              )}

              {/* AI Analysis: summary + skill match */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-500">AI Analysis</p>
                  <button
                    onClick={handleAnalyze}
                    disabled={aiLoading}
                    className="flex items-center gap-1.5 text-sm font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    {aiAnalysis[selectedApp.id] ? "Regenerate" : "AI Summary"}
                  </button>
                </div>

                {(() => {
                  const result = aiAnalysis[selectedApp.id];
                  if (aiLoading && !result) {
                    return (
                      <div className="bg-purple-50 rounded-xl p-4 text-sm text-purple-700 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing resume with AI...
                      </div>
                    );
                  }
                  if (!result) {
                    return (
                      <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-500">
                        Click <span className="font-medium text-purple-600">AI Summary</span> to generate a resume summary and skill-match score.
                      </div>
                    );
                  }
                  const pct = Math.max(0, Math.min(100, result.matchPercentage ?? 0));
                  const barColor = pct >= 70 ? "bg-green-500" : pct >= 40 ? "bg-yellow-500" : "bg-red-500";
                  return (
                    <div className="space-y-3">
                      {/* Skill match */}
                      <div className="bg-white border border-gray-100 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                            <Target className="w-4 h-4 text-gray-500" />
                            Skill Match
                          </span>
                          <span className="text-sm font-bold text-gray-900">{pct}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-full ${barColor} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                        {result.matchedSkills?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {result.matchedSkills.map((s) => (
                              <span key={s} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                        {result.missingSkills?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {result.missingSkills.map((s) => (
                              <span key={s} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full line-through">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Summary */}
                      <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-purple-700 uppercase tracking-wide mb-2">
                          <Sparkles className="w-3.5 h-3.5" />
                          AI Summary
                        </p>
                        <p className="text-sm text-gray-700 whitespace-pre-line">{result.summary}</p>
                        {!result.usedResume && (
                          <p className="text-xs text-amber-600 mt-2">
                            Note: resume file couldn&apos;t be read; summary is based on application details only.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {selectedApp.coverLetter && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Cover Letter</p>
                  <p className="text-gray-700 text-sm bg-gray-50 p-4 rounded-xl">
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

              {/* Interview Rounds Section - Show for Interview, Offered, and Hired statuses */}
              {(selectedApp.status === "Interview" || selectedApp.status === "Offered" || selectedApp.status === "Hired" || (selectedApp.interviews && selectedApp.interviews.length > 0)) && (
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-gray-700">Interview Rounds</p>
                    {selectedApp.status === "Interview" && (
                      <button
                        onClick={() => setShowScheduler(true)}
                        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Calendar className="w-4 h-4" />
                        + Add Round
                      </button>
                    )}
                  </div>

                  {/* Existing Interviews */}
                  {selectedApp.interviews && selectedApp.interviews.length > 0 ? (
                    <div className="space-y-2">
                      {selectedApp.interviews.map((interview) => (
                        <div
                          key={interview.id}
                          className={`p-3 rounded-xl border ${
                            interview.status === "Scheduled"
                              ? "bg-blue-50 border-blue-200"
                              : interview.status === "Completed"
                              ? "bg-green-50 border-green-200"
                              : "bg-gray-50 border-gray-200"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-gray-900 text-sm">
                                Round {interview.roundNumber}: {interview.roundName}
                              </p>
                              <p className="text-xs text-gray-600 mt-0.5">
                                {interview.scheduledAt.toLocaleDateString("en-US", {
                                  weekday: "short",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Interviewer{interview.interviewers && interview.interviewers.length > 1 ? 's' : ''}: {
                                  interview.interviewers && interview.interviewers.length > 0
                                    ? interview.interviewers.map(i => i.name).join(", ")
                                    : interview.interviewerName || "Not assigned"
                                }
                              </p>
                            </div>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                interview.status === "Scheduled"
                                  ? "bg-blue-100 text-blue-700"
                                  : interview.status === "Completed"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {interview.status}
                            </span>
                          </div>

                          {/* Interview Actions */}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {interview.meetingLink && interview.status === "Scheduled" && (
                              <a
                                href={interview.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs bg-blue-600 text-white px-2 py-1 rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                <Video className="w-3 h-3" />
                                Join Meet
                              </a>
                            )}
                            {!interview.meetingLink && interview.status === "Scheduled" && (
                              <span className="text-xs text-gray-500 italic">No meeting link</span>
                            )}
                            {interview.status === "Scheduled" && (
                              <button
                                onClick={() => handleMarkInterviewComplete(interview)}
                                className="flex items-center gap-1 text-xs bg-green-600 text-white px-2 py-1 rounded-lg hover:bg-green-700 transition-colors"
                              >
                                <Check className="w-3 h-3" />
                                Mark Complete
                              </button>
                            )}
                            {interview.status === "Completed" && !interview.feedbackSubmitted && (
                              <button
                                onClick={() => {
                                  setSelectedInterview(interview);
                                  setShowFeedbackForm(true);
                                }}
                                className="flex items-center gap-1 text-xs bg-purple-600 text-white px-2 py-1 rounded-lg hover:bg-purple-700 transition-colors"
                              >
                                <MessageSquare className="w-3 h-3" />
                                Add Feedback
                              </button>
                            )}
                            {interview.feedbackSubmitted && interview.feedback && (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {interview.feedback.decision && (
                                  <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                                    interview.feedback.decision === "Selected"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-red-100 text-red-700"
                                  }`}>
                                    {interview.feedback.decision === "Selected"
                                      ? <CheckCircle className="w-3 h-3" />
                                      : <XCircle className="w-3 h-3" />}
                                    {interview.feedback.decision}
                                  </span>
                                )}
                                {interview.feedback.recommendation && (
                                  <span className="text-xs text-gray-500">
                                    {interview.feedback.recommendation}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 bg-gray-50 rounded-xl">
                      <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">No interviews scheduled yet</p>
                      {selectedApp.status === "Interview" && (
                        <button
                          onClick={() => setShowScheduler(true)}
                          className="mt-2 text-sm text-blue-600 hover:underline"
                        >
                          Schedule first interview
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Quick Actions - Simplified Pipeline Flow */}
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <p className="text-sm text-gray-500 mb-2">Move to Next Stage</p>
                <div className="space-y-2">
                  {/* Show next logical step based on current status */}
                  {selectedApp.status === "New" && (
                    <button
                      onClick={() => handleStatusChange(selectedApp.id, "Reviewing")}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      <Star className="w-4 h-4" />
                      Start Reviewing
                    </button>
                  )}
                  {selectedApp.status === "Reviewing" && (
                    <button
                      onClick={() => handleStatusChange(selectedApp.id, "Shortlisted")}
                      className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-3 rounded-xl hover:bg-purple-700 transition-colors text-sm font-medium"
                    >
                      <Star className="w-4 h-4" />
                      Shortlist Candidate
                    </button>
                  )}
                  {selectedApp.status === "Shortlisted" && (
                    <button
                      onClick={() => {
                        // First change status to Interview, then open scheduler
                        handleStatusChange(selectedApp.id, "Interview").then(() => {
                          setShowScheduler(true);
                        });
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-3 rounded-xl hover:bg-indigo-700 transition-colors text-sm font-medium"
                    >
                      <Calendar className="w-4 h-4" />
                      Schedule Interview (Google Meet)
                    </button>
                  )}
                  {selectedApp.status === "Interview" && (
                    <>
                      <button
                        onClick={() => setShowScheduler(true)}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        <Calendar className="w-4 h-4" />
                        Schedule Next Interview Round
                      </button>
                      <button
                        onClick={() => handleStatusChange(selectedApp.id, "Offered")}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2.5 rounded-xl hover:bg-emerald-100 transition-colors text-sm font-medium border border-emerald-200"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Make Offer
                      </button>
                    </>
                  )}
                  {selectedApp.status === "Offered" && (
                    <button
                      onClick={() => handleStatusChange(selectedApp.id, "Hired")}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark as Hired
                    </button>
                  )}

                  {/* Reject option (always available except for Hired) */}
                  {selectedApp.status !== "Hired" && selectedApp.status !== "Rejected" && (
                    <button
                      onClick={handleReject}
                      disabled={rejecting}
                      className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2.5 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium border border-red-200 disabled:opacity-50"
                    >
                      {rejecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                      {rejecting ? "Rejecting & emailing..." : "Reject Candidate"}
                    </button>
                  )}

                  {/* Hired status - show completion message */}
                  {selectedApp.status === "Hired" && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                      <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <p className="text-green-700 font-medium">Candidate Hired!</p>
                      <p className="text-sm text-green-600 mt-1">Process completed successfully</p>
                    </div>
                  )}

                  {/* Rejected status - show restore option */}
                  {selectedApp.status === "Rejected" && (
                    <button
                      onClick={() => handleStatusChange(selectedApp.id, "Reviewing")}
                      className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      Restore to Pipeline
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Floating Resume Preview */}
      {showResumePreview && selectedApp && (selectedApp.resumeUrl || selectedApp.resumeLink) && (
        <ResumePreviewModal
          url={(selectedApp.resumeUrl || selectedApp.resumeLink) as string}
          candidateName={selectedApp.candidateName}
          onClose={() => setShowResumePreview(false)}
        />
      )}

      {/* Interview Scheduler Modal */}
      {showScheduler && selectedApp && (
        <InterviewScheduler
          application={selectedApp}
          onClose={() => setShowScheduler(false)}
          onSchedule={handleScheduleInterview}
        />
      )}

      {/* Feedback Form Modal */}
      {showFeedbackForm && selectedApp && selectedInterview && (
        <FeedbackForm
          interview={selectedInterview}
          candidateName={selectedApp.candidateName}
          onClose={() => {
            setShowFeedbackForm(false);
            setSelectedInterview(null);
          }}
          onSubmit={handleSubmitFeedback}
        />
      )}

      {/* Add Candidate (Referral) Modal */}
      {showAddCandidate && (
        <AddCandidateModal onClose={() => setShowAddCandidate(false)} />
      )}
    </div>
  );
}

// Convert a Google Drive "view" link into an embeddable preview URL
function toEmbedUrl(url: string): string {
  const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
  return url;
}

// Floating resume preview overlay
function ResumePreviewModal({
  url,
  candidateName,
  onClose
}: {
  url: string;
  candidateName: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-4xl h-[88vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <h3 className="font-semibold text-gray-900 truncate">{candidateName} — Resume</h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in new tab"
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Open in new tab</span>
            </a>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <iframe
          src={toEmbedUrl(url)}
          title="Resume preview"
          className="flex-1 w-full"
        />
      </div>
    </div>
  );
}
