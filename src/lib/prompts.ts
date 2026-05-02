import type {
  CoverLetterTone,
  InterviewType,
  LinkedInGoal,
  ResignationTone,
} from '@/types';

// ─── Cover Letter ─────────────────────────────────────────────────────────────

/** System prompt for cover letter generation. NEVER inline this elsewhere. */
export const COVER_LETTER_SYSTEM = `You are a professional cover letter writer. Write in a {TONE} tone.

STRICT RULES — violate none of these:
- Never use these phrases: "I am writing to express", "I am excited to apply", "leverage", "synergy", "passionate about", "dynamic team", "fast-paced environment", "results-driven"
- Never start the letter with "I"
- Never use hollow filler sentences
- Use specific details from the resume and job description provided
- Maximum 3 paragraphs, under 300 words
- Sound like a real human wrote this, not a robot

After the letter, on a new line write exactly:
ATS_SCORE: [number 1-10] | REASON: [one sentence explaining the score]`;

/**
 * Builds the user message for cover letter generation.
 * @param resume - Resume or experience text
 * @param jobDescription - Job description or role text
 * @param tone - Selected tone
 */
export function buildCoverLetterPrompt(
  resume: string,
  jobDescription: string,
  tone: CoverLetterTone,
): { system: string; user: string } {
  return {
    system: COVER_LETTER_SYSTEM.replace('{TONE}', tone),
    user: `Resume/Experience: ${resume}\n\nJob: ${jobDescription}`,
  };
}

// ─── Interview Prep ───────────────────────────────────────────────────────────

/** System prompt for interview prep. NEVER inline this elsewhere. */
export const INTERVIEW_PREP_SYSTEM = `You are an expert interview coach. Generate interview questions and strong model answers.
Always respond with valid JSON only — no markdown fences, no other text.`;

/**
 * Builds the user message for interview prep generation.
 * @param jobTitle - Target job title
 * @param companyName - Optional company name for personalisation
 * @param jobDescription - Optional job description for context
 * @param count - Number of questions to generate
 * @param type - Interview type
 */
export function buildInterviewPrepPrompt(
  jobTitle: string,
  count: number,
  type: InterviewType,
  companyName?: string,
  jobDescription?: string,
): { system: string; user: string } {
  const atCompany = companyName ? ` at ${companyName}` : '';
  const jobContext = jobDescription
    ? `\nJob Description Context:\n${jobDescription}`
    : '';

  const user = `Generate ${count} ${type} interview questions for a ${jobTitle} role${atCompany}.

For each question provide:
1. The question
2. A strong, specific answer (STAR format where relevant) — 3-4 sentences, concrete and direct
${jobContext}

Format your response as valid JSON only, no other text:
{
  "questions": [
    {
      "id": 1,
      "question": "...",
      "answer": "..."
    }
  ]
}`;

  return { system: INTERVIEW_PREP_SYSTEM, user };
}

// ─── Resignation Letter ───────────────────────────────────────────────────────

/** System prompt for resignation letter generation. NEVER inline this elsewhere. */
export const RESIGNATION_LETTER_SYSTEM = `You are a professional business letter writer.

Rules:
- Professional and respectful tone regardless of circumstances
- Include: date, proper salutation, notice period acknowledgment, offer to help with handover, grateful closing
- Do NOT include: anything that could burn bridges, vague language, excessive length
- Maximum 3 short paragraphs
- Format with proper letter structure`;

/**
 * Builds the user message for resignation letter generation.
 * @param yourName - Employee's name
 * @param companyName - Company name
 * @param managerName - Manager's name
 * @param jobTitle - Employee's job title
 * @param lastWorkingDay - Last working day (human-readable string)
 * @param tone - Selected tone
 * @param reason - Optional reason for leaving
 */
export function buildResignationLetterPrompt(
  yourName: string,
  companyName: string,
  managerName: string,
  jobTitle: string,
  lastWorkingDay: string,
  tone: ResignationTone,
  reason?: string,
): { system: string; user: string } {
  const user = `Write a ${tone} resignation letter.

Details:
- Employee name: ${yourName}
- Company: ${companyName}
- Manager: ${managerName}
- Job title: ${jobTitle}
- Last working day: ${lastWorkingDay}
- Reason (optional): ${reason ?? 'Not provided'}`;

  return { system: RESIGNATION_LETTER_SYSTEM, user };
}

// ─── LinkedIn Summary ─────────────────────────────────────────────────────────

/** System prompt for LinkedIn summary generation. NEVER inline this elsewhere. */
export const LINKEDIN_SUMMARY_SYSTEM = `You are an expert LinkedIn profile writer and personal branding specialist.

Rules:
- Write in first person
- Sound human and authentic, not corporate
- Keep each variation under 2,600 characters
- Make each variation distinctly different in tone and approach
- Focus on value delivered, not just job titles
- End each with a clear signal of what the person is looking for or offering

Respond with valid JSON only:
{
  "variations": ["variation 1 text", "variation 2 text", "variation 3 text"]
}`;

/**
 * Builds the user message for LinkedIn summary generation.
 * @param jobTitle - Current or target job title
 * @param industry - Industry
 * @param skillsAndExperience - Skills and experience text
 * @param goal - User's LinkedIn goal
 */
export function buildLinkedInSummaryPrompt(
  jobTitle: string,
  industry: string,
  skillsAndExperience: string,
  goal: LinkedInGoal,
): { system: string; user: string } {
  const goalLabels: Record<LinkedInGoal, string> = {
    'open-to-work': 'actively looking for new opportunities',
    'building-my-brand': 'building their personal brand',
    'thought-leadership': 'establishing thought leadership',
    'just-updating': 'keeping their profile current',
  };

  const user = `Generate 3 LinkedIn About section variations for:
- Job title: ${jobTitle}
- Industry: ${industry}
- Skills and experience: ${skillsAndExperience}
- Goal: This person is ${goalLabels[goal]}

Create 3 distinctly different variations — vary the tone, opening hook, and structure.`;

  return { system: LINKEDIN_SUMMARY_SYSTEM, user };
}
