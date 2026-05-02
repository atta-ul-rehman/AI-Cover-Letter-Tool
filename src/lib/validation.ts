import { z } from 'zod';

// ─── Cover Letter ─────────────────────────────────────────────────────────────

export const coverLetterSchema = z.object({
  resume: z
    .string()
    .min(20, 'Please provide at least a short description of your experience.')
    .max(5000, 'Resume text is too long (max 5,000 characters).'),
  jobDescription: z
    .string()
    .min(10, 'Please provide the job title or job description.')
    .max(5000, 'Job description is too long (max 5,000 characters).'),
  tone: z.enum(['professional', 'friendly', 'confident', 'creative']),
});

export type CoverLetterInput = z.infer<typeof coverLetterSchema>;

// ─── Interview Prep ───────────────────────────────────────────────────────────

export const interviewPrepSchema = z.object({
  jobTitle: z
    .string()
    .min(2, 'Please enter a job title.')
    .max(100, 'Job title is too long.'),
  companyName: z.string().max(100).optional(),
  jobDescription: z.string().max(3000).optional(),
  questionCount: z.union([z.literal(5), z.literal(10), z.literal(15)]),
  interviewType: z.enum(['behavioural', 'technical', 'hr', 'mixed']),
});

export type InterviewPrepInput = z.infer<typeof interviewPrepSchema>;

// ─── Resignation Letter ───────────────────────────────────────────────────────

export const resignationLetterSchema = z.object({
  yourName: z
    .string()
    .min(2, 'Please enter your name.')
    .max(100, 'Name is too long.'),
  companyName: z
    .string()
    .min(1, 'Please enter the company name.')
    .max(100, 'Company name is too long.'),
  managerName: z
    .string()
    .min(1, "Please enter your manager's name.")
    .max(100, "Manager's name is too long."),
  jobTitle: z
    .string()
    .min(2, 'Please enter your job title.')
    .max(100, 'Job title is too long.'),
  lastWorkingDay: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Last working day must be a valid date (YYYY-MM-DD).'),
  tone: z.enum(['professional', 'grateful', 'immediate', 'brief']),
  reason: z.string().max(500).optional(),
});

export type ResignationLetterInput = z.infer<typeof resignationLetterSchema>;

// ─── LinkedIn Summary ─────────────────────────────────────────────────────────

export const linkedInSummarySchema = z.object({
  jobTitle: z
    .string()
    .min(2, 'Please enter your job title.')
    .max(100, 'Job title is too long.'),
  industry: z
    .string()
    .min(2, 'Please enter your industry.')
    .max(100, 'Industry is too long.'),
  skillsAndExperience: z
    .string()
    .min(20, 'Please describe your skills and experience (at least a sentence).')
    .max(2000, 'Skills text is too long (max 2,000 characters).'),
  goal: z.enum([
    'open-to-work',
    'building-my-brand',
    'thought-leadership',
    'just-updating',
  ]),
});

export type LinkedInSummaryInput = z.infer<typeof linkedInSummarySchema>;
