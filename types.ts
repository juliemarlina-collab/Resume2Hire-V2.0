
export enum AppView {
  LANDING = 'LANDING',
  AUTH = 'AUTH',
  INTRO = 'INTRO',
  LECTURER_LOGIN = 'LECTURER_LOGIN',
  DASHBOARD = 'DASHBOARD',
  BOOTCAMP = 'BOOTCAMP',
  FINALIZATION = 'FINALIZATION',
  COMPLETION = 'COMPLETION',
  LECTURER_DASHBOARD = 'LECTURER_DASHBOARD',
  LEADERBOARD = 'LEADERBOARD',
  QUIZ = 'QUIZ',
  PRACTICE = 'PRACTICE'
}

export interface BootcampStep {
  title: string;
  desc: string;
  coach: string;
  example: string;
  do: string;
  dont: string;
}

export interface Keyword {
  text: string;
  category: 'Skills/Tools' | 'Responsibilities' | 'Soft Skills' | 'Industry Terms';
}

export interface FeedbackItem {
  missionId: string;
  code: string;
  severity: 'must' | 'should';
  message: string;
}

export interface Evidence {
  learningMode: string;
  jobTitle: string;
  company: string;
  jobAdUrl: string;
  jobRequirements: string;
  oldResumeUrl: string;
  certificatesUrl: string;
}
export interface ResumeData {
  contact: string;
  objective: string;
  education: string;
  projects: string;
  work: string;
  activities: string;
  skills: string;
  references: string;
  keywords: Keyword[];
  evidence?: Evidence;
  photo?: string;
  scoreVersion?: string;
  atsScore?: number;
  templateId?: string;
}

export interface Submission {
  submissionId: string;
  regNo: string;
  fullName?: string;
  heroName?: string;
  attemptNo: number;
  timestamp: number;
  templateId?: string;
  photoUrl?: string;
  keywordsJson?: string;
  missionsJson?: string;
  referencesJson?: string;
  evidenceJson?: string;
  atsLiveJson?: string;
  status: 'pending' | 'approved' | 'rejected' | 'revising';
  reviewedAt?: number;
  reviewer?: string;
  lecturerFeedbackJson?: string;
  atsScore?: number;
}

export interface User {
  regNo: string;
  fullName: string;
  heroName: string;
  email: string;
  program?: string;
  studentKey?: string;
  isLoggedIn: boolean;
  status: 'draft' | 'approved' | 'rejected' | 'pending' | 'revising';
  lecturerFeedback?: string;
  feedbackItems?: FeedbackItem[];
}
