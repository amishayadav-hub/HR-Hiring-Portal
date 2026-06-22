import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  DocumentData
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { Job, Application, Department, ApplicationStatus, DepartmentFormConfig, CustomField, HRUser, ActivityLog, ActivityAction, InterviewRound, InterviewFeedback, DepartmentInterviewPipeline, InterviewRoundTemplate } from "@/types";

// ============ JOBS COLLECTION ============

const jobsCollection = collection(db, "jobs");

// Create a new job
export async function createJob(jobData: Omit<Job, "id" | "createdAt" | "updatedAt">) {
  const now = Timestamp.now();
  const docRef = await addDoc(jobsCollection, {
    ...jobData,
    createdAt: now,
    updatedAt: now
  });
  return docRef.id;
}

// Update a job
export async function updateJob(jobId: string, jobData: Partial<Job>) {
  const jobRef = doc(db, "jobs", jobId);
  await updateDoc(jobRef, {
    ...jobData,
    updatedAt: Timestamp.now()
  });
}

// Delete a job
export async function deleteJob(jobId: string) {
  const jobRef = doc(db, "jobs", jobId);
  await deleteDoc(jobRef);
}

// Get all jobs
export async function getAllJobs(): Promise<Job[]> {
  const q = query(jobsCollection, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToJob(doc.id, doc.data()));
}

// Get active jobs only
export async function getActiveJobs(): Promise<Job[]> {
  const q = query(
    jobsCollection,
    where("isActive", "==", true),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToJob(doc.id, doc.data()));
}

// Get jobs by department
export async function getJobsByDepartment(department: Department): Promise<Job[]> {
  const q = query(
    jobsCollection,
    where("department", "==", department),
    where("isActive", "==", true),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToJob(doc.id, doc.data()));
}

// Get single job
export async function getJob(jobId: string): Promise<Job | null> {
  const jobRef = doc(db, "jobs", jobId);
  const snapshot = await getDoc(jobRef);
  if (!snapshot.exists()) return null;
  return convertDocToJob(snapshot.id, snapshot.data());
}

// Real-time listener for jobs
export function subscribeToJobs(callback: (jobs: Job[]) => void) {
  const q = query(jobsCollection, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const jobs = snapshot.docs.map(doc => convertDocToJob(doc.id, doc.data()));
    callback(jobs);
  });
}

// Real-time listener for active jobs only
export function subscribeToActiveJobs(callback: (jobs: Job[]) => void) {
  const q = query(
    jobsCollection,
    where("isActive", "==", true),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const jobs = snapshot.docs.map(doc => convertDocToJob(doc.id, doc.data()));
    callback(jobs);
  });
}

// Helper to convert Firestore doc to Job type
function convertDocToJob(id: string, data: DocumentData): Job {
  return {
    id,
    title: data.title,
    department: data.department,
    description: data.description,
    skills: data.skills || [],
    education: data.education,
    experience: data.experience,
    location: data.location,
    type: data.type,
    salary: data.salary,
    isActive: data.isActive,
    customFields: data.customFields || [],
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date()
  };
}

// ============ APPLICATIONS COLLECTION ============

const applicationsCollection = collection(db, "applications");

// Create a new application
export async function createApplication(
  applicationData: Omit<Application, "id" | "createdAt" | "updatedAt" | "status">
) {
  const now = Timestamp.now();
  const docRef = await addDoc(applicationsCollection, {
    ...applicationData,
    status: "New",
    createdAt: now,
    updatedAt: now
  });
  return docRef.id;
}

// Update application status
export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
) {
  const appRef = doc(db, "applications", applicationId);
  await updateDoc(appRef, {
    status,
    updatedAt: Timestamp.now()
  });
}

// Delete application
export async function deleteApplication(applicationId: string) {
  const appRef = doc(db, "applications", applicationId);
  await deleteDoc(appRef);
}

// Get all applications
export async function getAllApplications(): Promise<Application[]> {
  const q = query(applicationsCollection, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToApplication(doc.id, doc.data()));
}

// Get applications by department
export async function getApplicationsByDepartment(
  department: Department
): Promise<Application[]> {
  const q = query(
    applicationsCollection,
    where("department", "==", department),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToApplication(doc.id, doc.data()));
}

