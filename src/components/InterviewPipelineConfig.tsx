"use client";

import { useState, useEffect } from "react";
import { Department, DepartmentInterviewPipeline, InterviewRoundTemplate, DEPARTMENTS } from "@/types";
import {
  getDepartmentInterviewPipeline,
  saveDepartmentInterviewPipeline,
  subscribeToInterviewPipelines
} from "@/lib/firestore";
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  GripVertical,
  Save,
  X,
  Building2,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Edit2
} from "lucide-react";

interface InterviewPipelineConfigProps {
  onClose?: () => void;
}

export default function InterviewPipelineConfig({ onClose }: InterviewPipelineConfigProps) {
  const [pipelines, setPipelines] = useState<DepartmentInterviewPipeline[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [rounds, setRounds] = useState<InterviewRoundTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedDept, setExpandedDept] = useState<Department | null>(null);

  // Subscribe to all pipelines
  useEffect(() => {
    const unsub = subscribeToInterviewPipelines((data) => {
      setPipelines(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Load rounds when department is selected for editing
  const handleEditDepartment = (dept: Department) => {
    const existing = pipelines.find(p => p.department === dept);
    if (existing) {
      setRounds([...existing.rounds]);
    } else {
      // Default rounds for new pipeline
      setRounds([
        {
          id: `round_${Date.now()}_1`,
          roundNumber: 1,
          roundName: "Screening Call",
          defaultDuration: 30,
          description: "Initial screening to assess basic fit",
          isRequired: true
        }
      ]);
    }
    setSelectedDepartment(dept);
  };

  // Add a new round
  const addRound = () => {
    const newRound: InterviewRoundTemplate = {
      id: `round_${Date.now()}_${rounds.length + 1}`,
      roundNumber: rounds.length + 1,
      roundName: "",
      defaultDuration: 30,
      description: "",
      isRequired: true
    };
    setRounds([...rounds, newRound]);
  };

  // Update a round
  const updateRound = (index: number, updates: Partial<InterviewRoundTemplate>) => {
    const updated = [...rounds];
    updated[index] = { ...updated[index], ...updates };
    setRounds(updated);
  };

  // Remove a round
  const removeRound = (index: number) => {
    const updated = rounds.filter((_, i) => i !== index);
    // Renumber rounds
    updated.forEach((round, i) => {
      round.roundNumber = i + 1;
    });
    setRounds(updated);
  };

  // Move round up/down
  const moveRound = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === rounds.length - 1) return;

    const updated = [...rounds];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];

    // Renumber
    updated.forEach((round, i) => {
      round.roundNumber = i + 1;
    });
    setRounds(updated);
  };

  // Save pipeline
  const handleSave = async () => {
    if (!selectedDepartment) return;

    // Validate
    const invalidRound = rounds.find(r => !r.roundName.trim());
    if (invalidRound) {
      toast.error("All rounds must have a name");
      return;
    }

    setSaving(true);
    try {
      await saveDepartmentInterviewPipeline(selectedDepartment, rounds);
      toast.success(`Interview pipeline saved for ${selectedDepartment}`);
      setSelectedDepartment(null);
      setRounds([]);
    } catch (error) {
      toast.error("Failed to save pipeline");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  // Get pipeline for a department
  const getPipelineForDept = (dept: Department) => {
    return pipelines.find(p => p.department === dept);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="p-4 lg:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Interview Pipeline Configuration</h2>
            <p className="text-sm text-gray-500 mt-1">
              Configure interview rounds for each department
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 lg:p-6">
        {/* Editing Mode */}
        {selectedDepartment ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">{selectedDepartment} Department</h3>
                <span className="text-sm text-gray-500">({rounds.length} rounds)</span>
              </div>
              <button
                onClick={() => {
                  setSelectedDepartment(null);
                  setRounds([]);
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>

            {/* Rounds List */}
            <div className="space-y-3">
              {rounds.map((round, index) => (
                <div
                  key={round.id}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                >
                  <div className="flex items-start gap-3">
                    {/* Round Number */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {round.roundNumber}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <button
                          onClick={() => moveRound(index, "up")}
                          disabled={index === 0}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                        >
                          <ChevronUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveRound(index, "down")}
                          disabled={index === rounds.length - 1}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Round Details */}
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Round Name *
                          </label>
                          <input
                            type="text"
                            value={round.roundName}
                            onChange={(e) => updateRound(index, { roundName: e.target.value })}
                            placeholder="e.g., Technical Round 1"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            <Clock className="w-3 h-3 inline mr-1" />
                            Default Duration
                          </label>
                          <select
                            value={round.defaultDuration}
                            onChange={(e) => updateRound(index, { defaultDuration: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value={15}>15 minutes</option>
                            <option value={30}>30 minutes</option>
                            <option value={45}>45 minutes</option>
                            <option value={60}>1 hour</option>
                            <option value={90}>1.5 hours</option>
                            <option value={120}>2 hours</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Description (Optional)
                        </label>
                        <input
                          type="text"
                          value={round.description || ""}
                          onChange={(e) => updateRound(index, { description: e.target.value })}
                          placeholder="What this round is about..."
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={round.isRequired}
                            onChange={(e) => updateRound(index, { isRequired: e.target.checked })}
                            className="w-4 h-4 text-blue-600 rounded border-gray-300"
                          />
                          <span className="text-sm text-gray-700">Required round</span>
                        </label>

                        {rounds.length > 1 && (
                          <button
                            onClick={() => removeRound(index)}
                            className="flex items-center gap-1 text-red-500 hover:text-red-600 text-sm"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Round Button */}
            <button
              onClick={addRound}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Interview Round
            </button>

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                onClick={handleSave}
                disabled={saving || rounds.length === 0}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Pipeline
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Department List */
          <div className="space-y-2">
            {DEPARTMENTS.map((dept) => {
              const pipeline = getPipelineForDept(dept);
              const isExpanded = expandedDept === dept;

              return (
                <div
                  key={dept}
                  className="border border-gray-200 rounded-xl overflow-hidden"
                >
                  {/* Department Header */}
                  <div
                    className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => setExpandedDept(isExpanded ? null : dept)}
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-gray-600" />
                      <div>
                        <h3 className="font-medium text-gray-900">{dept}</h3>
                        {pipeline ? (
                          <p className="text-sm text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {pipeline.totalRounds} rounds configured
                          </p>
                        ) : (
                          <p className="text-sm text-gray-400 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Not configured
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditDepartment(dept);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                      >
                        <Edit2 className="w-4 h-4" />
                        {pipeline ? "Edit" : "Configure"}
                      </button>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded View - Show Pipeline Rounds */}
                  {isExpanded && pipeline && (
                    <div className="p-4 border-t border-gray-200 bg-white">
                      <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        {pipeline.rounds.map((round, index) => (
                          <div key={round.id} className="flex items-center">
                            <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg min-w-fit">
                              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                {round.roundNumber}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{round.roundName}</p>
                                <p className="text-xs text-gray-500">{round.defaultDuration} min</p>
                              </div>
                              {!round.isRequired && (
                                <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                                  Optional
                                </span>
                              )}
                            </div>
                            {index < pipeline.rounds.length - 1 && (
                              <div className="w-6 h-0.5 bg-blue-300 mx-1" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expanded View - No Pipeline */}
                  {isExpanded && !pipeline && (
                    <div className="p-4 border-t border-gray-200 bg-white text-center">
                      <p className="text-sm text-gray-500">
                        No interview pipeline configured for this department.
                      </p>
                      <button
                        onClick={() => handleEditDepartment(dept)}
                        className="mt-2 text-sm text-blue-600 hover:underline"
                      >
                        Click to configure
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
