"use client";

import { useEffect, useState } from "react";
import {
  subscribeToApplications,
  updateApplicationStatus,
  deleteApplication
} from "@/lib/firestore";
import { Application, ApplicationStatus } from "@/types";
import toast from "react-hot-toast";
import {
  Star,
  Mail,
  Phone,
  FileText,
  ExternalLink,
  Trash2,
  CheckCircle,
  XCircle,
  Calendar,
  Briefcase
} from "lucide-react";

const statusColors: Record<ApplicationStatus, string> = {
  New: "bg-yellow-100 text-yellow-700",
  Reviewing: "bg-blue-100 text-blue-700",
  Shortlisted: "bg-purple-100 text-purple-700",
  Interview: "bg-indigo-100 text-indigo-700",
  Offered: "bg-green-100 text-green-700",
  Hired: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700"
};

export default function ShortlistedPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 100);
    const unsub = subscribeToApplications((data) => {
      // Filter only shortlisted, interview, offered, and hired applications
      const filtered = data.filter(
        (app) => ["Shortlisted", "Interview", "Offered", "Hired"].includes(app.status)
      );
      setApplications(filtered);
    });
    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);

  const handleStatusChange = async (appId: string, status: ApplicationStatus) => {
    try {
      await updateApplicationStatus(appId, status);
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      toast.error("Failed to update status");
      console.error(error);
    }
  };

  const handleDelete = async (appId: string) => {
    if (!confirm("Are you sure you want to delete this application?")) return;
    try {
      await deleteApplication(appId);
      toast.success("Application deleted");
      setSelectedApp(null);
    } catch (error) {
      toast.error("Failed to delete application");
      console.error(error);
    }
  };

  // Group by status
  const shortlisted = applications.filter(a => a.status === "Shortlisted");
  const interview = applications.filter(a => a.status === "Interview");
  const offered = applications.filter(a => a.status === "Offered");
  const hired = applications.filter(a => a.status === "Hired");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const ApplicationCard = ({ app }: { app: Application }) => (
    <div
      onClick={() => setSelectedApp(app)}
      className={`bg-white rounded-xl p-4 shadow-sm border cursor-pointer transition-all hover:shadow-md ${
        selectedApp?.id === app.id
          ? "border-purple-500 ring-2 ring-purple-100"
          : "border-gray-100"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
          {app.candidateName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm text-gray-900 truncate">
            {app.candidateName}
          </h3>
          <p className="text-xs text-gray-500 truncate">{app.jobTitle}</p>
        </div>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[app.status]}`}
        >
          {app.status}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); handleStatusChange(app.id, "Interview"); }}
          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-xs font-medium"
        >
          <Calendar className="w-3 h-3" />
          Interview
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleStatusChange(app.id, "Hired"); }}
          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-xs font-medium"
        >
          <CheckCircle className="w-3 h-3" />
          Hire
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleStatusChange(app.id, "Rejected"); }}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <XCircle className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 min-w-0">
      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="mb-4 lg:mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <Star className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Shortlisted Candidates</h1>
              <p className="text-sm lg:text-base text-gray-500">Track candidates through your hiring pipeline</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 lg:gap-4 mb-4 lg:mb-6">
          <div className="bg-purple-50 rounded-xl p-3 lg:p-4 border border-purple-100">
            <p className="text-xl lg:text-2xl font-bold text-gray-900">{shortlisted.length}</p>
            <p className="text-xs lg:text-sm text-gray-600">Shortlisted</p>
          </div>
          <div className="bg-indigo-50 rounded-xl p-3 lg:p-4 border border-indigo-100">
            <p className="text-xl lg:text-2xl font-bold text-gray-900">{interview.length}</p>
            <p className="text-xs lg:text-sm text-gray-600">Interview</p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-3 lg:p-4 border border-yellow-100">
            <p className="text-xl lg:text-2xl font-bold text-gray-900">{offered.length}</p>
            <p className="text-xs lg:text-sm text-gray-600">Offered</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3 lg:p-4 border border-green-100">
            <p className="text-xl lg:text-2xl font-bold text-gray-900">{hired.length}</p>
            <p className="text-xs lg:text-sm text-gray-600">Hired</p>
          </div>
        </div>

        {/* Kanban-style sections */}
        <div className="space-y-6">
          {/* Shortlisted */}
          {shortlisted.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-purple-700 mb-3 flex items-center gap-2">
                <Star className="w-4 h-4" />
                Shortlisted ({shortlisted.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {shortlisted.map((app) => (
                  <ApplicationCard key={app.id} app={app} />
                ))}
              </div>
            </div>
          )}

          {/* Interview */}
          {interview.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-indigo-700 mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Interview Scheduled ({interview.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {interview.map((app) => (
                  <ApplicationCard key={app.id} app={app} />
                ))}
              </div>
            </div>
          )}

          {/* Offered */}
          {offered.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-yellow-700 mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Offer Extended ({offered.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {offered.map((app) => (
                  <ApplicationCard key={app.id} app={app} />
                ))}
              </div>
            </div>
          )}

          {/* Hired */}
          {hired.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-green-700 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Hired ({hired.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {hired.map((app) => (
                  <ApplicationCard key={app.id} app={app} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {applications.length === 0 && (
          <div className="bg-white rounded-xl lg:rounded-2xl p-8 lg:p-12 text-center shadow-sm border border-gray-100">
            <Star className="w-10 h-10 lg:w-12 lg:h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 mb-2">
              No shortlisted candidates
            </h3>
            <p className="text-sm lg:text-base text-gray-500">
              Shortlist candidates from the Applications page to see them here
            </p>
          </div>
        )}
      </div>

      {/* Application Detail Panel */}
      {selectedApp && (
        <>
          {/* Mobile Overlay */}
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setSelectedApp(null)}
          />

          {/* Panel */}
          <div className="fixed lg:relative inset-x-0 bottom-0 lg:inset-auto lg:w-96 bg-white rounded-t-2xl lg:rounded-2xl shadow-lg lg:shadow-sm border border-gray-100 h-[85vh] lg:h-fit z-50 lg:sticky lg:top-8 overflow-y-auto">
            <div className="p-4 lg:p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-sm font-medium px-3 py-1 rounded-full ${statusColors[selectedApp.status]}`}
                >
                  {selectedApp.status}
                </span>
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
                <div className="w-14 h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-lg lg:text-xl font-semibold">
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
                  <a
                    href={selectedApp.resumeUrl || selectedApp.resumeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-purple-50 text-purple-600 px-4 py-3 rounded-xl hover:bg-purple-100 transition-colors"
                  >
                    <FileText className="w-5 h-5" />
                    <span className="font-medium">View Resume</span>
                    <ExternalLink className="w-4 h-4 ml-auto" />
                  </a>
                </div>
              )}

              {selectedApp.coverLetter && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Cover Letter</p>
                  <p className="text-gray-700 text-sm bg-gray-50 p-4 rounded-xl">
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

              {/* Pipeline Actions */}
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <p className="text-sm text-gray-500 mb-2">Move in Pipeline</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleStatusChange(selectedApp.id, "Interview")}
                    className="flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 px-3 lg:px-4 py-2.5 rounded-xl hover:bg-indigo-100 transition-colors text-sm font-medium"
                  >
                    <Calendar className="w-4 h-4" />
                    Interview
                  </button>
                  <button
                    onClick={() => handleStatusChange(selectedApp.id, "Offered")}
                    className="flex items-center justify-center gap-2 bg-yellow-50 text-yellow-600 px-3 lg:px-4 py-2.5 rounded-xl hover:bg-yellow-100 transition-colors text-sm font-medium"
                  >
                    <Briefcase className="w-4 h-4" />
                    Offer
                  </button>
                  <button
                    onClick={() => handleStatusChange(selectedApp.id, "Hired")}
                    className="flex items-center justify-center gap-2 bg-green-50 text-green-600 px-3 lg:px-4 py-2.5 rounded-xl hover:bg-green-100 transition-colors text-sm font-medium"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Hire
                  </button>
                  <button
                    onClick={() => handleStatusChange(selectedApp.id, "Rejected")}
                    className="flex items-center justify-center gap-2 bg-red-50 text-red-600 px-3 lg:px-4 py-2.5 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