// Get applications for a specific job
export async function getApplicationsForJob(jobId: string): Promise<Application[]> {
  const q = query(
    applicationsCollection,
    where("jobId", "==", jobId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToApplication(doc.id, doc.data()));
}

// Real-time listener for all applications
export function subscribeToApplications(callback: (applications: Application[]) => void) {
  const q = query(applicationsCollection, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const applications = snapshot.docs.map(doc =>
      convertDocToApplication(doc.id, doc.data())
    );
    callback(applications);
  });
}

// Helper to convert Firestore doc to Application type
function convertDocToApplication(id: string, data: DocumentData): Application {
  // Convert interviews array if it exists
  const interviews = data.interviews?.map((interview: DocumentData) => ({
    ...interview,
    scheduledAt: interview.scheduledAt?.toDate() || new Date(),
    createdAt: interview.createdAt?.toDate() || new Date(),
    feedback: interview.feedback ? {
      ...interview.feedback,
      submittedAt: interview.feedback.submittedAt?.toDate() || new Date()
    } : undefined
  })) || [];

  return {
    id,
    jobId: data.jobId,
    jobTitle: data.jobTitle,
    department: data.department,
    candidateName: data.candidateName,
    email: data.email,
    phone: data.phone,
    resumeUrl: data.resumeUrl,
    resumeLink: data.resumeLink,
    coverLetter: data.coverLetter,
    customFieldValues: data.customFieldValues || {},
    status: data.status,
    referred: data.referred || false,
    viewedAt: data.viewedAt?.toDate() || undefined,
    interviews: interviews,
    currentRound: data.currentRound || 0,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date()
  };
}

// Mark application as viewed (first time viewing)
export async function markApplicationViewed(applicationId: string) {
  const appRef = doc(db, "applications", applicationId);
  const snapshot = await getDoc(appRef);
  if (snapshot.exists() && !snapshot.data().viewedAt) {
    await updateDoc(appRef, {
      viewedAt: Timestamp.now()
    });
  }
}

// Get old unviewed applications (older than specified days)
export async function getOldUnviewedApplications(daysOld: number = 7): Promise<Application[]> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  const cutoffTimestamp = Timestamp.fromDate(cutoffDate);

  const q = query(
    applicationsCollection,
    where("createdAt", "<", cutoffTimestamp),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);
  const applications = snapshot.docs.map(doc => convertDocToApplication(doc.id, doc.data()));

  // Filter only unviewed applications (viewedAt is null/undefined) with status "New"
  return applications.filter(app => !app.viewedAt && app.status === "New");
}

// Delete old unviewed applications
export async function deleteOldUnviewedApplications(daysOld: number = 7): Promise<number> {
  const oldApps = await getOldUnviewedApplications(daysOld);
  let deletedCount = 0;

  for (const app of oldApps) {
    try {
      await deleteApplication(app.id);
      deletedCount++;
    } catch (error) {
      console.error(`Failed to delete application ${app.id}:`, error);
    }
  }

  return deletedCount;
}

// ============ FILE UPLOAD ============

// Upload resume file
export async function uploadResume(file: File, applicationId: string): Promise<string> {
  const fileRef = ref(storage, `resumes/${applicationId}/${file.name}`);
  await uploadBytes(fileRef, file);
  const downloadUrl = await getDownloadURL(fileRef);
  return downloadUrl;
}

// ============ DEPARTMENT FORM CONFIGURATIONS ============

const departmentFormsCollection = collection(db, "departmentForms");

// Get or create department form config
export async function getDepartmentFormConfig(department: Department): Promise<DepartmentFormConfig | null> {
  const q = query(departmentFormsCollection, where("department", "==", department));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const docSnapshot = snapshot.docs[0];
  return convertDocToDepartmentForm(docSnapshot.id, docSnapshot.data());
}

// Save department form config
export async function saveDepartmentFormConfig(
  department: Department,
  customFields: CustomField[]
): Promise<string> {
  const existing = await getDepartmentFormConfig(department);
  const now = Timestamp.now();

  if (existing) {
    const docRef = doc(db, "departmentForms", existing.id);
    await updateDoc(docRef, {
      customFields,
      updatedAt: now
    });
    return existing.id;
  } else {
    const docRef = await addDoc(departmentFormsCollection, {
      department,
      customFields,
      createdAt: now,
      updatedAt: now
    });
    return docRef.id;
  }
}

// Get all department form configs
export async function getAllDepartmentFormConfigs(): Promise<DepartmentFormConfig[]> {
  const snapshot = await getDocs(departmentFormsCollection);
  return snapshot.docs.map(docSnapshot => convertDocToDepartmentForm(docSnapshot.id, docSnapshot.data()));
}

