"use client";

import { useEffect, useState } from "react";
import { subscribeToUsers, subscribeToActivityLogs } from "@/lib/firestore";
import { HRUser, ActivityLog, ActivityAction } from "@/types";
import InterviewPipelineConfig from "@/components/InterviewPipelineConfig";
import {
  Settings,
  Users,
  Activity,
  Mail,
  Calendar,
  Clock,
  LogIn,
  LogOut,
  Briefcase,
  FileText,
  Trash2,
  Edit,
  UserCheck,
  GitBranch
} from "lucide-react";

// Action icons and labels
const actionConfig: Record<ActivityAction, { icon: React.ReactNode; label: string; color: string }> = {
  login: { icon: <LogIn className="w-4 h-4" />, label: "Login", color: "text-green-600 bg-green-50" },
  logout: { icon: <LogOut className="w-4 h-4" />, label: "Logout", color: "text-gray-600 bg-gray-50" },
  job_created: { icon: <Briefcase className="w-4 h-4" />, label: "Job Created", color: "text-blue-600 bg-blue-50" },
  job_updated: { icon: <Edit className="w-4 h-4" />, label: "Job Updated", color: "text-yellow-600 bg-yellow-50" },
  job_deleted: { icon: <Trash2 className="w-4 h-4" />, label: "Job Deleted", color: "text-red-600 bg-red-50" },
  application_status_changed: { icon: <UserCheck className="w-4 h-4" />, label: "Status Changed", color: "text-purple-600 bg-purple-50" },
  application_deleted: { icon: <Trash2 className="w-4 h-4" />, label: "Application Deleted", color: "text-red-600 bg-red-50" },
  department_config_updated: { icon: <FileText className="w-4 h-4" />, label: "Config Updated", color: "text-indigo-600 bg-indigo-50" }
};

export default function SettingsPage() {
  const [users, setUsers] = useState<HRUser[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"users" | "logs" | "pipeline">("users");

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 100);

    const unsubUsers = subscribeToUsers((data) => {
      setUsers(data);
    });

    const unsubLogs = subscribeToActivityLogs((data) => {
      setLogs(data);
    }, 200);

    return () => {
      clearTimeout(timer);
      unsubUsers();
      unsubLogs();
    };
  }, []);

  // Format relative time
  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Settings className="w-6 h-6 text-gray-600" />
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Settings</h1>
        </div>
        <p className="text-sm lg:text-base text-gray-500">Manage users and view activity logs</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ease-in-out transform ${
            activeTab === "users"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-100"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105 hover:shadow-md"
          }`}
        >
          <Users className="w-4 h-4" />
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab("pipeline")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ease-in-out transform ${
            activeTab === "pipeline"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-100"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105 hover:shadow-md"
          }`}
        >
          <GitBranch className="w-4 h-4" />
          Interview Pipeline
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ease-in-out transform ${
            activeTab === "logs"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-100"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105 hover:shadow-md"
          }`}
        >
          <Activity className="w-4 h-4" />
          Activity Logs ({logs.length})
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Registered Users</h2>
            <p className="text-sm text-gray-500">Users who have logged in with Google</p>
          </div>

          {users.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No users yet</p>
              <p className="text-sm text-gray-400">Users will appear here after they log in</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user) => (
                <div key={user.uid} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="w-12 h-12 rounded-full"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {user.displayName?.split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                      </div>
                    )}

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900">{user.displayName}</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          user.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                        }`}>
                          {user.role === "admin" ? "Admin" : "HR"}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" />
                          {user.email}
                        </span>
                      </div>
                    </div>

                    {/* Timestamps */}
                    <div className="text-right text-sm hidden sm:block">
                      {user.lastLoginAt && (
                        <div className="flex items-center gap-1 text-gray-500 justify-end">
                          <Clock className="w-3.5 h-3.5" />
                          Last login: {formatRelativeTime(user.lastLoginAt)}
                        </div>
                      )}
                      {user.createdAt && (
                        <div className="flex items-center gap-1 text-gray-400 justify-end mt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Joined: {user.createdAt.toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interview Pipeline Tab */}
      {activeTab === "pipeline" && (
        <InterviewPipelineConfig />
      )}

      {/* Activity Logs Tab */}
      {activeTab === "logs" && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Activity Logs</h2>
            <p className="text-sm text-gray-500">Track all user actions in the system</p>
          </div>

          {logs.length === 0 ? (
            <div className="p-8 text-center">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No activity yet</p>
              <p className="text-sm text-gray-400">Actions will be logged here automatically</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
              {logs.map((log) => {
                const config = actionConfig[log.action];
                return (
                  <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start gap-3">
                      {/* Action Icon */}
                      <div className={`p-2 rounded-lg ${config.color}`}>
                        {config.icon}
                      </div>

                      {/* Log Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-gray-900">{log.userName}</span>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.color}`}>
                            {config.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5">{log.details}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          <span>{log.userEmail}</span>
                          {log.targetId && (
                            <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">
                              {log.targetType}: {log.targetId.slice(0, 8)}...
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Timestamp */}
                      <div className="text-xs text-gray-400 whitespace-nowrap">
                        {formatRelativeTime(log.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
