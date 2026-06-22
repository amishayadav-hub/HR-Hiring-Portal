"use client";

import { useEffect, useState } from "react";
import { subscribeToJobs, subscribeToApplications } from "@/lib/firestore";
import { Job, Application, DEPARTMENTS, Department } from "@/types";
import Link from "next/link";
import {
  Search,
  Briefcase,
  Users,
  TrendingUp,
  ChevronRight,
  Building2
} from "lucide-react";

export default function JobPostingsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDept, setFilterDept] = useState<string>("all");

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 100);
    const unsubJobs = subscribeToJobs((data) => setJobs(data));
    const unsubApps = subscribeToApplications((data) => setApplications(data));
    return () => {
      clearTimeout(timer);
      unsubJobs();
      unsubApps();
    };
  }, []);

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = filterDept === "all" || job.department === filterDept;
    return matchesSearch && matchesDept;
  });

  // Get departments with job counts
  const departmentStats = DEPARTMENTS.map(dept => ({
    department: dept,
    totalJobs: jobs.filter(j => j.department === dept).length,
    activeJobs: jobs.filter(j => j.department === dept && j.isActive).length,
    applications: applications.filter(a => a.department === dept).length
  })).filter(d => d.totalJobs > 0 || d.applications > 0);

  // Overview stats
  const totalActiveJobs = jobs.filter(j => j.isActive).length;
  const totalApplications = applications.length;
  const newApplications = applications.filter(a => a.status === "New").length;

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Job Postings</h1>
        <p className="text-gray-500">Manage job listings across all departments</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 lg:mb-8">
        <div className="bg-white rounded-xl p-4 lg:p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-blue-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <Briefcase className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">{totalActiveJobs}</p>
              <p className="text-xs lg:text-sm text-gray-500">Active Jobs</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 lg:p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-green-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 lg:w-6 lg:h-6 text-green-600" />
            </div>
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">{totalApplications}</p>
              <p className="text-xs lg:text-sm text-gray-500">Total Applications</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 lg:p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-yellow-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 lg:w-6 lg:h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">{newApplications}</p>
              <p className="text-xs lg:text-sm text-gray-500">New Applications</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 lg:p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-purple-100 rounded-lg lg:rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 lg:w-6 lg:h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">{departmentStats.length}</p>
              <p className="text-xs lg:text-sm text-gray-500">Active Departments</p>
            </div>
          </div>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="mb-6 lg:mb-8">
        <h2 className="text-base lg:text-lg font-semibold text-gray-900 mb-3 lg:mb-4">Departments</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          {DEPARTMENTS.map(dept => {
            const stats = {
              totalJobs: jobs.filter(j => j.department === dept).length,
              activeJobs: jobs.filter(j => j.department === dept && j.isActive).length,
              applications: applications.filter(a => a.department === dept).length
            };
            return (
              <Link
                key={dept}
                href={`/dashboard/jobs/${encodeURIComponent(dept.toLowerCase().replace(/\s+/g, '-'))}`}
                className="bg-white rounded-xl p-3 lg:p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 lg:gap-3">
                    <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                      <Building2 className="w-4 h-4 lg:w-5 lg:h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm lg:text-base text-gray-900 group-hover:text-blue-600 transition-colors">{dept}</h3>
                      <p className="text-xs lg:text-sm text-gray-500">
                        {stats.activeJobs} active • {stats.applications} apps
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5 text-gray-400 group-hover:text-blue-600 transition-colors hidden sm:block" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Open Positions Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 lg:p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h2 className="text-base lg:text-lg font-semibold text-gray-900">Open Positions</h2>
          <div className="flex items-center gap-2 lg:gap-4">
            <div className="relative flex-1 lg:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full lg:w-64"
              />
            </div>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="px-3 lg:px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredJobs.length > 0 ? (
          <>
            {/* Desktop Table */}
            <table className="w-full hidden lg:table">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Position</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Department</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Applications</th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredJobs.map((job) => {
                  const appCount = applications.filter(a => a.jobId === job.id).length;
                  return (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <span className="font-medium text-gray-900">{job.title}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-600">{job.department}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-600">{job.location}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          job.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {job.isActive ? "Active" : "Draft"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-600">{appCount}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/dashboard/jobs/${encodeURIComponent(job.department.toLowerCase().replace(/\s+/g, '-'))}`}
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile Card View */}
            <div className="lg:hidden divide-y divide-gray-100">
              {filteredJobs.map((job) => {
                const appCount = applications.filter(a => a.jobId === job.id).length;
                return (
                  <Link
                    key={job.id}
                    href={`/dashboard/jobs/${encodeURIComponent(job.department.toLowerCase().replace(/\s+/g, '-'))}`}
                    className="block p-4 hover:bg-gray-50"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-gray-900">{job.title}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        job.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {job.isActive ? "Active" : "Draft"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>{job.department}</span>
                      <span>•</span>
                      <span>{job.location}</span>
                      <span>•</span>
                      <span>{appCount} apps</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        ) : (
          <div className="p-8 lg:p-12 text-center">
            <Briefcase className="w-10 h-10 lg:w-12 lg:h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 mb-2">No positions found</h3>
            <p className="text-sm lg:text-base text-gray-500">
              {searchQuery || filterDept !== "all"
                ? "Try adjusting your search or filters"
                : "Click on a department to create a new job"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
