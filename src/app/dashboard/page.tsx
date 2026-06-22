"use client";

import { useEffect, useState, useTransition } from "react";
import { subscribeToJobs, subscribeToApplications } from "@/lib/firestore";
import { Job, Application, DEPARTMENTS } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Briefcase, Users, CheckCircle, Clock, TrendingUp, Video, ArrowRight, CalendarClock } from "lucide-react";
import Link from "next/link";
import { DashboardSkeleton } from "@/components/Skeleton";

// Work out where a candidate sits in the interview process (for the dashboard pipeline)
type InterviewStage = {
  title: string;
  detail: string;
  cls: string;
  group: "first" | "next";
};

function getInterviewStage(app: Application): InterviewStage {
  const rounds = [...(app.interviews || [])].sort((a, b) => a.roundNumber - b.roundNumber);
  const latest = rounds[rounds.length - 1];

  // Shortlisted, or moved to Interview but no round scheduled yet → first interview pending
  if (app.status === "Shortlisted" || rounds.length === 0) {
    return {
      title: "Awaiting 1st interview",
      detail: "Not scheduled yet",
      cls: "bg-purple-100 text-purple-700",
      group: "first"
    };
  }

  // Latest round is booked but hasn't happened yet
  if (latest.status === "Scheduled") {
    return {
      title: `Round ${latest.roundNumber} scheduled`,
      detail: latest.scheduledAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      cls: "bg-blue-100 text-blue-700",
      group: "next"
    };
  }

  // Latest round done — cleared and waiting for the next round to be set up
  if (latest.status === "Completed") {
    if (latest.feedback?.decision === "Selected") {
      return {
        title: `Cleared Round ${latest.roundNumber}`,
        detail: `Awaiting Round ${latest.roundNumber + 1} scheduling`,
        cls: "bg-amber-100 text-amber-700",
        group: "next"
      };
    }
    return {
      title: `Round ${latest.roundNumber} completed`,
      detail: "Awaiting feedback",
      cls: "bg-gray-100 text-gray-700",
      group: "next"
    };
  }

  return { title: app.status, detail: "", cls: "bg-gray-100 text-gray-700", group: "next" };
}

// Get time-based greeting
function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