// Subscribe to department form configs
export function subscribeToDepartmentForms(callback: (configs: DepartmentFormConfig[]) => void) {
  return onSnapshot(departmentFormsCollection, (snapshot) => {
    const configs = snapshot.docs.map(docSnapshot => convertDocToDepartmentForm(docSnapshot.id, docSnapshot.data()));
    callback(configs);
  });
}

// Helper to convert Firestore doc to DepartmentFormConfig type
function convertDocToDepartmentForm(id: string, data: DocumentData): DepartmentFormConfig {
  return {
    id,
    department: data.department,
    customFields: data.customFields || [],
    isHiring: data.isHiring !== false, // Default to true if not set
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date()
  };
}

// Update department hiring status
export async function updateDepartmentHiringStatus(
  department: Department,
  isHiring: boolean
): Promise<void> {
  const existing = await getDepartmentFormConfig(department);
  const now = Timestamp.now();

  if (existing) {
    const docRef = doc(db, "departmentForms", existing.id);
    await updateDoc(docRef, {
      isHiring,
      updatedAt: now
    });
  } else {
    // Create new config with isHiring
    await addDoc(departmentFormsCollection, {
      department,
      customFields: [],
      isHiring,
      createdAt: now,
      updatedAt: now
    });
  }
}

// ============ FORM RESPONSES (Subcollection) ============

export interface FormResponse {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  candidateName: string;
  email: string;
  phone: string;
  fieldValues: Record<string, string | string[] | boolean>;
  createdAt: Date;
}

// Save form response to departmentForms/{deptId}/responses subcollection
export async function saveFormResponse(
  department: Department,
  responseData: Omit<FormResponse, "id" | "createdAt">
): Promise<string> {
  const deptConfig = await getDepartmentFormConfig(department);

  // If no department config exists, create one first
  let deptId = deptConfig?.id;
  if (!deptId) {
    deptId = await saveDepartmentFormConfig(department, []);
  }

  const responsesCollection = collection(db, "departmentForms", deptId, "responses");
  const now = Timestamp.now();

  const docRef = await addDoc(responsesCollection, {
    ...responseData,
    createdAt: now
  });

  return docRef.id;
}

// Get all responses for a department
export async function getDepartmentResponses(department: Department): Promise<FormResponse[]> {
  const deptConfig = await getDepartmentFormConfig(department);
  if (!deptConfig) return [];

  const responsesCollection = collection(db, "departmentForms", deptConfig.id, "responses");
  const q = query(responsesCollection, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map(docSnapshot => convertDocToFormResponse(docSnapshot.id, docSnapshot.data()));
}

// Subscribe to department responses
export function subscribeToDepartmentResponses(
  department: Department,
  callback: (responses: FormResponse[]) => void
) {
  // First get the department config to get the document ID
  getDepartmentFormConfig(department).then(deptConfig => {
    if (!deptConfig) {
      callback([]);
      return;
    }

    const responsesCollection = collection(db, "departmentForms", deptConfig.id, "responses");
    const q = query(responsesCollection, orderBy("createdAt", "desc"));

    onSnapshot(q, (snapshot) => {
      const responses = snapshot.docs.map(docSnapshot =>
        convertDocToFormResponse(docSnapshot.id, docSnapshot.data())
      );
      callback(responses);
    });
  });
}

// Get all responses across all departments
export async function getAllFormResponses(): Promise<{ department: Department; responses: FormResponse[] }[]> {
  const configs = await getAllDepartmentFormConfigs();
  const results: { department: Department; responses: FormResponse[] }[] = [];

  for (const config of configs) {
    const responses = await getDepartmentResponses(config.department);
    results.push({
      department: config.department,
      responses
    });
  }

  return results;
}

// Helper to convert Firestore doc to FormResponse type
function convertDocToFormResponse(id: string, data: DocumentData): FormResponse {
  return {
    id,
    applicationId: data.applicationId,
    jobId: data.jobId,
    jobTitle: data.jobTitle,
    candidateName: data.candidateName,
    email: data.email,
    phone: data.phone,
    fieldValues: data.fieldValues || {},
    createdAt: data.createdAt?.toDate() || new Date()
  };
}

// ============ USERS COLLECTION ============

const usersCollection = collection(db, "users");

// Save or update user on login
export async function saveUser(userData: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}): Promise<void> {
  const userRef = doc(db, "users", userData.uid);
  const snapshot = await getDoc(userRef);
  const now = Timestamp.now();

  if (snapshot.exists()) {
    // Update last login time
    await updateDoc(userRef, {
      lastLoginAt: now,
      displayName: userData.displayName,
      photoURL: userData.photoURL || null
    });
  } else {
    // Create new user
    const { setDoc } = await import("firebase/firestore");
    await setDoc(userRef, {
      uid: userData.uid,
      email: userData.email,
      displayName: userData.displayName,
      photoURL: userData.photoURL || null,
      role: "hr",
      createdAt: now,
      lastLoginAt: now
    });
  }
}

