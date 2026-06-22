"use client";

import { Application, ApplicationStatus } from "@/types";
import {
  User,
  Mail,
  Phone,
  Calendar,
  ChevronRight,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Video,
  Briefcase,
  GraduationCap,
  ArrowRight
} from "lucide-react";

interface CandidatePipelineProps {
  applications: Application[];
  onSelectApplication: (app: Application) => void;
  onStatusChange: (appId: string, status: ApplicationStatus) => void;
  onReject?: (app: Application) => void;
  onScheduleInterview?: (app: Application) => void;
  selectedAppId?: string;
  changingStatusId?: string | null;
}

// Pipeline stages in order
const PIPELINE_STAGES: { status: ApplicationStatus; label: string; color: string; bgColor: string; icon: React.ReactNode }[] = [
  { status: "New", label: "New", color: "text-yellow-700", bgColor: "bg-yellow-50 border-yellow-200", icon: <Clock className="w-4 h-4" /> },
  { status: "Reviewing", label: "Reviewing", color: "text-blue-700", bgColor: "bg-blue-50 border-blue-200", icon: <Briefcase className="w-4 h-4" /> },
  { status: "Shortlisted", label: "Shortlisted", color: "text-purple-700", bgColor: "bg-purple-50 border-purple-200", icon: <Star className="w-4 h-4" /> },
  { status: "Interview", label: "Interview", color: "text-indigo-700", bgColor: "bg-indigo-50 border-indigo-200", icon: <Video className="w-4 h-4" /> },
  { status: "Offered", label: "Offered", color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200", icon: <GraduationCap className="w-4 h-4" /> },
  { status: "Hired", label: "Hired", color: "text-green-700", bgColor: "bg-green-50 border-green-200", icon: <CheckCircle className="w-4 h-4" /> },
];

export default function CandidatePipeline({
  applications,
  onSelectApplication,
  onStatusChange,
  onReject,
  onScheduleInterview,
  selectedAppId,
  changingStatusId
}: CandidatePipelineProps) {
  // Get next stage for a given status
  const getNextStage = (currentStatus: ApplicationStatus): ApplicationStatus | null => {
    const currentIndex = PIPELINE_STAGES.findIndex(s => s.status === currentStatus);
    if (currentIndex === -1 || currentIndex === PIPELINE_STAGES.length - 1) return null;
    return PIPELINE_STAGES[currentIndex + 1].status;
  };

  // Get applications grouped by stage
  const getApplicationsByStage = (status: ApplicationStatus) => {
    return applications.filter(app => app.status === status);
  };

  // Count rejected applications
  const rejectedCount = applications.filter(a => a.status === "Rejected").length;

  return (
    <div className="space-y-4">
      {/* Pipeline Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Candidate Pipeline</h2>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Total: {applications.length}</span>
          {rejectedCount > 0 && (
            <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded-full text-xs">
              {rejectedCount} Rejected
            </span>
          )}
        </div>
      </div>

      {/* Pipeline Flow Visual */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {PIPELINE_STAGES.map((stage, index) => {
          const count = getApplicationsByStage(stage.status).length;
          return (
            <div key={stage.status} className="flex items-center">
              <div className={`px-3 py-1.5 rounded-lg ${stage.bgColor} border flex items-center gap-2 min-w-fit`}>
                <span className={stage.color}>{stage.icon}</span>
                <span className={`text-sm font-medium ${stage.color}`}>{stage.label}</span>
                <span className={`text-xs font-bold ${stage.color} bg-white/50 px-1.5 py-0.5 rounded`}>
                  {count}
                </span>
              </div>
              {index < PIPELINE_STAGES.length - 1 && (
                <ArrowRight className="w-4 h-4 text-gray-300 mx-1 flex-shrink-0" />
              )}
            </div>
          );
        })}
      </div>

      {/* Candidates by Stage */}
      <div className="space-y-4">
        {PIPELINE_STAGES.map(stage => {
          const stageApps = getApplicationsByStage(stage.status);
          if (stageApps.length === 0) return null;

          return (
            <div key={stage.status} className={`rounded-xl border ${stage.bgColor} p-4`}>
              <div className="flex items-center gap-2 mb-3">
                <span className={stage.color}>{stage.icon}</span>
                <h3 className={`font-semibold ${stage.color}`}>{stage.label}</h3>
                <span className={`text-xs font-bold ${stage.color} bg-white/70 px-2 py-0.5 rounded-full`}>
                  {stageApps.length}
                </span>
              </div>

              <div className="space-y-2">
                {stageApps.map(app => {
                  const nextStage = getNextStage(app.status);
                  const interviewCount = app.interviews?.length || 0;
                  const completedInterviews = app.interviews?.filter(i => i.status === "Completed").length || 0;
                  // Latest round decision (Selected / Rejected) from interview feedback
                  const latestDecision = app.interviews
                    ?.filter(i => i.feedback?.decision)
                    .slice(-1)[0]?.feedback?.decision;

                  return (
                    <div
                      key={app.id}
                      onClick={() => onSelectApplication(app)}
                      className={`bg-white rounded-xl p-3 border cursor-pointer transition-all hover:shadow-md ${
                        selectedAppId === app.id
                          ? "border-blue-500 ring-2 ring-blue-100"
                          : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className="relative">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                            {app.candidateName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                          </div>
                          {!app.viewedAt && (
                            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900 text-sm truncate">
                              {app.candidateName}
                            </h4>
                            {app.referred && (
                              <span className="text-xs bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded">
                                Referred
                              </span>
                            )}
                            {!app.viewedAt && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                                New
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 truncate">{app.jobTitle}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                              {app.department}
                            </span>
                            {/* Interview progress indicator */}
                            {app.status === "Interview" && interviewCount > 0 && (
                              <span className="text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                                <Video className="w-3 h-3" />
                                {completedInterviews}/{interviewCount} rounds
                              </span>
                            )}
                            {latestDecision && (
                              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                                latestDecision === "Selected"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}>
                                {latestDecision}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          {/* Loading indicator when status is changing */}
                          {changingStatusId === app.id ? (
                            <div className="flex items-center gap-1 px-2 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-medium">
                              <div className="w-3 h-3 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                              Updating...
                            </div>
                          ) : (
                            <>
                              {/* Move to next stage button */}
                              {nextStage && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // If moving to Interview stage, open scheduler directly
                                    if (nextStage === "Interview" && onScheduleInterview) {
                                      onScheduleInterview(app);
                                    } else {
                                      onStatusChange(app.id, nextStage);
                                    }
                                  }}
                                  className="flex items-center gap-1 px-2 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-xs font-medium"
                                  title={nextStage === "Interview" ? "Schedule Interview" : `Move to ${nextStage}`}
                                >
                                  <ChevronRight className="w-3 h-3" />
                                  {nextStage === "Interview" ? "Schedule" : nextStage}
                                </button>
                              )}
                              {/* Reject button - sends rejection email */}
                              {app.status !== "Hired" && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onReject) {
                                      onReject(app);
                                    } else {
                                      onStatusChange(app.id, "Rejected");
                                    }
                                  }}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Reject & email candidate"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Rejected Section */}
        {rejectedCount > 0 && (
          <div className="rounded-xl border bg-red-50 border-red-200 p-4">
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="w-4 h-4 text-red-600" />
              <h3 className="font-semibold text-red-700">Rejected</h3>
              <span className="text-xs font-bold text-red-700 bg-white/70 px-2 py-0.5 rounded-full">
                {rejectedCount}
              </span>
            </div>

            <div className="space-y-2">
              {applications
                .filter(app => app.status === "Rejected")
                .map(app => (
                  <div
                    key={app.id}
                    onClick={() => onSelectApplication(app)}
                    className={`bg-white rounded-xl p-3 border cursor-pointer transition-all hover:shadow-md opacity-60 ${
                      selectedAppId === app.id
                        ? "border-red-500 ring-2 ring-red-100"
                        : "border-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {app.candidateName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 text-sm truncate">
                          {app.candidateName}
                        </h4>
                        <p className="text-xs text-gray-500 truncate">{app.jobTitle}</p>
                      </div>
                      {/* Restore button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange(app.id, "Reviewing");
                        }}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Restore
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
