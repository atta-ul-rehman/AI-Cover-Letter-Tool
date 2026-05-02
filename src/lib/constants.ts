import type {
  CoverLetterTone,
  InterviewType,
  LinkedInGoal,
  MonthlyUsage,
  ResignationTone,
  SelectOption,
  ToolSlug,
} from '@/types';

// ─── Claude Models ────────────────────────────────────────────────────────────

/** Claude model for free-tier users (fast, cheap) */
export const MODEL_FREE = 'claude-haiku-4-5-20251001' as const;

/** Claude model for Pro-tier users (higher quality) */
export const MODEL_PRO = 'claude-sonnet-4-6' as const;

/** Max tokens for generated outputs */
export const MAX_TOKENS = 1024 as const;

/** API timeout in milliseconds — 30 seconds */
export const API_TIMEOUT_MS = 30_000 as const;

// ─── Usage Limits ─────────────────────────────────────────────────────────────

/** Number of generations anonymous (non-signed-in) users get via localStorage */
export const ANON_LIMIT = 3 as const;

/** Monthly free-tier limits per tool */
export const FREE_LIMITS: MonthlyUsage = {
  'cover-letter': 5,
  'interview-prep': 5,
  'resignation-letter': 3,
  'linkedin-summary': 3,
} as const;

/** Max interview questions for free users */
export const FREE_INTERVIEW_QUESTION_MAX = 5 as const;

/** Max interview questions for Pro users */
export const PRO_INTERVIEW_QUESTION_MAX = 15 as const;

/** localStorage key for anonymous generation count */
export const ANON_USAGE_KEY = 'jd_anon_usage' as const;

// ─── Pricing ─────────────────────────────────────────────────────────────────

/** Pro monthly price in USD */
export const PRO_MONTHLY_PRICE_USD = 7 as const;

/** Pro annual price in USD */
export const PRO_ANNUAL_PRICE_USD = 59 as const;

// ─── LinkedIn ─────────────────────────────────────────────────────────────────

/** LinkedIn About section character limit */
export const LINKEDIN_CHAR_LIMIT = 2600 as const;

// ─── Tool Slugs ──────────────────────────────────────────────────────────────

export const TOOL_SLUGS: Record<string, ToolSlug> = {
  COVER_LETTER: 'cover-letter',
  INTERVIEW_PREP: 'interview-prep',
  RESIGNATION_LETTER: 'resignation-letter',
  LINKEDIN_SUMMARY: 'linkedin-summary',
} as const;

// ─── Navigation ───────────────────────────────────────────────────────────────

export const NAV_LINKS = [
  { href: '/', label: 'Cover Letter' },
  { href: '/interview-prep', label: 'Interview Prep' },
  { href: '/resignation-letter', label: 'Resignation Letter' },
  { href: '/linkedin-summary', label: 'LinkedIn Summary' },
] as const;

// ─── Tone Options ─────────────────────────────────────────────────────────────

export const COVER_LETTER_TONES: SelectOption<CoverLetterTone>[] = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'confident', label: 'Confident' },
  { value: 'creative', label: 'Creative' },
];

export const INTERVIEW_TYPES: SelectOption<InterviewType>[] = [
  { value: 'behavioural', label: 'Behavioural' },
  { value: 'technical', label: 'Technical' },
  { value: 'hr', label: 'HR' },
  { value: 'mixed', label: 'Mixed' },
];

export const RESIGNATION_TONES: SelectOption<ResignationTone>[] = [
  { value: 'professional', label: 'Professional' },
  { value: 'grateful', label: 'Grateful' },
  { value: 'immediate', label: 'Immediate' },
  { value: 'brief', label: 'Brief' },
];

export const LINKEDIN_GOALS: SelectOption<LinkedInGoal>[] = [
  { value: 'open-to-work', label: 'Open to Work' },
  { value: 'building-my-brand', label: 'Building My Brand' },
  { value: 'thought-leadership', label: 'Thought Leadership' },
  { value: 'just-updating', label: 'Just Updating Profile' },
];

export const INTERVIEW_QUESTION_COUNTS = [5, 10, 15] as const;

// ─── Rate Limiting ────────────────────────────────────────────────────────────

/** Max requests per window per IP on generate routes */
export const RATE_LIMIT_MAX = 10 as const;

/** Rate limit sliding window in seconds */
export const RATE_LIMIT_WINDOW_SECONDS = 60 as const;

// ─── SEO / Meta ───────────────────────────────────────────────────────────────

export const SITE_NAME = 'JobDraft.ai' as const;
export const SITE_DESCRIPTION =
  'Free AI tools for job seekers — cover letters, interview prep, resignation letters, and LinkedIn summaries.' as const;

export const TOOL_META: Record<
  ToolSlug,
  { title: string; description: string; h1: string }
> = {
  'cover-letter': {
    title: 'Free AI Cover Letter Generator — Sounds Like You, Not ChatGPT',
    description:
      'Generate a free AI cover letter from your resume and job description. No sign up required. Sounds human, passes ATS.',
    h1: 'AI Cover Letter Generator',
  },
  'interview-prep': {
    title: 'Free AI Interview Questions and Answers Generator',
    description:
      'Generate AI interview questions and perfect answers for any job. Free, instant, no sign up needed.',
    h1: 'AI Interview Prep Generator',
  },
  'resignation-letter': {
    title: 'Free AI Resignation Letter Generator — Professional & Instant',
    description:
      'Generate a professional AI resignation letter in seconds. Free, no sign up, download as Word document.',
    h1: 'AI Resignation Letter Generator',
  },
  'linkedin-summary': {
    title: 'Free AI LinkedIn Summary Generator — Stands Out to Recruiters',
    description:
      'Generate 3 LinkedIn About section variations with AI. Professional, recruiter-optimised, free and instant.',
    h1: 'AI LinkedIn Summary Generator',
  },
};
