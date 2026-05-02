import type { AtsScore } from '@/types';

/**
 * Counts the number of words in a string.
 * @param text - Input string
 * @returns Word count
 */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Counts the number of characters in a string.
 * @param text - Input string
 * @returns Character count
 */
export function charCount(text: string): number {
  return text.length;
}

/**
 * Parses the ATS score line appended by Claude to cover letter output.
 * Expected format: "ATS_SCORE: 7 | REASON: Good keyword match."
 *
 * @param fullText - Full Claude response text including ATS line
 * @returns Parsed AtsScore object, or null if not found
 */
export function parseAtsScore(fullText: string): AtsScore | null {
  const match = fullText.match(/ATS_SCORE:\s*(\d+)\s*\|\s*REASON:\s*(.+)/i);
  if (!match || !match[1] || !match[2]) return null;
  const score = parseInt(match[1], 10);
  if (isNaN(score) || score < 1 || score > 10) return null;
  return { score, reason: match[2].trim() };
}

/**
 * Strips the ATS score line from the cover letter text so it isn't
 * displayed inside the letter card.
 *
 * @param fullText - Raw Claude response
 * @returns Clean letter text without the ATS line
 */
export function stripAtsScoreLine(fullText: string): string {
  return fullText.replace(/\r?\n?ATS_SCORE:[^\r\n]*$/i, '').trim();
}

/**
 * Calculates the number of days between today and a target date.
 * @param targetDate - ISO date string (YYYY-MM-DD)
 * @returns Number of calendar days (negative if in the past)
 */
export function daysUntil(targetDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Formats a notice period in days to a human-readable string.
 * @param days - Number of calendar days
 * @returns e.g. "4 weeks", "2 months", "10 days"
 */
export function formatNoticePeriod(days: number): string {
  if (days <= 0) return 'Immediate';
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''}`;
  const weeks = Math.round(days / 7);
  if (weeks < 8) return `${weeks} week${weeks !== 1 ? 's' : ''}`;
  const months = Math.round(days / 30);
  return `${months} month${months !== 1 ? 's' : ''}`;
}

/**
 * Reads the anonymous usage count from the given localStorage-like store.
 * Accepts a string value (the raw localStorage item) and returns the count.
 *
 * @param raw - Raw string from localStorage.getItem(ANON_USAGE_KEY)
 * @returns Parsed count, or 0 if invalid
 */
export function parseAnonUsage(raw: string | null): number {
  if (!raw) return 0;
  const n = parseInt(raw, 10);
  return isNaN(n) ? 0 : n;
}

/**
 * Returns the start of the current month as an ISO string.
 * Used for Supabase queries to count monthly usage.
 */
export function startOfCurrentMonth(): string {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
}

/**
 * Truncates a string to a max length and appends "…" if truncated.
 * @param str - Input string
 * @param max - Maximum character length
 */
export function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + '…';
}

/**
 * Builds a document title from tool name + first few words of content.
 * Used for saved document titles in Pro history.
 *
 * @param toolName - Human-readable tool name
 * @param content  - Generated content
 */
export function buildDocTitle(toolName: string, content: string): string {
  const preview = content.trim().split(/\s+/).slice(0, 6).join(' ');
  return `${toolName} — ${preview}…`;
}