// Get all users
export async function getAllUsers(): Promise<HRUser[]> {
  const q = query(usersCollection, orderBy("lastLoginAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => convertDocToUser(doc.id, doc.data()));
}

// Subscribe to users
export function subscribeToUsers(callback: (users: HRUser[]) => void) {
  const q = query(usersCollection, orderBy("lastLoginAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map(doc => convertDocToUser(doc.id, doc.data()));
    callback(users);
  });
}

// Helper to convert Firestore doc to HRUser type
function convertDocToUser(id: string, data: DocumentData): HRUser {
  return {
    uid: id,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL,
    role: data.role || "hr",
    lastLoginAt: data.lastLoginAt?.toDate() || undefined,
    createdAt: data.createdAt?.toDate() || undefined
  };
}

// ============ ACTIVITY LOGS COLLECTION ============

const activityLogsCollection = collection(db, "activityLogs");

// Log an activity
export async function logActivity(logData: {
  userId: string;
  userEmail: string;
  userName: string;
  action: ActivityAction;
  details: string;
  targetType?: "job" | "application" | "department";
  targetId?: string;
}): Promise<void> {
  await addDoc(activityLogsCollection, {
    ...logData,
    createdAt: Timestamp.now()
  });
}

// Get activity logs (with optional limit)
export async function getActivityLogs(limitCount: number = 100): Promise<ActivityLog[]> {
  const q = query(activityLogsCollection, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.slice(0, limitCount).map(doc => convertDocToActivityLog(doc.id, doc.data()));
}

// Subscribe to activity logs
export function subscribeToActivityLogs(callback: (logs: ActivityLog[]) => void, limitCount: number = 100) {
  const q = query(activityLogsCollection, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const logs = snapshot.docs.slice(0, limitCount).map(doc => convertDocToActivityLog(doc.id, doc.data()));
    callback(logs);
  });
}

// Helper to convert Firestore doc to ActivityLog type
function convertDocToActivityLog(id: string, data: DocumentData): ActivityLog {
  return {
    id,
    userId: data.userId,
    userEmail: data.userEmail,
    userName: data.userName,
    action: data.action,
    details: data.details,
    targetType: data.targetType,
    targetId: data.targetId,
    createdAt: data.createdAt?.toDate() || new Date()
  };
}

// ============ INTERVIEW SCHEDULING ============

// Schedule a new interview round for an application
export async function scheduleInterview(
  applicationId: string,
  interviewData: Omit<InterviewRound, "id" | "createdAt">
): Promise<string> {
  const appRef = doc(db, "applications", applicationId);
  const snapshot = await getDoc(appRef);

  if (!snapshot.exists()) {
    throw new Error("Application not found");
  }

  const appData = snapshot.data();
  const existingInterviews = appData.interviews || [];

  const newInterview = {
    ...interviewData,
    id: `interview_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    scheduledAt: Timestamp.fromDate(interviewData.scheduledAt),
    createdAt: Timestamp.now()
  };

  await updateDoc(appRef, {
    interviews: [...existingInterviews, newInterview],
    currentRound: interviewData.roundNumber,
    updatedAt: Timestamp.now()
  });

  return newInterview.id;
}

// Update interview status
export async function updateInterviewStatus(
  applicationId: string,
  interviewId: string,
  status: InterviewRound["status"]
): Promise<void> {
  const appRef = doc(db, "applications", applicationId);
  const snapshot = await getDoc(appRef);

  if (!snapshot.exists()) {
    throw new Error("Application not found");
  }

  const appData = snapshot.data();
  const interviews = appData.interviews || [];

  const updatedInterviews = interviews.map((interview: DocumentData) => {
    if (interview.id === interviewId) {
      return { ...interview, status };
    }
    return interview;
  });

  await updateDoc(appRef, {
    interviews: updatedInterviews,
    updatedAt: Timestamp.now()
  });
}

// Submit feedback for an interview
export async function submitInterviewFeedback(
  applicationId: string,
  interviewId: string,
  feedback: InterviewFeedback
): Promise<void> {
  const appRef = doc(db, "applications", applicationId);
  const snapshot = await getDoc(appRef);

  if (!snapshot.exists()) {
    throw new Error("Application not found");
  }

  const appData = snapshot.data();
  const interviews = appData.interviews || [];

  // Build a clean feedback object — Firestore rejects `undefined` values, so
  // only include optional fields when they actually have a value.
  const cleanFeedback: Record<string, unknown> = {
    rating: feedback.rating,
    strengths: feedback.strengths,
    weaknesses: feedback.weaknesses ?? "",
    decision: feedback.decision,
    notes: feedback.notes ?? "",
    submittedAt: Timestamp.fromDate(feedback.submittedAt)
  };
  if (feedback.technicalSkills !== undefined) cleanFeedback.technicalSkills = feedback.technicalSkills;
  if (feedback.communication !== undefined) cleanFeedback.communication = feedback.communication;
  if (feedback.cultureFit !== undefined) cleanFeedback.cultureFit = feedback.cultureFit;
  if (feedback.recommendation !== undefined) cleanFeedback.recommendation = feedback.recommendation;

  const updatedInterviews = interviews.map((interview: DocumentData) => {
    if (interview.id === interviewId) {
      return {
        ...interview,
        status: "Completed",
        feedbackSubmitted: true,
        feedback: cleanFeedback
      };
    }
    return interview;
  });

  await updateDoc(appRef, {
    interviews: updatedInterviews,
    updatedAt: Timestamp.now()
  });
}

// Cancel an interview
export async function cancelInterview(
  applicationId: string,
  interviewId: string
): Promise<void> {
  await updateInterviewStatus(applicationId, interviewId, "Cancelled");
}

// Get application with interviews
export async function getApplicationWithInterviews(applicationId: string): Promise<Application | null> {
  const appRef = doc(db, "applications", applicationId);
  const snapshot = await getDoc(appRef);

  if (!snapshot.exists()) return null;

  return convertDocToApplication(snapshot.id, snapshot.data());
}

// ============ DEPARTMENT INTERVIEW PIPELINE ============

const interviewPipelinesCollection = collection(db, "interviewPipelines");

// Get interview pipeline for a department
export async function getDepartmentInterviewPipeline(department: Department): Promise<DepartmentInterviewPipeline | null> {
  const q = query(interviewPipelinesCollection, where("department", "==", department));
  const snapshot = await getDocs(q);

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    department: data.department,
    rounds: data.rounds || [],
    totalRounds: data.totalRounds || 0,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date()
  };
}

// Create or update department interview pipeline
export async function saveDepartmentInterviewPipeline(
  department: Department,
  rounds: InterviewRoundTemplate[]
): Promise<string> {
  const existing = await getDepartmentInterviewPipeline(department);

  if (existing) {
    // Update existing
    const pipelineRef = doc(db, "interviewPipelines", existing.id);
    await updateDoc(pipelineRef, {
      rounds,
      totalRounds: rounds.length,
      updatedAt: Timestamp.now()
    });
    return existing.id;
  } else {
    // Create new
    const docRef = await addDoc(interviewPipelinesCollection, {
      department,
      rounds,
      totalRounds: rounds.length,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  }
}

// Get all department interview pipelines
export async function getAllInterviewPipelines(): Promise<DepartmentInterviewPipeline[]> {
  const snapshot = await getDocs(interviewPipelinesCollection);

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      department: data.department,
      rounds: data.rounds || [],
      totalRounds: data.totalRounds || 0,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date()
    };
  });
}

// Subscribe to department interview pipelines
export function subscribeToInterviewPipelines(callback: (pipelines: DepartmentInterviewPipeline[]) => void) {
  return onSnapshot(interviewPipelinesCollection, (snapshot) => {
    const pipelines = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        department: data.department,
        rounds: data.rounds || [],
        totalRounds: data.totalRounds || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      };
    });
    callback(pipelines);
  });
}

// Delete department interview pipeline
export async function deleteDepartmentInterviewPipeline(pipelineId: string): Promise<void> {
  await deleteDoc(doc(db, "interviewPipelines", pipelineId));
}
