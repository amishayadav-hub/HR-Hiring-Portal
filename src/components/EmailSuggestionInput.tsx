"use client";

import { useState, useRef, useEffect } from "react";
import { X, ChevronDown } from "lucide-react";
import { Interviewer } from "@/types";

interface EmailSuggestionInputProps {
  selectedInterviewers: Interviewer[];
  onInterviewersChange: (interviewers: Interviewer[]) => void;
  employees: Array<{
    id?: string;
    name: string;
    email: string;
    role?: string;
    department?: string;
  }>;
  placeholder?: string;
}

export default function EmailSuggestionInput({
  selectedInterviewers,
  onInterviewersChange,
  employees,
  placeholder = "Type name or email to add interviewers..."
}: EmailSuggestionInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on input
  const getSuggestions = () => {
    if (!inputValue.trim()) {
      // Show recommended employees (Managers, Founders, HR)
      const recommended = employees.filter(emp =>
        emp.role && ['Manager', 'Founder', 'HR', 'Hiring Manager'].some(r =>
          emp.role?.toLowerCase().includes(r.toLowerCase())
        )
      );
      return {
        recommended: recommended.slice(0, 5),
        all: []
      };
    }

    const query = inputValue.toLowerCase();
    const filtered = employees.filter(emp => {
      const alreadySelected = selectedInterviewers.some(
        selected => selected.email.toLowerCase() === emp.email.toLowerCase()
      );
      if (alreadySelected) return false;

      return (
        emp.name.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query) ||
        (emp.role && emp.role.toLowerCase().includes(query))
      );
    });

    return {
      recommended: [],
      all: filtered.slice(0, 10)
    };
  };

  const suggestions = getSuggestions();
  const allSuggestions = [...suggestions.recommended, ...suggestions.all];

  // Add interviewer
  const addInterviewer = (employee: typeof employees[0]) => {
    const newInterviewer: Interviewer = {
      name: employee.name,
      email: employee.email,
      role: employee.role
    };
    onInterviewersChange([...selectedInterviewers, newInterviewer]);
    setInputValue("");
    setFocusedIndex(-1);
    inputRef.current?.focus();
  };

  // Remove interviewer
  const removeInterviewer = (email: string) => {
    onInterviewersChange(
      selectedInterviewers.filter(interviewer => interviewer.email !== email)
    );
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex(prev =>
        prev < allSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === "Enter" && focusedIndex >= 0) {
      e.preventDefault();
      addInterviewer(allSuggestions[focusedIndex]);
    } else if (e.key === "Backspace" && !inputValue && selectedInterviewers.length > 0) {
      // Remove last interviewer on backspace when input is empty
      removeInterviewer(selectedInterviewers[selectedInterviewers.length - 1].email);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setFocusedIndex(-1);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Reset focused index when suggestions change
  useEffect(() => {
    setFocusedIndex(-1);
  }, [inputValue]);

  return (
    <div className="relative" ref={containerRef}>
      {/* Input Container */}
      <div className="w-full min-h-[42px] px-3 py-1.5 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent bg-white flex flex-wrap gap-1.5 items-center">
        {/* Selected Interviewers as Chips */}
        {selectedInterviewers.map((interviewer) => (
          <div
            key={interviewer.email}
            className="flex items-center gap-1.5 bg-blue-100 text-blue-800 px-2 py-1 rounded-lg text-sm"
          >
            <span className="font-medium">{interviewer.name}</span>
            <span className="text-blue-600 text-xs">({interviewer.email})</span>
            <button
              type="button"
              onClick={() => removeInterviewer(interviewer.email)}
              className="hover:bg-blue-200 rounded p-0.5 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {/* Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedInterviewers.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[200px] outline-none bg-transparent text-sm"
        />
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (allSuggestions.length > 0 || inputValue) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-y-auto">
          {suggestions.recommended.length > 0 && !inputValue && (
            <div>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 bg-gray-50 sticky top-0">
                Recommended (Managers & Founders)
              </div>
              {suggestions.recommended.map((employee, index) => (
                <button
                  key={employee.id ||employee.email || `rec-${index}`}
                  type="button"
                  onClick={() => addInterviewer(employee)}
                  className={`w-full px-3 py-2.5 text-left hover:bg-blue-50 transition-colors flex items-center justify-between ${
                    focusedIndex === index ? "bg-blue-50" : ""
                  }`}
                  onMouseEnter={() => setFocusedIndex(index)}
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 text-sm">
                      {employee.name}
                      {employee.role && (
                        <span className="ml-2 text-xs font-normal text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {employee.role}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{employee.email}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {suggestions.all.length > 0 && (
            <div>
              {inputValue && (
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 bg-gray-50 sticky top-0">
                  Search Results
                </div>
              )}
              {suggestions.all.map((employee, index) => {
                const actualIndex = suggestions.recommended.length + index;
                return (
                  <button
                    key={employee.id || employee.email || `all-${index}`}
                    type="button"
                    onClick={() => addInterviewer(employee)}
                    className={`w-full px-3 py-2.5 text-left hover:bg-blue-50 transition-colors flex items-center justify-between ${
                      focusedIndex === actualIndex ? "bg-blue-50" : ""
                    }`}
                    onMouseEnter={() => setFocusedIndex(actualIndex)}
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 text-sm">
                        {employee.name}
                        {employee.role && (
                          <span className="ml-2 text-xs font-normal text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                            {employee.role}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">{employee.email}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {allSuggestions.length === 0 && inputValue && (
            <div className="px-3 py-6 text-center text-gray-500 text-sm">
              No employees found matching "{inputValue}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
