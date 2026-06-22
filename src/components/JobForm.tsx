"use client";

import { useState, useEffect } from "react";
import { Job, DEPARTMENTS, JOB_TYPES, Department, JobType, CustomField, FIELD_TYPES, FieldType } from "@/types";
import { X, Loader2, Plus, GripVertical, Trash2, ChevronDown, ChevronUp, Circle, Square, Minus } from "lucide-react";

interface JobFormProps {
  job?: Job | null;
  onSubmit: (data: Omit<Job, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onCancel: () => void;
}

export default function JobForm({ job, onSubmit, onCancel }: JobFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [showCustomFields, setShowCustomFields] = useState(false);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    department: "Technical" as Department,
    description: "",
    skills: "",
    education: "",
    experience: "",
    location: "",
    type: "Full-time" as JobType,
    salary: "",
    isActive: true
  });

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title,
        department: job.department,
        description: job.description,
        skills: job.skills.join(", "),
        education: job.education,
        experience: job.experience,
        location: job.location,
        type: job.type,
        salary: job.salary || "",
        isActive: job.isActive
      });
      if (job.customFields && job.customFields.length > 0) {
        setCustomFields(job.customFields);
        setShowCustomFields(true);
      }
    }
  }, [job]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        skills: formData.skills.split(",").map((s) => s.trim()).filter(Boolean),
        customFields: customFields.length > 0 ? customFields : undefined
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !submitting) {
      onCancel();
    }
  };

  // Custom Fields Functions
  const addCustomField = (type: FieldType) => {
    const needsOptions = type === "dropdown" || type === "checkbox" || type === "radio";
    const newField: CustomField = {
      id: `field_${Date.now()}`,
      label: `New ${FIELD_TYPES.find(f => f.value === type)?.label || 'Field'}`,
      type,
      required: false,
      placeholder: "",
      options: needsOptions ? ["Option 1", "Option 2"] : undefined,
      order: customFields.length
    };
    setCustomFields([...customFields, newField]);
    setEditingField(newField.id);
  };

  // Option management for checkbox/radio/dropdown fields
  const addOption = (fieldId: string) => {
    const field = customFields.find(f => f.id === fieldId);
    if (field) {
      const newOptions = [...(field.options || []), `Option ${(field.options?.length || 0) + 1}`];
      updateField(fieldId, { options: newOptions });
    }
  };

  const removeOption = (fieldId: string, optionIndex: number) => {
    const field = customFields.find(f => f.id === fieldId);
    if (field && field.options && field.options.length > 1) {
      const newOptions = field.options.filter((_, i) => i !== optionIndex);
      updateField(fieldId, { options: newOptions });
    }
  };

  const updateOption = (fieldId: string, optionIndex: number, value: string) => {
    const field = customFields.find(f => f.id === fieldId);
    if (field && field.options) {
      const newOptions = [...field.options];
      newOptions[optionIndex] = value;
      updateField(fieldId, { options: newOptions });
    }
  };

  const updateField = (id: string, updates: Partial<CustomField>) => {
    setCustomFields(customFields.map(f =>
      f.id === id ? { ...f, ...updates } : f
    ));
  };

  const deleteField = (id: string) => {
    setCustomFields(customFields.filter(f => f.id !== id));
    if (editingField === id) setEditingField(null);
  };

  const moveField = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= customFields.length) return;

    const newFields = [...customFields];
    [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
    newFields.forEach((f, i) => f.order = i);
    setCustomFields(newFields);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end lg:items-center justify-center z-50 lg:p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full lg:max-w-3xl max-h-[95vh] lg:max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between p-4 lg:p-6 border-b border-gray-200 z-10">
          <h2 className="text-lg lg:text-xl font-bold text-gray-900">
            {job ? "Edit Job Posting" : "Create New Job"}
          </h2>
          <button
            onClick={onCancel}
            disabled={submitting}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Job Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Title *
            </label>
            <input
              type="text"
              required
              disabled={submitting}
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
              placeholder="e.g. Senior Software Engineer"
            />
          </div>

          {/* Department & Job Type */}
          <div className="grid grid-cols-2 gap-3 lg:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department *
              </label>
              <select
                required
                disabled={submitting}
                value={formData.department}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    department: e.target.value as Department
                  })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Type *
              </label>
              <select
                required
                disabled={submitting}
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as JobType })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Description *
            </label>
            <textarea
              required
              disabled={submitting}
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 resize-none disabled:opacity-50"
              placeholder="Describe the role, responsibilities, and what you're looking for..."
            />
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Required Skills *
            </label>
            <input
              type="text"
              required
              disabled={submitting}
              value={formData.skills}
              onChange={(e) =>
                setFormData({ ...formData, skills: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
              placeholder="e.g. React, Node.js, TypeScript (comma separated)"
            />
            <p className="text-xs text-gray-500 mt-1">Separate skills with commas</p>
          </div>

          {/* Education & Experience */}
          <div className="grid grid-cols-2 gap-3 lg:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Education *
              </label>
              <input
                type="text"
                required
                disabled={submitting}
                value={formData.education}
                onChange={(e) =>
                  setFormData({ ...formData, education: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
                placeholder="e.g. Bachelor's in CS"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience *
              </label>
              <input
                type="text"
                required
                disabled={submitting}
                value={formData.experience}
                onChange={(e) =>
                  setFormData({ ...formData, experience: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
                placeholder="e.g. 3-5 years"
              />
            </div>
          </div>

          {/* Location & Salary */}
          <div className="grid grid-cols-2 gap-3 lg:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                required
                disabled={submitting}
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
                placeholder="e.g. Remote / New York"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Salary Range (Optional)
              </label>
              <input
                type="text"
                disabled={submitting}
                value={formData.salary}
                onChange={(e) =>
                  setFormData({ ...formData, salary: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 disabled:opacity-50"
                placeholder="e.g. $80k - $120k"
              />
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              disabled={submitting}
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
              Publish immediately (show on careers page)
            </label>
          </div>

          {/* Custom Application Fields Section */}
          <div className="border-t border-gray-200 pt-4 lg:pt-6">
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setShowCustomFields(!showCustomFields)}
            >
              <div>
                <h3 className="text-base lg:text-lg font-semibold text-gray-900">
                  Custom Application Fields
                </h3>
                <p className="text-xs lg:text-sm text-gray-500">
                  Add extra questions for candidates applying to this job
                </p>
              </div>
              <button
                type="button"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {showCustomFields ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>
            </div>

            {showCustomFields && (
              <div className="mt-4 space-y-4">
                {/* Add Field Buttons */}
                <div className="flex flex-wrap gap-2">
                  {FIELD_TYPES.map((fieldType) => (
                    <button
                      key={fieldType.value}
                      type="button"
                      onClick={() => addCustomField(fieldType.value)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs lg:text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                    >
                      <Plus className="w-3 h-3 lg:w-4 lg:h-4" />
                      {fieldType.label}
                    </button>
                  ))}
                </div>

                {/* Custom Fields List */}
                {customFields.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-700">
                      Form Fields ({customFields.length})
                    </p>
                    {customFields.sort((a, b) => a.order - b.order).map((field, index) => (
                      <div
                        key={field.id}
                        className={`border rounded-xl overflow-hidden ${
                          editingField === field.id ? 'border-blue-500' : 'border-gray-200'
                        }`}
                      >
                        {/* Field Header */}
                        <div
                          className="flex items-center gap-2 p-3 bg-gray-50 cursor-pointer"
                          onClick={() => setEditingField(editingField === field.id ? null : field.id)}
                        >
                          <GripVertical className="w-4 h-4 text-gray-400" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-gray-900 truncate">{field.label}</p>
                            <p className="text-xs text-gray-500">
                              {FIELD_TYPES.find(f => f.value === field.type)?.label}
                              {field.required && ' • Required'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); moveField(index, 'up'); }}
                              disabled={index === 0}
                              className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                            >
                              <ChevronUp className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); moveField(index, 'down'); }}
                              disabled={index === customFields.length - 1}
                              className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                            >
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); deleteField(field.id); }}
                              className="p-1 hover:bg-red-100 rounded text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Field Edit Form */}
                        {editingField === field.id && (
                          <div className="p-3 space-y-3 border-t border-gray-100">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Field Label
                              </label>
                              <input
                                type="text"
                                value={field.label}
                                onChange={(e) => updateField(field.id, { label: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Enter field label"
                              />
                            </div>

                            {(field.type === 'text' || field.type === 'textarea' || field.type === 'email' || field.type === 'phone' || field.type === 'number') && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Placeholder Text
                                </label>
                                <input
                                  type="text"
                                  value={field.placeholder || ''}
                                  onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="Enter placeholder text"
                                />
                              </div>
                            )}

                            {/* Google Forms-style Options Editor for dropdown, checkbox, radio */}
                            {(field.type === 'dropdown' || field.type === 'checkbox' || field.type === 'radio') && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-2">
                                  Options
                                </label>
                                <div className="space-y-2">
                                  {field.options?.map((option, optIndex) => (
                                    <div key={optIndex} className="flex items-center gap-2">
                                      {/* Icon indicator */}
                                      <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                                        {field.type === 'radio' && (
                                          <Circle className="w-4 h-4 text-gray-400" />
                                        )}
                                        {field.type === 'checkbox' && (
                                          <Square className="w-4 h-4 text-gray-400" />
                                        )}
                                        {field.type === 'dropdown' && (
                                          <span className="text-xs text-gray-400 font-medium">{optIndex + 1}.</span>
                                        )}
                                      </div>
                                      {/* Option input */}
                                      <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => updateOption(field.id, optIndex, e.target.value)}
                                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder={`Option ${optIndex + 1}`}
                                      />
                                      {/* Remove option button */}
                                      <button
                                        type="button"
                                        onClick={() => removeOption(field.id, optIndex)}
                                        disabled={field.options && field.options.length <= 1}
                                        className="flex-shrink-0 p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                      >
                                        <Minus className="w-4 h-4" />
                                      </button>
                                    </div>
                                  ))}
                                  {/* Add option button */}
                                  <button
                                    type="button"
                                    onClick={() => addOption(field.id)}
                                    className="flex items-center gap-2 w-full px-3 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                  >
                                    <Plus className="w-4 h-4" />
                                    Add option
                                  </button>
                                </div>
                              </div>
                            )}

                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`required_${field.id}`}
                                checked={field.required}
                                onChange={(e) => updateField(field.id, { required: e.target.checked })}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <label htmlFor={`required_${field.id}`} className="text-sm text-gray-700">
                                Required field
                              </label>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {customFields.length === 0 && (
                  <div className="text-center py-6 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-500">
                      Click a field type above to add custom questions
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 lg:gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="flex-1 px-4 lg:px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 lg:px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                job ? "Update Job" : "Create Job"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
