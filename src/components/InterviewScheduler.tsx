"use client";

import { useState, useEffect } from "react";
import { Application, InterviewRound, DepartmentInterviewPipeline, InterviewRoundTemplate, Interviewer } from "@/types";
import { getDepartmentInterviewPipeline } from "@/lib/firestore";
import EmailSuggestionInput from "./EmailSuggestionInput";
import { EMPLOYEES } from "@/data/employees";
import {
  X,
  Calendar,
  Clock,
  User,
  Mail,
  Video,
  Send,
  Plus,
  Check,
  AlertCircle,
  Link,
  Info,
  CheckCircle,
  CalendarPlus,
  Loader2,
  Users
} from "lucide-react";

interface InterviewSchedulerProps {
  application: Application;
  onClose: () => void;
  onSchedule: (interview: Omit<InterviewRound, "id" | "createdAt">) => Promise<void>;
}

// Fallback round types if no pipeline is configured
const DEFAULT_ROUND_TYPES = [
  "Screening Call",
  "Technical Round",
  "HR Round",
  "Manager Round",
  "Final Round",
  "Culture Fit",
  "Assignment Review",
  "Custom"
];

const DURATIONS = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hours" },
  { value: 120, label: "2 hours" }
];

export default function InterviewScheduler({
  application,
  onClose,
  onSchedule
}: InterviewSchedulerProps) {
  const existingRounds = application.interviews?.length || 0;
  const [pipeline, setPipeline] = useState<DepartmentInterviewPipeline | null>(null);
  const [pipelineLoading, setPipelineLoading] = useState(true);

  // Get the next round from pipeline based on completed rounds
  const getNextRound = (): InterviewRoundTemplate | null => {
    if (!pipeline || pipeline.rounds.length === 0) return null;
    const nextRoundNumber = existingRounds + 1;
    return pipeline.rounds.find(r => r.roundNumber === nextRoundNumber) || null;
  };

  const nextPipelineRound = getNextRound();

  const [formData, setFormData] = useState({
    roundName: "",
    customRoundName: "",
    date: "",
    time: "",
    duration: 30,
    interviewers: [] as Interviewer[]
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [calendarStatus, setCalendarStatus] = useState<"idle" | "creating" | "success" | "failed">("idle");
  const [meetLink, setMeetLink] = useState<string | null>(null);

  // Load department pipeline on mount
  useEffect(() => {
    const loadPipeline = async () => {
      try {
        const deptPipeline = await getDepartmentInterviewPipeline(application.department);
        setPipeline(deptPipeline);

        // Set default values based on pipeline
        if (deptPipeline && deptPipeline.rounds.length > 0) {
          const nextRound = deptPipeline.rounds.find(r => r.roundNumber === existingRounds + 1);
          if (nextRound) {
            setFormData(prev => ({
              ...prev,
              roundName: nextRound.roundName,
              duration: nextRound.defaultDuration
            }));
          }
        } else {
          // No pipeline, use first default round type
          setFormData(prev => ({
            ...prev,
            roundName: DEFAULT_ROUND_TYPES[0]
          }));
        }
      } catch (error) {
        console.error("Failed to load pipeline:", error);
        setFormData(prev => ({
          ...prev,
          roundName: DEFAULT_ROUND_TYPES[0]
        }));
      } finally {
        setPipelineLoading(false);
      }
    };
    loadPipeline();
  }, [application.department, existingRounds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.date || !formData.time) {
      setError("Please select date and time");
      return;
    }
    if (formData.interviewers.length === 0) {
      setError("Please add at least one interviewer");
      return;
    }

    setLoading(true);
    setCalendarStatus("creating");

    try {
      const scheduledAt = new Date(`${formData.date}T${formData.time}`);
      const roundName = formData.roundName === "Custom"
        ? formData.customRoundName
        : formData.roundName;

      // Create Google Calendar event with Meet link via Apps Script
      const calendarResult = await createCalendarEventWithMeet({
        candidateName: application.candidateName,
        candidateEmail: application.email,
        jobTitle: application.jobTitle,
        roundName,
        scheduledAt,
        duration: formData.duration,
        interviewers: formData.interviewers
      });

      const generatedMeetLink = calendarResult?.meetLink || "";
      if (generatedMeetLink) {
        setMeetLink(generatedMeetLink);
      }

      const interview: Omit<InterviewRound, "id" | "createdAt"> = {
        roundNumber: existingRounds + 1,
        roundName,
        scheduledAt,
        duration: formData.duration,
        meetingLink: generatedMeetLink,
        interviewers: formData.interviewers,
        // Backward compatibility - use first interviewer for legacy fields
        interviewerName: formData.interviewers[0]?.name || "",
        interviewerEmail: formData.interviewers[0]?.email || "",
        status: "Scheduled",
        feedbackSubmitted: false
      };

      await onSchedule(interview);
      setCalendarStatus("success");

      // Small delay to show success state before closing
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError("Failed to schedule interview. Please try again.");
      setCalendarStatus("failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Create Google Calendar event with Google Meet via Apps Script
  const createCalendarEventWithMeet = async (data: {
    candidateName: string;
    candidateEmail: string;
    jobTitle: string;
    roundName: string;
    scheduledAt: Date;
    duration: number;
    interviewers: Interviewer[];
  }): Promise<{ meetLink?: string; eventId?: string } | null> => {
    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
    if (!scriptUrl) {
      console.warn("Google Script URL not configured");
      return null;
    }

    try {
      const payload = {
        action: "createInterviewEvent",
        ...data,
        scheduledAt: data.scheduledAt.toISOString()
      };

      console.log("Sending interview data with interviewers:", payload.interviewers);
      console.log("Total interviewers:", payload.interviewers.length);

      // Use no-cors mode to avoid CORS issues with Google Apps Script
      await fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify(payload)
      });

      // With no-cors mode, we can't read the response
      // But Google Apps Script will create the calendar event and send emails
      // Return success - the Meet link will be in the calendar invite
      return { meetLink: "", eventId: "created" };
    } catch (error) {
      console.error("Failed to create calendar event:", error);
      // Don't fail completely - interview can still be scheduled without calendar
      return { meetLink: "", eventId: "" };
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Schedule Interview</h2>
              <p className="text-sm text-gray-500">
                Round {existingRounds + 1} for {application.candidateName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Candidate Info */}
          <div className="bg-blue-50 rounded-xl p-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                {application.candidateName.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="font-medium text-gray-900">{application.candidateName}</p>
                <p className="text-sm text-gray-600">{application.jobTitle}</p>
              </div>
            </div>
          </div>

          {/* Pipeline Progress */}
          {pipeline && pipeline.rounds.length > 0 && (
            <div className="bg-purple-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">
                  {application.department} Interview Pipeline
                </span>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {pipeline.rounds.map((round, idx) => (
                  <div key={round.id} className="flex items-center">
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      idx + 1 < existingRounds + 1
                        ? "bg-green-100 text-green-700"
                        : idx + 1 === existingRounds + 1
                        ? "bg-purple-200 text-purple-800 ring-2 ring-purple-400"
                        : "bg-gray-100 text-gray-500"
                    }`}>
                      {idx + 1 < existingRounds + 1 && <CheckCircle className="w-3 h-3 inline mr-1" />}
                      {round.roundName}
                    </div>
                    {idx < pipeline.rounds.length - 1 && (
                      <div className="w-4 h-0.5 bg-gray-300 mx-1" />
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-purple-600 mt-2">
                Scheduling Round {existingRounds + 1} of {pipeline.totalRounds}
              </p>
            </div>
          )}

          {/* Round Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Interview Round
            </label>
            {pipelineLoading ? (
              <div className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50">
                <div className="flex items-center gap-2 text-gray-500">
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  Loading pipeline...
                </div>
              </div>
            ) : (
              <>
                <select
                  value={formData.roundName}
                  onChange={(e) => {
                    const selectedRound = pipeline?.rounds.find(r => r.roundName === e.target.value);
                    setFormData({
                      ...formData,
                      roundName: e.target.value,
                      duration: selectedRound?.defaultDuration || formData.duration
                    });
                  }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {/* Show pipeline rounds if available */}
                  {pipeline && pipeline.rounds.length > 0 ? (
                    <>
                      <optgroup label={`${application.department} Pipeline Rounds`}>
                        {pipeline.rounds.map((round) => (
                          <option key={round.id} value={round.roundName}>
                            {round.roundName} ({round.defaultDuration} min)
                            {round.roundNumber === existingRounds + 1 ? " - Next" : ""}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Other Rounds">
                        {DEFAULT_ROUND_TYPES.filter(type =>
                          !pipeline.rounds.some(r => r.roundName === type)
                        ).map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </optgroup>
                    </>
                  ) : (
                    /* Fallback to default rounds */
                    DEFAULT_ROUND_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))
                  )}
                </select>
                {formData.roundName === "Custom" && (
                  <input
                    type="text"
                    placeholder="Enter custom round name"
                    value={formData.customRoundName}
                    onChange={(e) => setFormData({ ...formData, customRoundName: e.target.value })}
                    className="w-full mt-2 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                )}
                {/* Show round description if available */}
                {nextPipelineRound?.description && formData.roundName === nextPipelineRound.roundName && (
                  <p className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                    <Info className="w-3 h-3 inline mr-1" />
                    {nextPipelineRound.description}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="w-4 h-4 inline mr-1" />
                Date
              </label>
              <input
                type="date"
                min={today}
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Clock className="w-4 h-4 inline mr-1" />
                Time
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration
            </label>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, duration: d.value })}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    formData.duration === d.value
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interviewers Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="w-4 h-4 inline mr-1" />
              Add Interviewers
              <span className="text-xs text-gray-500 ml-2 font-normal">
                (You can add multiple interviewers)
              </span>
            </label>
            <EmailSuggestionInput
              selectedInterviewers={formData.interviewers}
              onInterviewersChange={(interviewers) =>
                setFormData({ ...formData, interviewers })
              }
              employees={EMPLOYEES}
              placeholder="Type name or email to add interviewers..."
            />
            {formData.interviewers.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                {formData.interviewers.length} interviewer{formData.interviewers.length > 1 ? 's' : ''} added
              </p>
            )}
          </div>

          {/* Google Calendar Integration Info */}
          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 border border-blue-100">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <CalendarPlus className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 text-sm">Auto Google Calendar & Meet</h4>
                <p className="text-xs text-gray-600 mt-1">
                  When you schedule, we'll automatically:
                </p>
                <ul className="text-xs text-gray-600 mt-2 space-y-1">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    Create Google Calendar event with Google Meet link
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    Send calendar invite to candidate ({application.email})
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    Send calendar invite to all interviewers
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Success Message */}
          {calendarStatus === "success" && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-green-700 font-medium">
                <CheckCircle className="w-5 h-5" />
                Interview Scheduled Successfully!
              </div>
              <p className="text-sm text-green-600 mt-2">
                Calendar invites with Google Meet link will be sent to candidate and {formData.interviewers.length} interviewer{formData.interviewers.length > 1 ? 's' : ''}.
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || calendarStatus === "success"}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-colors disabled:cursor-not-allowed ${
              calendarStatus === "success"
                ? "bg-green-600 text-white"
                : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            }`}
          >
            {calendarStatus === "creating" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating Calendar Event & Meet Link...
              </>
            ) : calendarStatus === "success" ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Interview Scheduled!
              </>
            ) : (
              <>
                <CalendarPlus className="w-5 h-5" />
                Schedule Interview with Google Meet
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
