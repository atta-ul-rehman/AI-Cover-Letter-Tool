// ─── User & Auth ─────────────────────────────────────────────────────────────

/** Subscription tier for a user account */
export type UserTier = 'free' | 'pro';

/** Subscription status from Lemon Squeezy */
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | null;

/** User profile stored in Supabase */
export interface UserProfile {
  id: string;
  email: string;
  tier: UserTier;
  lemon_squeezy_customer_id: string | null;
  lemon_squeezy_subscription_id: string | null;
  subscription_status: SubscriptionStatus;
  created_at: string;
  updated_at: string;
}

// ─── Tools ───────────────────────────────────────────────────────────────────

/** Available tools in the app */
export type ToolSlug =
  | 'cover-letter'
  | 'interview-prep'
  | 'resignation-letter'
  | 'linkedin-summary';

/** Tone options for cover letter generation */
export type CoverLetterTone = 'professional' | 'friendly' | 'confident' | 'creative';

/** Interview type options */
export type InterviewType = 'behavioural' | 'technical' | 'hr' | 'mixed';

/** Resignation letter tone options */
export type ResignationTone = 'professional' | 'grateful' | 'immediate' | 'brief';

/** LinkedIn summary goal options */
export type LinkedInGoal =
  | 'open-to-work'
  | 'building-my-brand'
  | 'thought-leadership'
  | 'just-updating';

// ─── API Payloads ─────────────────────────────────────────────────────────────

/** Request body for cover letter generation */
export interface CoverLetterRequest {
  resume: string;
  jobDescription: string;
  tone: CoverLetterTone;
}

/** Request body for interview prep generation */
export interface InterviewPrepRequest {
  jobTitle: string;
  companyName?: string;
  jobDescription?: string;
  questionCount: 5 | 10 | 15;
  interviewType: InterviewType;
}

/** Request body for resignation letter generation */
export interface ResignationLetterRequest {
  yourName: string;
  companyName: string;
  managerName: string;
  jobTitle: string;
  lastWorkingDay: string; // ISO date string
  tone: ResignationTone;
  reason?: string;
}

/** Request body for LinkedIn summary generation */
export interface LinkedInSummaryRequest {
  jobTitle: string;
  industry: string;
  skillsAndExperience: string;
  goal: LinkedInGoal;
}

// ─── API Responses ────────────────────────────────────────────────────────────

/** A single interview question + answer pair */
export interface InterviewQuestion {
  id: number;
  question: string;
  answer: string;
}

/** Response shape for interview prep */
export interface InterviewPrepResponse {
  questions: InterviewQuestion[];
}

/** Three LinkedIn summary variations */
export interface LinkedInSummaryResponse {
  variations: string[];
}

/** ATS score parsed from cover letter output */
export interface AtsScore {
  score: number;
  reason: string;
}

// ─── Usage Tracking ───────────────────────────────────────────────────────────

/** A usage record stored in Supabase */
export interface UsageRecord {
  id: string;
  user_id: string;
  tool: ToolSlug;
  created_at: string;
}

/** Usage counts for a user across all tools this month */
export interface MonthlyUsage {
  'cover-letter': number;
  'interview-prep': number;
  'resignation-letter': number;
  'linkedin-summary': number;
}

// ─── Documents (Pro saved history) ───────────────────────────────────────────

/** A saved document in the Pro history */
export interface SavedDocument {
  id: string;
  user_id: string;
  tool: ToolSlug;
  title: string;
  content: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

// ─── Component Props ─────────────────────────────────────────────────────────

/** Generic option for pill/button selectors */
export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

/** Props for the TonePills component */
export interface TonePillsProps<T extends string> {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  'aria-label'?: string;
}

/** Props shared across all tool output cards */
export interface OutputCardProps {
  content: string;
  isStreaming: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
  onDownload?: () => void;
  isPro: boolean;
}
