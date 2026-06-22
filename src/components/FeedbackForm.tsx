"use client";

import { useState } from "react";
import { InterviewFeedback, InterviewRound } from "@/types";
import {
  X,
  Star,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  CheckCircle
} from "lucide-react";

interface FeedbackFormProps {
  interview: InterviewRound;
  candidateName: string;
  onClose: () => void;
  onSubmit: (feedback: InterviewFeedback) => Promise<void>;
}

const RECOMMENDATIONS = [
  { value: "Strongly Hire", color: "bg-green-600", label: "Strongly Hire" },
  { value: "Hire", color: "bg-green-500", label: "Hire" },
  { value: "Maybe", color: "bg-yellow-500", label: "Maybe" },
  { value: "No Hire", color: "bg-red-400", label: "No Hire" },
  { value: "Strong No Hire", color: "bg-red-600", label: "Strong No Hire" }
] as const;

export default function FeedbackForm({
  interview,
  candidateName,
  onClose,
  onSubmit
}: FeedbackFormProps) {
  const [formData, setFormData] = useState({
    rating: 0,
    technicalSkills: 0,
    communication: 0,
    cultureFit: 0,
    strengths: "",
    weaknesses: "",
    decision: "" as "Selected" | "Rejected" | "",
    recommendation: "" as InterviewFeedback["recommendation"] | "",
    notes: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.rating === 0) {
      setError("Please provide an overall rating");
      return;
    }
    if (!formData.decision) {
      setError("Please select a decision: Select or Reject");
      return;
    }
    if (!formData.strengths.trim()) {
      setError("Please mention candidate's strengths");
      return;
    }

    setLoading(true);

    try {
      const feedback: InterviewFeedback = {
        rating: formData.rating,
        technicalSkills: formData.technicalSkills || undefined,
        communication: formData.communication || undefined,
        cultureFit: formData.cultureFit || undefined,
        strengths: formData.strengths,
        weaknesses: formData.weaknesses,
        decision: formData.decision as "Selected" | "Rejected",
        recommendation: formData.recommendation || undefined,
        notes: formData.notes,
        submittedAt: new Date()
      };

      await onSubmit(feedback);
      onClose();
    } catch (err) {
      setError("Failed to submit feedback. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const StarRating = ({
    value,
    onChange,
    label
  }: {
    value: number;
    onChange: (v: number) => void;
    label: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 transition-transform hover:scale-110"
          >
            <Star
              className={`w-6 h-6 ${
                star <= value
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
        {value > 0 && (
          <span className="ml-2 text-sm text-gray-500">{value}/5</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Interview Feedback</h2>
              <p className="text-sm text-gray-500">
                {interview.roundName} - {candidateName}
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
        <form onSubmit={handleSubmit} className="p-4 space-y-5">
          {/* Interview Details */}
          <div className="bg-blue-50 rounded-xl p-3 text-sm">
            <p className="text-gray-700">
              <span className="font-medium">Interview Date:</span>{" "}
              {interview.scheduledAt.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              })}
            </p>
            <p className="text-gray-700 mt-1">
              <span className="font-medium">Interviewer:</span>{" "}
              {interview.interviewers && interview.interviewers.length > 0
                ? interview.interviewers.map((i) => i.name).join(", ")
                : interview.interviewerName || "Not assigned"}
            </p>
          </div>

          {/* Overall Rating */}
          <StarRating
            value={formData.rating}
            onChange={(v) => setFormData({ ...formData, rating: v })}
            label="Overall Rating *"
          />

          {/* Decision - drives the pipeline */}
          <div className="border-t border-gray-100 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Decision for this round *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, decision: "Selected" })}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                  formData.decision === "Selected"
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-white text-green-700 border-green-200 hover:border-green-400"
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                Select
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, decision: "Rejected" })}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                  formData.decision === "Rejected"
                    ? "bg-red-600 text-white border-red-600"
                    : "bg-white text-red-600 border-red-200 hover:border-red-400"
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
                Reject
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Select moves the candidate to the next round (or Hired if final). Reject stops the process and emails the candidate.
            </p>
          </div>

          {/* Detailed Ratings */}
          <div className="space-y-3 border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700">Detailed Scores (Optional)</p>
            <div className="grid grid-cols-1 gap-3">
              <StarRating
                value={formData.technicalSkills}
                onChange={(v) => setFormData({ ...formData, technicalSkills: v })}
                label="Technical Skills"
              />
              <StarRating
                value={formData.communication}
                onChange={(v) => setFormData({ ...formData, communication: v })}
                label="Communication"
              />
              <StarRating
                value={formData.cultureFit}
                onChange={(v) => setFormData({ ...formData, cultureFit: v })}
                label="Culture Fit"
              />
            </div>
          </div>

          {/* Strengths */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <ThumbsUp className="w-4 h-4 inline mr-1 text-green-600" />
              Key Strengths *
            </label>
            <textarea
              placeholder="What were the candidate's strengths?"
              value={formData.strengths}
              onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
          </div>

          {/* Weaknesses */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <ThumbsDown className="w-4 h-4 inline mr-1 text-red-500" />
              Areas of Improvement
            </label>
            <textarea
              placeholder="Any concerns or areas for improvement?"
              value={formData.weaknesses}
              onChange={(e) => setFormData({ ...formData, weaknesses: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Recommendation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hiring Recommendation <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {RECOMMENDATIONS.map((rec) => (
                <button
                  key={rec.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, recommendation: rec.value })}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.recommendation === rec.value
                      ? `${rec.color} text-white`
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {rec.label}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <MessageSquare className="w-4 h-4 inline mr-1" />
              Additional Notes
            </label>
            <textarea
              placeholder="Any other observations or comments..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Submit Feedback
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
