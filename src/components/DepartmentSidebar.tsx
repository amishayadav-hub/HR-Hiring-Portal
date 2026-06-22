"use client";

import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight, Briefcase, Settings, Users, FolderOpen, Star, Video, CheckCircle } from "lucide-react";
import { DEPARTMENTS, Department, DepartmentInterviewPipeline } from "@/types";
import { getDepartmentFormConfig, getDepartmentInterviewPipeline } from "@/lib/firestore";
import Link from "next/link";

interface DepartmentSidebarProps {
  selectedDepartment: string;
  onSelectDepartment: (dept: string) => void;
  applicationCounts: Record<string, number>;
  activeTab: "all" | "shortlisted" | "interview" | "hired";
  onTabChange: (tab: "all" | "shortlisted" | "interview" | "hired") => void;
  tabCounts: {
    all: number;
    shortlisted: number;
    interview: number;
    hired: number;
  };
}

export default function DepartmentSidebar({
  selectedDepartment,
  onSelectDepartment,
  applicationCounts,
  activeTab,
  onTabChange,
  tabCounts
}: DepartmentSidebarProps) {
  const [hiringDepartments, setHiringDepartments] = useState<Department[]>([]);
  const [expandedDepts, setExpandedDepts] = useState<Set<string>>(new Set());
  const [departmentPipelines, setDepartmentPipelines] = useState<Record<string, DepartmentInterviewPipeline | null>>({});
  const [loading, setLoading] = useState(true);
  const [isDepartmentsOpen, setIsDepartmentsOpen] = useState(false);
  const [isApplicationsOpen, setIsApplicationsOpen] = useState(true);

  useEffect(() => {
    loadHiringDepartments();
  }, []);

  const loadHiringDepartments = async () => {
    try {
      setLoading(true);
      const hiringDepts: Department[] = [];
      const pipelines: Record<string, DepartmentInterviewPipeline | null> = {};

      for (const dept of DEPARTMENTS) {
        try {
          const config = await getDepartmentFormConfig(dept);
          if (config?.isHiring) {
            hiringDepts.push(dept);
            // Load pipeline for this department
            const pipeline = await getDepartmentInterviewPipeline(dept);
            pipelines[dept] = pipeline;
          }
        } catch (error) {
          // Department not configured yet, skip
        }
      }

      setHiringDepartments(hiringDepts);
      setDepartmentPipelines(pipelines);
    } catch (error) {
      console.error("Failed to load hiring departments:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleDepartment = (dept: string) => {
    const newExpanded = new Set(expandedDepts);
    if (newExpanded.has(dept)) {
      newExpanded.delete(dept);
    } else {
      newExpanded.add(dept);
    }
    setExpandedDepts(newExpanded);
  };

  const totalApplications = Object.values(applicationCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="w-64 flex-shrink-0 bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-4 max-h-[calc(100vh-100px)] overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <FolderOpen className="w-4 h-4" />
        Overview
      </h3>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {/* Applications Dropdown */}
          <div>
            <button
              onClick={() => setIsApplicationsOpen(!isApplicationsOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors text-gray-700 hover:bg-gray-50"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="font-medium">Applications</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                  {totalApplications}
                </span>
                {isApplicationsOpen ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </div>
            </button>

            {/* Applications List - Only show when dropdown is open */}
            {isApplicationsOpen && (
              <div className="ml-2 mt-1 space-y-1">
                {/* All Applications */}
                <button
                  onClick={() => {
                    onSelectDepartment("all");
                    onTabChange("all");
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === "all"
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5" />
                    <span>All Applications</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === "all" ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-700"
                  }`}>
                    {tabCounts.all}
                  </span>
                </button>

                {/* Shortlisted */}
                <button
                  onClick={() => {
                    onSelectDepartment("all");
                    onTabChange("shortlisted");
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === "shortlisted"
                      ? "bg-purple-50 text-purple-700 font-medium"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Star className="w-3.5 h-3.5" />
                    <span>Shortlisted</span>
                  </div>
                  {tabCounts.shortlisted > 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activeTab === "shortlisted" ? "bg-purple-100 text-purple-700" : "bg-purple-100 text-purple-700"
                    }`}>
                      {tabCounts.shortlisted}
                    </span>
                  )}
                </button>

                {/* Interview */}
                <button
                  onClick={() => {
                    onSelectDepartment("all");
                    onTabChange("interview");
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === "interview"
                      ? "bg-indigo-50 text-indigo-700 font-medium"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Video className="w-3.5 h-3.5" />
                    <span>Interview</span>
                  </div>
                  {tabCounts.interview > 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activeTab === "interview" ? "bg-indigo-100 text-indigo-700" : "bg-indigo-100 text-indigo-700"
                    }`}>
                      {tabCounts.interview}
                    </span>
                  )}
                </button>

                {/* Hired */}
                <button
                  onClick={() => {
                    onSelectDepartment("all");
                    onTabChange("hired");
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === "hired"
                      ? "bg-green-50 text-green-700 font-medium"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Hired</span>
                  </div>
                  {tabCounts.hired > 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activeTab === "hired" ? "bg-green-100 text-green-700" : "bg-green-100 text-green-700"
                    }`}>
                      {tabCounts.hired}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Departments Dropdown */}
          <div className="mt-1">
            <button
              onClick={() => setIsDepartmentsOpen(!isDepartmentsOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors text-gray-700 hover:bg-gray-50"
            >
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                <span className="font-medium">Departments</span>
              </div>
              {isDepartmentsOpen ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </button>

            {/* Departments List - Only show when dropdown is open */}
            {isDepartmentsOpen && (
              <div className="ml-2 mt-1 space-y-1">
                {/* Hiring Active Departments */}
                {hiringDepartments.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2">
                      Hiring Active
                    </p>
                    {hiringDepartments.map((dept) => {
                      const isExpanded = expandedDepts.has(dept);
                      const pipeline = departmentPipelines[dept];
                      const count = applicationCounts[dept] || 0;

                      return (
                        <div key={dept} className="space-y-1">
                          <div className="flex items-center">
                            <button
                              onClick={() => toggleDepartment(dept)}
                              className="p-1 hover:bg-gray-100 rounded"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                              )}
                            </button>
                            <button
                              onClick={() => onSelectDepartment(dept)}
                              className={`flex-1 flex items-center justify-between px-2 py-2 rounded-lg text-sm transition-colors ${
                                selectedDepartment === dept
                                  ? "bg-blue-50 text-blue-700 font-medium"
                                  : "text-gray-700 hover:bg-gray-50"
                              }`}
                            >
                              <span>{dept}</span>
                              {count > 0 && (
                                <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
                                  {count}
                                </span>
                              )}
                            </button>
                          </div>

                          {/* Interview Pipeline Info */}
                          {isExpanded && pipeline && (
                            <div className="ml-7 mr-2 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-xs font-semibold text-gray-800">
                                  Interview Pipeline
                                </p>
                                <Link
                                  href={`/dashboard/interview-pipelines?dept=${dept}`}
                                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
                                >
                                  <Settings className="w-3 h-3" />
                                  Edit
                                </Link>
                              </div>
                              <div className="space-y-1.5">
                                {pipeline.rounds.map((round, idx) => (
                                  <div
                                    key={round.id}
                                    className="text-xs text-gray-700 flex items-center gap-2 bg-white px-2 py-1.5 rounded border border-blue-100"
                                  >
                                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                                      {idx + 1}
                                    </span>
                                    <span className="font-medium flex-1">{round.roundName}</span>
                                    <span className="text-gray-500 text-[11px]">
                                      {round.defaultDuration}m
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <p className="text-xs text-gray-600 mt-2 font-medium">
                                {pipeline.totalRounds} round{pipeline.totalRounds > 1 ? 's' : ''} total
                              </p>
                            </div>
                          )}

                          {isExpanded && !pipeline && (
                            <div className="ml-7 mr-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <p className="text-xs text-yellow-800 mb-2 font-medium">
                                No pipeline configured
                              </p>
                              <Link
                                href={`/dashboard/interview-pipelines?dept=${dept}`}
                                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
                              >
                                <Settings className="w-3 h-3" />
                                Configure Now
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Non-hiring Departments with Applications */}
                {DEPARTMENTS.filter(
                  dept => !hiringDepartments.includes(dept) && (applicationCounts[dept] || 0) > 0
                ).length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2">
                      Other Departments
                    </p>
                    {DEPARTMENTS.filter(
                      dept => !hiringDepartments.includes(dept) && (applicationCounts[dept] || 0) > 0
                    ).map((dept) => {
                      const count = applicationCounts[dept] || 0;
                      return (
                        <button
                          key={dept}
                          onClick={() => onSelectDepartment(dept)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ml-3 ${
                            selectedDepartment === dept
                              ? "bg-blue-50 text-blue-700 font-medium"
                              : "text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <span>{dept}</span>
                          <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