// Get first name from full name
function getFirstName(displayName: string | null): string {
  if (!displayName) return "there";
  return displayName.split(" ")[0];
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState(getGreeting());

  // Update greeting periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setGreeting(getGreeting());
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Set loading false immediately to show UI fast
    const timer = setTimeout(() => setLoading(false), 100);

    const unsubJobs = subscribeToJobs((data) => {
      setJobs(data);
    });

    const unsubApps = subscribeToApplications((data) => {
      setApplications(data);
    });

    return () => {
      clearTimeout(timer);
      unsubJobs();
      unsubApps();
    };
  }, []);

  const activeJobs = jobs.filter((j) => j.isActive).length;
  const newApplications = applications.filter((a) => a.status === "New").length;
  const totalApplications = applications.length;

  // Applications by department
  const appsByDept = DEPARTMENTS.map((dept) => ({
    name: dept,
    count: applications.filter((a) => a.department === dept).length
  })).filter((d) => d.count > 0);

  // Recent applications
  const recentApps = applications.slice(0, 5);

  // Candidates currently in the interview process
  const pipelineRows = applications
    .filter((a) => a.status === "Shortlisted" || a.status === "Interview")
    .map((app) => ({ app, stage: getInterviewStage(app) }));
  const awaitingFirst = pipelineRows.filter((r) => r.stage.group === "first");
  const awaitingNext = pipelineRows.filter((r) => r.stage.group === "next");

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
          {greeting}, {getFirstName(user?.displayName || null)}!
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening with your recruitment today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6 mb-6 lg:mb-8">
        <div className="bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2 lg:mb-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-blue-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <Briefcase className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
            </div>
            <span className="text-xs lg:text-sm text-green-600 font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3 lg:w-4 lg:h-4" />
              Active
            </span>
          </div>
          <p className="text-2xl lg:text-3xl font-bold text-gray-900">{activeJobs}</p>
          <p className="text-gray-500 text-xs lg:text-sm">Active Job Postings</p>
        </div>

        <div className="bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2 lg:mb-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-purple-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 lg:w-6 lg:h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl lg:text-3xl font-bold text-gray-900">{totalApplications}</p>
          <p className="text-gray-500 text-xs lg:text-sm">Total Applications</p>
        </div>

        <div className="bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2 lg:mb-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-yellow-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 lg:w-6 lg:h-6 text-yellow-600" />
            </div>
            {newApplications > 0 && (
              <span className="bg-yellow-100 text-yellow-700 text-xs font-medium px-2 py-1 rounded-full">
                New
              </span>
            )}
          </div>
          <p className="text-2xl lg:text-3xl font-bold text-gray-900">{newApplications}</p>
          <p className="text-gray-500 text-xs lg:text-sm">Pending Review</p>
        </div>

        <div className="bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2 lg:mb-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-green-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 lg:w-6 lg:h-6 text-green-600" />
            </div>
          </div>
          <p className="text-2xl lg:text-3xl font-bold text-gray-900">{jobs.length}</p>
          <p className="text-gray-500 text-xs lg:text-sm">Total Jobs Created</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Applications by Department */}
        <div className="bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <h2 className="text-base lg:text-lg font-semibold text-gray-900 mb-3 lg:mb-4">
            Applications by Department
          </h2>
          {appsByDept.length > 0 ? (
            <div className="space-y-4">
              {appsByDept.map((dept) => (
                <div key={dept.name} className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {dept.name}
                      </span>
                      <span className="text-sm text-gray-500">{dept.count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(dept.count / totalApplications) * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No applications yet
            </p>
          )}
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-3 lg:mb-4">
            <h2 className="text-base lg:text-lg font-semibold text-gray-900">
              Recent Applications
            </h2>
            <Link
              href="/dashboard/applications"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          {recentApps.length > 0 ? (
            <div className="space-y-4">
              {recentApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="text-gray-600 font-medium">
                      {app.candidateName[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {app.candidateName}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {app.jobTitle}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${
                      app.status === "New"
                        ? "bg-yellow-100 text-yellow-700"
                        : app.status === "Shortlisted"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No applications yet
            </p>
          )}
        </div>
      </div>

      {/* Interview Pipeline */}
      <div className="mt-4 lg:mt-6 bg-white rounded-xl lg:rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base lg:text-lg font-semibold text-gray-900">Interview Pipeline</h2>
          </div>
          <Link
            href="/dashboard/applications"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            View all
          </Link>
        </div>

        {pipelineRows.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No candidates in the interview process yet
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Awaiting first interview */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CalendarClock className="w-4 h-4 text-purple-600" />
                <h3 className="text-sm font-semibold text-gray-700">Awaiting First Interview</h3>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                  {awaitingFirst.length}
                </span>
              </div>
              {awaitingFirst.length > 0 ? (
                <div className="space-y-2">
                  {awaitingFirst.map(({ app, stage }) => (
                    <PipelineRow key={app.id} app={app} stage={stage} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-3">None pending</p>
              )}
            </div>

            {/* In interview process / next round */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ArrowRight className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-semibold text-gray-700">In Interview Process</h3>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  {awaitingNext.length}
                </span>
              </div>
              {awaitingNext.length > 0 ? (
                <div className="space-y-2">
                  {awaitingNext.map(({ app, stage }) => (
                    <PipelineRow key={app.id} app={app} stage={stage} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-3">None in progress</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// A single candidate row in the dashboard interview pipeline
function PipelineRow({ app, stage }: { app: Application; stage: InterviewStage }) {
  return (
    <Link
      href={`/dashboard/applications?candidate=${app.id}`}
      className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
        {app.candidateName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 text-sm truncate">{app.candidateName}</p>
        <p className="text-xs text-gray-500 truncate">{app.jobTitle} · {app.department}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${stage.cls}`}>
          {stage.title}
        </span>
        {stage.detail && <p className="text-[11px] text-gray-400 mt-0.5">{stage.detail}</p>}
      </div>
    </Link>
  );
}
