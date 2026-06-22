"use client";

import { useEffect, useState } from "react";
import {
  getAllDepartmentFormConfigs,
  getDepartmentResponses,
  subscribeToDepartmentForms
} from "@/lib/firestore";
import { FormResponse } from "@/lib/firestore";
import { Department, DepartmentFormConfig, DEPARTMENTS, CustomField } from "@/types";
import {
  FileText,
  ChevronDown,
  ChevronRight,
  Mail,
  Phone,
  Calendar,
  Building2,
  User,
  Briefcase,
  Search,
  Download,
  Eye,
  X
} from "lucide-react";

export default function ResponsesPage() {
  const [departmentConfigs, setDepartmentConfigs] = useState<DepartmentFormConfig[]>([]);
  const [responsesByDept, setResponsesByDept] = useState<Record<Department, FormResponse[]>>({} as Record<Department, FormResponse[]>);
  const [loading, setLoading] = useState(true);
  const [expandedDepts, setExpandedDepts] = useState<Set<Department>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedResponse, setSelectedResponse] = useState<{ response: FormResponse; dept: Department } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      // Subscribe to department form configs
      const unsubForms = subscribeToDepartmentForms(async (configs) => {
        setDepartmentConfigs(configs);

        // Load responses for each department with config
        const responses: Record<Department, FormResponse[]> = {} as Record<Department, FormResponse[]>;

        for (const config of configs) {
          const deptResponses = await getDepartmentResponses(config.department);
          responses[config.department] = deptResponses;
        }

        setResponsesByDept(responses);
        setLoading(false);
      });

      return () => unsubForms();
    };

    loadData();
  }, []);

  const toggleDept = (dept: Department) => {
    const newExpanded = new Set(expandedDepts);
    if (newExpanded.has(dept)) {
      newExpanded.delete(dept);
    } else {
      newExpanded.add(dept);
    }
    setExpandedDepts(newExpanded);
  };

  const getFieldLabel = (fieldId: string, dept: Department): string => {
    const config = departmentConfigs.find(c => c.department === dept);
    const field = config?.customFields.find(f => f.id === fieldId);
    return field?.label || fieldId;
  };

  const getCustomFields = (dept: Department): CustomField[] => {
    const config = departmentConfigs.find(c => c.department === dept);
    return config?.customFields || [];
  };

  // Filter responses by search
  const filterResponses = (responses: FormResponse[]) => {
    if (!searchQuery) return responses;
    const query = searchQuery.toLowerCase();
    return responses.filter(r =>
      r.candidateName.toLowerCase().includes(query) ||
      r.email.toLowerCase().includes(query) ||
      r.jobTitle.toLowerCase().includes(query)
    );
  };

  // Get total response count
  const totalResponses = Object.values(responsesByDept).reduce(
    (sum, responses) => sum + responses.length,
    0
  );

  // Get departments with responses
  const deptsWithResponses = DEPARTMENTS.filter(
    dept => responsesByDept[dept]?.length > 0
  );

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
      <div className="mb-4 lg:mb-6">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Form Responses</h1>
        <p className="text-sm lg:text-base text-gray-500">View all application responses organized by department</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 lg:gap-4 mb-4 lg:mb-6">
        <div className="bg-blue-50 rounded-xl p-3 lg:p-4 border border-blue-100">
          <div className="flex items-center gap-2 lg:gap-3">
            <FileText className="w-4 h-4 lg:w-5 lg:h-5 text-blue-600" />
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">{totalResponses}</p>
              <p className="text-xs lg:text-sm text-gray-600">Total</p>
            </div>
          </div>
        </div>
        <div className="bg-purple-50 rounded-xl p-3 lg:p-4 border border-purple-100">
          <div className="flex items-center gap-2 lg:gap-3">
            <Building2 className="w-4 h-4 lg:w-5 lg:h-5 text-purple-600" />
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">{deptsWithResponses.length}</p>
              <p className="text-xs lg:text-sm text-gray-600">Depts</p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-3 lg:p-4 border border-green-100">
          <div className="flex items-center gap-2 lg:gap-3">
            <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-green-600" />
            <div>
              <p className="text-xl lg:text-2xl font-bold text-gray-900">
                {Object.values(responsesByDept)
                  .flat()
                  .filter(r => {
                    const today = new Date();
                    const responseDate = r.createdAt;
                    return responseDate.toDateString() === today.toDateString();
                  }).length}
              </p>
              <p className="text-xs lg:text-sm text-gray-600">Today</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl lg:rounded-2xl p-3 lg:p-4 mb-4 lg:mb-6 shadow-sm border border-gray-100">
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
      </div>

      {/* Department-wise Responses */}
      {deptsWithResponses.length > 0 ? (
        <div className="space-y-3 lg:space-y-4">
          {deptsWithResponses.map((dept) => {
            const responses = filterResponses(responsesByDept[dept] || []);
            const customFields = getCustomFields(dept);
            const isExpanded = expandedDepts.has(dept);

            return (
              <div key={dept} className="bg-white rounded-xl lg:rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Department Header */}
                <div
                  className="flex items-center justify-between p-3 lg:p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => toggleDept(dept)}
                >
                  <div className="flex items-center gap-2 lg:gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 lg:w-5 lg:h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5 text-gray-400" />
                    )}
                    <div className="w-8 h-8 lg:w-10 lg:h-10 bg-purple-100 rounded-lg lg:rounded-xl flex items-center justify-center">
                      <Building2 className="w-4 h-4 lg:w-5 lg:h-5 text-purple-600" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-sm lg:text-base text-gray-900">{dept}</h2>
                      <p className="text-xs lg:text-sm text-gray-500">
                        {responses.length} response{responses.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 lg:px-3 py-1 rounded-full text-xs lg:text-sm font-medium bg-purple-100 text-purple-700">
                    {responses.length}
                  </span>
                </div>

                {/* Responses */}
                {isExpanded && (
                  <div className="border-t border-gray-100">
                    {responses.length > 0 ? (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden lg:block overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Candidate
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Job
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Contact
                                </th>
                                {customFields.slice(0, 3).map(field => (
                                  <th key={field.id} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {field.label}
                                  </th>
                                ))}
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Date
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {responses.map((response) => (
                                <tr key={response.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                                        {response.candidateName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                                      </div>
                                      <span className="font-medium text-gray-900">{response.candidateName}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-4">
                                    <span className="text-gray-600">{response.jobTitle}</span>
                                  </td>
                                  <td className="px-4 py-4">
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-1 text-sm text-gray-500">
                                        <Mail className="w-3 h-3" />
                                        {response.email}
                                      </div>
                                      <div className="flex items-center gap-1 text-sm text-gray-500">
                                        <Phone className="w-3 h-3" />
                                        {response.phone}
                                      </div>
                                    </div>
                                  </td>
                                  {customFields.slice(0, 3).map(field => (
                                    <td key={field.id} className="px-4 py-4">
                                      <span className="text-gray-600 text-sm">
                                        {response.fieldValues[field.id]?.toString() || "-"}
                                      </span>
                                    </td>
                                  ))}
                                  <td className="px-4 py-4">
                                    <span className="text-sm text-gray-500">
                                      {response.createdAt.toLocaleDateString()}
                                    </span>
                                  </td>
                                  <td className="px-4 py-4">
                                    <button
                                      onClick={() => setSelectedResponse({ response, dept })}
                                      className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium"
                                    >
                                      <Eye className="w-4 h-4" />
                                      View
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="lg:hidden divide-y divide-gray-100">
                          {responses.map((response) => (
                            <div
                              key={response.id}
                              onClick={() => setSelectedResponse({ response, dept })}
                              className="p-3 hover:bg-gray-50 cursor-pointer"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                                  {response.candidateName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-medium text-sm text-gray-900 truncate">{response.candidateName}</h3>
                                  <p className="text-xs text-gray-500 truncate">{response.jobTitle}</p>
                                  <p className="text-xs text-gray-400">{response.createdAt.toLocaleDateString()}</p>
                                </div>
                                <Eye className="w-4 h-4 text-gray-400" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="p-6 lg:p-8 text-center">
                        <FileText className="w-8 h-8 lg:w-10 lg:h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm lg:text-base text-gray-500">No responses match your search</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl lg:rounded-2xl p-8 lg:p-12 text-center shadow-sm border border-gray-100">
          <FileText className="w-12 h-12 lg:w-16 lg:h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2">No responses yet</h3>
          <p className="text-sm lg:text-base text-gray-500">
            Responses will appear here when candidates apply for jobs
          </p>
        </div>
      )}

      {/* Response Detail Modal */}
      {selectedResponse && (
        <ResponseDetailModal
          response={selectedResponse.response}
          dept={selectedResponse.dept}
          customFields={getCustomFields(selectedResponse.dept)}
          onClose={() => setSelectedResponse(null)}
        />
      )}
    </div>
  );
}

// Response Detail Modal Component
function ResponseDetailModal({
  response,
  dept,
  customFields,
  onClose
}: {
  response: FormResponse;
  dept: Department;
  customFields: CustomField[];
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end lg:items-center justify-center z-50 lg:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full lg:max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 lg:p-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg lg:text-xl font-bold text-gray-900">Response Details</h2>
            <p className="text-gray-500 text-xs lg:text-sm">{dept} Department</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Candidate Info */}
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-lg lg:text-xl font-semibold">
              {response.candidateName.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <h3 className="text-lg lg:text-xl font-bold text-gray-900">{response.candidateName}</h3>
              <p className="text-sm lg:text-base text-gray-500">{response.jobTitle}</p>
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-gray-50 rounded-xl p-3 lg:p-4 space-y-2 lg:space-y-3">
            <h4 className="font-semibold text-gray-800 text-xs lg:text-sm uppercase tracking-wider">Contact Information</h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-4">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <a href={`mailto:${response.email}`} className="text-blue-600 hover:underline text-sm lg:text-base truncate">
                  {response.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <a href={`tel:${response.phone}`} className="text-gray-900 text-sm lg:text-base">
                  {response.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Custom Field Responses */}
          {customFields.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-800 text-xs lg:text-sm uppercase tracking-wider mb-3 lg:mb-4">Custom Field Responses</h4>
              <div className="space-y-3 lg:space-y-4">
                {customFields.sort((a, b) => a.order - b.order).map(field => {
                  const value = response.fieldValues[field.id];
                  return (
                    <div key={field.id} className="bg-gray-50 rounded-xl p-3 lg:p-4">
                      <p className="text-xs lg:text-sm font-medium text-gray-500 mb-1">{field.label}</p>
                      <p className="text-sm lg:text-base text-gray-900">
                        {value === true ? "Yes" :
                         value === false ? "No" :
                         value?.toString() || <span className="text-gray-400 italic">Not provided</span>}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="border-t border-gray-100 pt-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between text-xs lg:text-sm text-gray-500 gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>
                  {response.createdAt.toLocaleDateString("en-US", {
                    weekday: "short",
                    year: "numeric",
                    month: "short",
                    day: "numeric"
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                <span>{dept}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
