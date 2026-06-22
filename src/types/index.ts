// Custom form field types
export type FieldType = "text" | "textarea" | "number" | "email" | "phone" | "dropdown" | "checkbox" | "radio" | "file" | "date";

// Custom form field definition
export interface CustomField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[]; // For dropdown, checkbox (multiple choice), and radio (single choice)
  order: number;
}

// Department form configuration
export interface DepartmentFormConfig {
  id: string;
  department: Department;
  customFields: CustomField[];
  isHiring: boolean; // Toggle to show/hide on careers website
  createdAt: Date;
  updatedAt: Date;
}

// Job posting type
export interface Job {
  id: string;
  title: string;
  department: Department;
  description: string;
  skills: string[];
  education: string;
  experience: string;
  location: string;
  type: JobType;
  salary?: string;
  isActive: boolean;
  customFields?: CustomField[]; // Job-specific custom fields
  createdAt: Date;
  updatedAt: Date;
}

// Interview pipeline round template (for department configuration)
export interface InterviewRoundTemplate {
  id: string;
  roundNumber: number;
  roundName: string; // e.g., "Technical Round 1", "HR Round", "Final Round"
  defaultDuration: number; // default duration in minutes
  description?: string; // What this round is about
  isRequired: boolean; // Can this round be skipped?
}

// Department interview pipeline configuration
export interface DepartmentInterviewPipeline {
  id: string;
  department: Department;
  rounds: InterviewRoundTemplate[];
  totalRounds: number;
  createdAt: Date;
  updatedAt: Date;
}

// Interviewer type
export interface Interviewer {
  name: string;
  email: string;
  role?: string; // e.g., "Manager", "Founder", "HR"
}

// Interview round type
export interface InterviewRound {
  id: string;
  roundNumber: number;
  roundName: string; // e.g., "Technical Round", "HR Round", "Final Round"
  scheduledAt: Date;
  duration: number; // in minutes
  meetingLink?: string; // Google Meet or other video call link
  interviewers: Interviewer[]; // Support multiple interviewers
  // Legacy fields for backward compatibility
  interviewerName?: string;
  interviewerEmail?: string;
  status: "Scheduled" | "Completed" | "Cancelled" | "Rescheduled";
  feedbackSubmitted?: boolean;
  feedback?: InterviewFeedback;
  createdAt: Date;
}

// Interview feedback type
export interface InterviewFeedback {
  rating: number; // 1-5
  technicalSkills?: number; // 1-5
  communication?: number; // 1-5
  cultureFit?: number; // 1-5
  strengths: string;
  weaknesses: string;
  // Binary decision that drives the pipeline (select = advance / hire, reject = stop)
  decision: "Selected" | "Rejected";
  recommendation?: "Strongly Hire" | "Hire" | "Maybe" | "No Hire" | "Strong No Hire";
  notes: string;
  submittedAt: Date;
}

// Application type
export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  department: Department;
  candidateName: string;
  email: string;
  phone: string;
  resumeUrl?: string;
  resumeLink?: string;
  coverLetter?: string;
  customFieldValues?: Record<string, string | string[] | boolean>; // Dynamic field responses
  status: ApplicationStatus;
  referred?: boolean; // True when added manually by HR (internal referral)
  viewedAt?: Date; // Track when HR first viewed the application
  interviews?: InterviewRound[]; // Interview rounds for this application
  currentRound?: number; // Current interview round number
  createdAt: Date;
  updatedAt: Date;
}

// Field type options for form builder
export const FIELD_TYPES: { value: FieldType; label: string; description: string }[] = [
  { value: "text", label: "Short Text", description: "Single line text input" },
  { value: "textarea", label: "Long Text", description: "Multi-line text area" },
  { value: "number", label: "Number", description: "Numeric input" },
  { value: "email", label: "Email", description: "Email address field" },
  { value: "phone", label: "Phone", description: "Phone number field" },
  { value: "dropdown", label: "Dropdown", description: "Select one from list" },
  { value: "checkbox", label: "Checkboxes", description: "Select multiple options" },
  { value: "radio", label: "Multiple Choice", description: "Select one option" },
  { value: "file", label: "File Upload", description: "Upload a file" },
  { value: "date", label: "Date", description: "Date picker" }
];

// Department categories
export type Department =
  | "Technical"
  | "Sales"
  | "Marketing"
  | "HR"
  | "Finance"
  | "Operations"
  | "Design"
  | "Customer Support"
  | "Other";

// Job types
export type JobType =
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Internship"
  | "Remote";

// Application status
export type ApplicationStatus =
  | "New"
  | "Reviewing"
  | "Shortlisted"
  | "Interview"
  | "Offered"
  | "Hired"
  | "Rejected";

// User type for HR
export interface HRUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: "admin" | "hr";
  lastLoginAt?: Date;
  createdAt?: Date;
}

// Activity Log type
export type ActivityAction =
  | "login"
  | "logout"
  | "job_created"
  | "job_updated"
  | "job_deleted"
  | "application_status_changed"
  | "application_deleted"
  | "department_config_updated";

export interface ActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  action: ActivityAction;
  details: string;
  targetType?: "job" | "application" | "department";
  targetId?: string;
  createdAt: Date;
}

// Department list for dropdowns
export const DEPARTMENTS: Department[] = [
  "Technical",
  "Sales",
  "Marketing",
  "HR",
  "Finance",
  "Operations",
  "Design",
  "Customer Support",
  "Other"
];

// Job types list
export const JOB_TYPES: JobType[] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
  "Remote"
];

// Application statuses
export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "New",
  "Reviewing",
  "Shortlisted",
  "Interview",
  "Offered",
  "Hired",
  "Rejected"
];
