'use client';

import { useEffect, useState } from 'react';
import { Copy, Sparkles, BookOpen } from 'lucide-react';
import {
  ANON_LIMIT,
  ANON_USAGE_KEY,
  FREE_INTERVIEW_QUESTION_MAX,
  FREE_LIMITS,
  INTERVIEW_TYPES,
  PRO_INTERVIEW_QUESTION_MAX,
} from '@/lib/constants';
import { parseAnonUsage } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { TonePills } from '@/components/ui/TonePills';
import { Badge } from '@/components/ui/Badge';
import { Accordion } from '@/components/ui/Accordion';
import { UpgradeBanner } from '@/components/layout/UpgradeBanner';
import { ToolNav } from '@/components/layout/ToolNav';
import { createClient } from '@/lib/supabase/client';
import type { InterviewPrepResponse, InterviewType } from '@/types';

const QUESTION_COUNTS = [5, 10, 15] as const;
type QuestionCount = (typeof QUESTION_COUNTS)[number];

function InterviewPrepGenerator() {
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [questionCount, setQuestionCount] = useState<QuestionCount>(5);
  const [interviewType, setInterviewType] = useState<InterviewType>('mixed');

  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState<InterviewPrepResponse['questions']>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLimitError, setIsLimitError] = useState(false);

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isProUser, setIsProUser] = useState(false);
  const [freeUsedThisMonth, setFreeUsedThisMonth] = useState<number | null>(null);

  const [anonUsed, setAnonUsed] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    return parseAnonUsage(window.localStorage.getItem(ANON_USAGE_KEY));
  });

  useEffect(() => {
    let mounted = true;

    async function loadAuthState() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!mounted) return;
      setIsSignedIn(Boolean(user));
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('tier')
        .eq('id', user.id)
        .maybeSingle<{ tier: string }>();

      if (!mounted) return;
      const isPro = profile?.tier === 'pro';
      setIsProUser(isPro);

      if (!isPro) {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const { count } = await supabase
          .from('usage')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('tool', 'interview-prep')
          .gte('created_at', monthStart);
        if (mounted) setFreeUsedThisMonth(count ?? 0);
      }
    }

    void loadAuthState();
    return () => {
      mounted = false;
    };
  }, []);

  const anonRemaining = Math.max(0, ANON_LIMIT - anonUsed);
  // Free signed-in users capped at FREE_INTERVIEW_QUESTION_MAX
  const effectiveMax = isProUser ? PRO_INTERVIEW_QUESTION_MAX : FREE_INTERVIEW_QUESTION_MAX;

  async function handleGenerate() {
    if (!jobTitle.trim()) {
      setError('Please enter a job title.');
      return;
    }
    if (!isSignedIn && anonUsed >= ANON_LIMIT) {
      setError('You have used all free anonymous generations. Sign in or upgrade to continue.');
      return;
    }

    setError(null);
    setIsLimitError(false);
    setQuestions([]);
    setIsLoading(true);

    const countToSend = Math.min(questionCount, effectiveMax) as QuestionCount;

    try {
      const response = await fetch('/api/interview-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          companyName: companyName.trim() || undefined,
          jobDescription: jobDescription.trim() || undefined,
          questionCount: countToSend,
          interviewType,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        const msg = payload?.error ?? 'Failed to generate questions.';
        if (response.status === 403) setIsLimitError(true);
        throw new Error(msg);
      }

      const data = (await response.json()) as InterviewPrepResponse;
      setQuestions(data.questions);

      if (!isSignedIn) {
        const nextCount = anonUsed + 1;
        setAnonUsed(nextCount);
        window.localStorage.setItem(ANON_USAGE_KEY, String(nextCount));
      } else if (!isProUser && freeUsedThisMonth !== null) {
        setFreeUsedThisMonth(freeUsedThisMonth + 1);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopyAll() {
    if (questions.length === 0) return;
    const text = questions
      .map((q, i) => `Q${i + 1}: ${q.question}\n\nAnswer: ${q.answer}`)
      .join('\n\n---\n\n');
    await navigator.clipboard.writeText(text);
  }

  return (
    <div className="relative">
      <ToolNav />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative">
        {/* Hero */}
        <div className="max-w-3xl mb-8">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50/80 px-3.5 py-1 text-xs font-semibold text-violet-700">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Ace your next interview
          </div>
          <h1 className="animate-fade-up-1 mt-4 text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-stone-900 leading-[1.1]">
            AI <span className="gradient-text">Interview Prep</span>
          </h1>
          <p className="animate-fade-up-2 mt-4 text-lg text-stone-600 max-w-2xl leading-relaxed">
            Enter your target role. Get tailored questions with expert model answers — ready to practise.
          </p>
          <div className="animate-fade-up-3 mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="indigo">No sign-up needed</Badge>
            <Badge variant="success">Model answers included</Badge>
            {!isSignedIn && (
              <Badge variant="warning">{anonRemaining} free {anonRemaining === 1 ? 'use' : 'uses'} left</Badge>
            )}
            {isSignedIn && isProUser && <Badge variant="success">Pro account</Badge>}
            {isSignedIn && !isProUser && freeUsedThisMonth !== null && (
              <Badge variant={freeUsedThisMonth >= FREE_LIMITS['interview-prep'] ? 'danger' : 'default'}>
                {Math.max(0, FREE_LIMITS['interview-prep'] - freeUsedThisMonth)} / {FREE_LIMITS['interview-prep']} uses left
              </Badge>
            )}
            {isSignedIn && !isProUser && freeUsedThisMonth === null && (
              <Badge variant="default">Free account</Badge>
            )}
          </div>
        </div>

        <div className="animate-fade-up-4 mt-0 grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* ── Form ── */}
          <div className="lg:col-span-2 rounded-2xl border border-[#e8e3dc] bg-white p-5 sm:p-6 shadow-sm">
            <div className="space-y-5">
              <Input
                label="Job Title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Product Manager"
                maxLength={100}
              />

              <Input
                label="Company Name (optional)"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Corp"
                maxLength={100}
              />

              <Textarea
                label="Job Description (optional)"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste key requirements to tailor the questions..."
                maxLength={3000}
                showCount
                className="min-h-[120px]"
              />

              <div className="space-y-2">
                <p className="text-sm font-medium text-stone-700">Interview Type</p>
                <TonePills
                  options={INTERVIEW_TYPES}
                  value={interviewType}
                  onChange={setInterviewType}
                  aria-label="Interview type"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-stone-700">
                  Number of Questions
                  {!isProUser && (
                    <span className="ml-1 text-xs text-stone-400 font-normal">
                      (free: up to {FREE_INTERVIEW_QUESTION_MAX})
                    </span>
                  )}
                </p>
                <div className="flex gap-2">
                  {QUESTION_COUNTS.map((n) => {
                    const disabled = n > effectiveMax;
                    return (
                      <button
                        key={n}
                        onClick={() => !disabled && setQuestionCount(n)}
                        disabled={disabled}
                        className={[
                          'flex-1 rounded-lg border py-2 text-sm font-medium transition-all duration-150',
                          questionCount === n && !disabled
                            ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm'
                            : disabled
                              ? 'border-stone-100 bg-stone-50 text-stone-300 cursor-not-allowed'
                              : 'border-[#e8e3dc] text-stone-700 hover:border-indigo-300 hover:bg-indigo-50',
                        ].join(' ')}
                        aria-pressed={questionCount === n}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
                {!isProUser && (
                  <p className="text-xs text-stone-400">
                    <a href="/pricing" className="text-indigo-600 hover:underline">
                      Upgrade to Pro
                    </a>{' '}
                    for up to {PRO_INTERVIEW_QUESTION_MAX} questions per session.
                  </p>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                  {isLimitError && (
                    <a
                      href="/pricing"
                      className="ml-1 font-medium underline hover:text-red-900"
                    >
                      View Pro plans →
                    </a>
                  )}
                </div>
              )}

              <Button
                onClick={handleGenerate}
                isLoading={isLoading}
                className="w-full"
                size="lg"
                icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              >
                Generate Questions
              </Button>
            </div>
          </div>

          {/* ── Output ── */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-display font-semibold text-stone-900">
                {questions.length > 0
                  ? `${questions.length} Questions Ready`
                  : 'Interview Questions'}
              </h2>
              {questions.length > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopyAll}
                  icon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Copy All
                </Button>
              )}
            </div>

            {questions.length === 0 && !isLoading && (
              <div className="rounded-2xl border border-[#e8e3dc] bg-white p-8 text-center shadow-sm">
                <BookOpen className="mx-auto h-10 w-10 text-stone-200 mb-3" aria-hidden="true" />
                <p className="text-sm text-stone-400">
                  Your questions will appear here. Click each one to reveal the model answer.
                </p>
              </div>
            )}

            {isLoading && (
              <div className="rounded-2xl border border-[#e8e3dc] bg-white p-8 text-center shadow-sm animate-pulse">
                <p className="text-sm text-stone-400">Generating questions…</p>
              </div>
            )}

            {questions.length > 0 && (
              <>
                <Accordion
                  items={questions.map((q) => ({
                    id: q.id,
                    question: q.question,
                    answer: q.answer,
                  }))}
                  renderAction={(item) => (
                    <button
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          `Q: ${item.question}\n\nAnswer: ${item.answer}`,
                        );
                      }}
                      className="text-xs text-stone-400 hover:text-stone-700 flex items-center gap-1 transition-colors"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </button>
                  )}
                />

                {!isProUser && (
                  <UpgradeBanner />
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export { InterviewPrepGenerator };
