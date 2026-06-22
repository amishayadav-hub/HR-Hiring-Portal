"use client";

import { useState } from "react";
import { CustomField, FieldType, FIELD_TYPES } from "@/types";
import {
  Plus,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Type,
  Hash,
  List,
  CheckSquare,
  FileUp,
  Calendar,
  Mail,
  Phone,
  AlignLeft,
  Settings,
  Circle
} from "lucide-react";

interface FormBuilderProps {
  fields: CustomField[];
  onChange: (fields: CustomField[]) => void;
  readOnly?: boolean;
}

const fieldIcons: Record<FieldType, React.ReactNode> = {
  text: <Type className="w-4 h-4" />,
  textarea: <AlignLeft className="w-4 h-4" />,
  number: <Hash className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  phone: <Phone className="w-4 h-4" />,
  dropdown: <List className="w-4 h-4" />,
  checkbox: <CheckSquare className="w-4 h-4" />,
  radio: <Circle className="w-4 h-4" />,
  file: <FileUp className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />
};

export default function FormBuilder({ fields, onChange, readOnly = false }: FormBuilderProps) {
  const [expandedField, setExpandedField] = useState<string | null>(null);

  const generateId = () => `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const addField = (type: FieldType) => {
    const newField: CustomField = {
      id: generateId(),
      label: `New ${FIELD_TYPES.find(f => f.value === type)?.label || "Field"}`,
      type,
      required: false,
      placeholder: "",
      options: type === "dropdown" ? ["Option 1", "Option 2"] : undefined,
      order: fields.length
    };
    onChange([...fields, newField]);
    setExpandedField(newField.id);
  };

  const updateField = (id: string, updates: Partial<CustomField>) => {
    onChange(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const deleteField = (id: string) => {
    onChange(fields.filter(f => f.id !== id).map((f, idx) => ({ ...f, order: idx })));
  };

  const moveField = (id: string, direction: "up" | "down") => {
    const index = fields.findIndex(f => f.id === id);
    if ((direction === "up" && index === 0) || (direction === "down" && index === fields.length - 1)) {
      return;
    }
    const newFields = [...fields];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    [newFields[index], newFields[swapIndex]] = [newFields[swapIndex], newFields[index]];
    onChange(newFields.map((f, idx) => ({ ...f, order: idx })));
  };

  const addOption = (fieldId: string) => {
    const field = fields.find(f => f.id === fieldId);
    if (field?.options) {
      updateField(fieldId, {
        options: [...field.options, `Option ${field.options.length + 1}`]
      });
    }
  };

  const updateOption = (fieldId: string, optionIndex: number, value: string) => {
    const field = fields.find(f => f.id === fieldId);
    if (field?.options) {
      const newOptions = [...field.options];
      newOptions[optionIndex] = value;
      updateField(fieldId, { options: newOptions });
    }
  };

  const deleteOption = (fieldId: string, optionIndex: number) => {
    const field = fields.find(f => f.id === fieldId);
    if (field?.options && field.options.length > 1) {
      updateField(fieldId, {
        options: field.options.filter((_, idx) => idx !== optionIndex)
      });
    }
  };

  if (readOnly) {
    return (
      <div className="space-y-3">
        {fields.length === 0 ? (
          <p className="text-gray-500 text-sm py-4 text-center">No custom fields configured</p>
        ) : (
          fields.sort((a, b) => a.order - b.order).map(field => (
            <div key={field.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-400">{fieldIcons[field.type]}</span>
              <span className="font-medium text-gray-700">{field.label}</span>
              {field.required && <span className="text-red-500 text-xs">*Required</span>}
              <span className="text-xs text-gray-400 ml-auto">
                {FIELD_TYPES.find(f => f.value === field.type)?.label}
              </span>
            </div>
          ))
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Add Field Buttons */}
      <div className="bg-gray-50 rounded-xl p-4">
        <p className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Field
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {FIELD_TYPES.map(type => (
            <button
              key={type.value}
              onClick={() => addField(type.value)}
              className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-600 hover:text-blue-600"
            >
              {fieldIcons[type.value]}
              <span className="text-xs font-medium">{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fields List */}
      {fields.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-600">
            Form Fields ({fields.length})
          </p>
          {fields.sort((a, b) => a.order - b.order).map((field, index) => (
            <div
              key={field.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              {/* Field Header */}
              <div
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedField(expandedField === field.id ? null : field.id)}
              >
                <GripVertical className="w-5 h-5 text-gray-300" />
                <span className="text-blue-600">{fieldIcons[field.type]}</span>
                <div className="flex-1">
                  <span className="font-medium text-gray-800">{field.label}</span>
                  {field.required && (
                    <span className="ml-2 text-red-500 text-xs">*Required</span>
                  )}
                </div>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                  {FIELD_TYPES.find(f => f.value === field.type)?.label}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); moveField(field.id, "up"); }}
                    disabled={index === 0}
                    className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                  >
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); moveField(field.id, "down"); }}
                    disabled={index === fields.length - 1}
                    className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                  >
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                {expandedField === field.id ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>

              {/* Field Settings */}
              {expandedField === field.id && (
                <div className="border-t border-gray-100 p-4 bg-gray-50 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Label */}
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Field Label
                      </label>
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => updateField(field.id, { label: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Placeholder */}
                    {["text", "textarea", "number", "email", "phone"].includes(field.type) && (
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                          Placeholder
                        </label>
                        <input
                          type="text"
                          value={field.placeholder || ""}
                          onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    )}
                  </div>

                  {/* Dropdown Options */}
                  {field.type === "dropdown" && field.options && (
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Options
                      </label>
                      <div className="space-y-2">
                        {field.options.map((option, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => updateOption(field.id, optIdx, e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button
                              onClick={() => deleteOption(field.id, optIdx)}
                              disabled={field.options!.length <= 1}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => addOption(field.id)}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          <Plus className="w-4 h-4" /> Add Option
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Required & Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(field.id, { required: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-600">Required field</span>
                    </label>
                    <button
                      onClick={() => deleteField(field.id)}
                      className="flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {fields.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No custom fields yet</p>
          <p className="text-sm">Click on a field type above to add questions to your form</p>
        </div>
      )}
    </div>
  );
}
