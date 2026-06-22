"use client";

import { useEffect, useState } from "react";
import { subscribeToActiveJobs, updateJob } from "@/lib/firestore";
import { Job, DEPARTMENTS } from "@/types";
import toast from "react-hot-toast";
import {
  Radio,
  Globe,
  Eye,
  EyeOff,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Copy
} from "lucide-react";

export default function LiveJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    const unsub = subscribeToActiveJobs((data) => {
      setJobs(data);
      setLoading(false);
      setLastUpdate(new Date());
    });
    return () => unsub();
  }, []);

  const handleToggleActive = async (job: Job) => {
    try {
      await updateJob(job.id, { isActive: false });
      toast.success("Job removed from website");
    } catch (error) {
      toast.error("Failed to update job");
      console.error(error);
    }
  };

  const copyEmbedCode = () => {
    const code = `<script src="${window.location.origin}/api/embed.js"></script>
<div id="hr-portal-jobs" data-project="hr-portal-59f08"></div>`;
    navigator.clipboard.writeText(code);
    toast.success("Embed code copied!");
  };

  // Filter by department
  const filteredJobs =
    selectedDept === "all"
      ? jobs
      : jobs.filter((j) => j.department === selectedDept);

  // Group jobs by department
  const jobsByDept = DEPARTMENTS.map((dept) => ({
    name: dept,
    jobs: jobs.filter((j) => j.department === dept)
  })).filter((d) => d.jobs.length > 0);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Live Jobs</h1>
            <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium bg-green-50 px-3 py-1 rounded-full">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Real-time
            </span>
          </div>
          <p className="text-gray-500">Jobs currently visible on your website</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={copyEmbedCode}
            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition-colors font-medium"
          >
            <Copy className="w-4 h-4" />
            Embed Code
          </button>
          <a
            href="/careers"
            target="_blank"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium"
          >
            <ExternalLink className="w-4 h-4" />
            View Careers Page
          </a>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Radio className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{jobs.length}</p>
                <p className="text-sm text-gray-500">Live Jobs</p>
              </div>
            </div>
            <div className="w-px h-12 bg-gray-200"></div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {jobsByDept.length}
                </p>
                <p className="text-sm text-gray-500">Departments</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <RefreshCw className="w-4 h-4" />
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Department Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedDept("all")}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ease-in-out transform ${
            selectedDept === "all"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-100"
              : "bg-white text-gray-600 hover:bg-gray-50 hover:scale-105 hover:shadow-md border border-gray-200"
          }`}
        >
          All ({jobs.length})
        </button>
        {jobsByDept.map((dept) => (
          <button
            key={dept.name}
            onClick={() => setSelectedDept(dept.name)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ease-in-out transform ${
              selectedDept === dept.name
                ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-100"
                : "bg-white text-gray-600 hover:bg-gray-50 hover:scale-105 hover:shadow-md border border-gray-200"
            }`}
          >
            {dept.name} ({dept.jobs.length})
          </button>
        ))}
      </div>

      {/* Live Preview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-900 px-4 py-3 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <div className="flex-1 bg-gray-800 rounded-lg px-4 py-1.5 text-gray-400 text-sm">
            yourwebsite.com/careers
          </div>
        </div>

        <div className="p-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Join Our Team
            </h2>
            <p className="text-gray-500 mt-2">
              Explore exciting opportunities across departments
            </p>
          </div>

          {filteredJobs.length > 0 ? (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="group border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {job.title}
                        </h3>
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-sm text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                          {job.department}
                        </span>
                        <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                          {job.type}
                        </span>
                        <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                          {job.location}
                        </span>
                        {job.salary && (
                          <span className="text-sm text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                            {job.salary}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mt-3 line-clamp-2 text-sm">
                        {job.description}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleActive(job)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove from website"
                    >
                      <EyeOff className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <span className="text-sm font-medium text-blue-600">
                      Apply Now →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Eye className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p>No live jobs in this category</p>
            </div>
          )}
        </div>
      </div>

      {/* Info Card */}
      <div className="mt-6 bg-blue-50 rounded-2xl p-6 border border-blue-100">
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Globe className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">
              Real-time Sync Enabled
            </h3>
            <p className="text-sm text-gray-600">
              Any changes you make here will instantly reflect on your careers
              page. Jobs are synced via Firebase Firestore in real-time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
