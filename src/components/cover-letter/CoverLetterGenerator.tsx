'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Copy, RefreshCcw, Sparkles, ShieldCheck } from 'lucide-react';
import { ANON_LIMIT, ANON_USAGE_KEY, COVER_LETTER_TONES, FREE_LIMITS } from '@/lib/constants';
import { parseAtsScore, parseAnonUsage, stripAtsScoreLine } from '@/lib/utils';
import { generateDocx, downloadDocx } from '@/lib/docx';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { TonePills } from '@/components/ui/TonePills';
import { Badge } from '@/components/ui/Badge';
import { UpgradeBanner } from '@/components/layout/UpgradeBanner';
import { ToolNav } from '@/components/layout/ToolNav';
import { createClient } from '@/lib/supabase/client';
import type { CoverLetterTone } from '@/types';

function CoverLetterGenerator() {
  const [resume, setResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState<CoverLetterTone>('professional');

  const [isStreaming, setIsStreaming] = useState(false);
  const [rawOutput, setRawOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [atsReason, setAtsReason] = useState<string | null>(null);
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isProUser, setIsProUser] = useState(false);
  const [freeUsedThisMonth, setFreeUsedThisMonth] = useState<number | null>(null);
  const [isLimitError, setIsLimitError] = useState(false);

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
          .eq('tool', 'cover-letter')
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

  const coverLetterText = useMemo(() => {
    return stripAtsScoreLine(rawOutput);
  }, [rawOutput]);

  async function streamCoverLetter() {
    const response = await fetch('/api/cover-letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume, jobDescription, tone }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      const msg = payload?.error ?? 'Failed to generate cover letter.';
      if (response.status === 403) {
        setIsLimitError(true);
      }
      throw new Error(msg);
    }

    if (!response.body) {
      throw new Error('No response stream received from server.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let output = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      output += decoder.decode(value, { stream: true });
      setRawOutput(output);
    }

    output += decoder.decode();
    setRawOutput(output);

    const parsedAts = parseAtsScore(output);
    setAtsScore(parsedAts?.score ?? null);
    setAtsReason(parsedAts?.reason ?? null);

    return output;
  }

  async function handleGenerate() {
    if (!resume.trim() || !jobDescription.trim()) {
      setError('Please fill in both resume and job description fields.');
      return;
    }

    if (!isSignedIn && anonUsed >= ANON_LIMIT) {
      setError('You have used all free anonymous generations. Sign in or upgrade to continue.');
      return;
    }

    setError(null);
    setIsLimitError(false);
    setRawOutput('');
    setAtsScore(null);
    setAtsReason(null);
    setIsStreaming(true);

    try {
      await streamCoverLetter();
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
      setIsStreaming(false);
    }
  }

  async function handleDownloadDocx() {
    if (!coverLetterText.trim()) return;
    const blob = await generateDocx(coverLetterText, 'Cover Letter');
    downloadDocx(blob, 'cover-letter.docx');
  }

  async function handleCopy() {
    if (!coverLetterText.trim()) return;
    await navigator.clipboard.writeText(coverLetterText);
  }

  return (
    <div className="relative">
      <ToolNav />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative">
        {/* Hero */}
        <div className="max-w-3xl mb-8">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Cover letters that sound human
          </div>
          <h1 className="animate-fade-up-1 mt-4 text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-stone-900 leading-[1.1]">
            AI <span className="gradient-text">Cover Letter</span> Generator
          </h1>
          <p className="animate-fade-up-2 mt-4 text-lg text-stone-600 max-w-2xl leading-relaxed">
            Paste your resume and job description. Get a polished letter with an ATS fit score in seconds.
          </p>
          <div className="animate-fade-up-3 mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="indigo">No sign-up needed</Badge>
            <Badge variant="success">ATS score included</Badge>
            {!isSignedIn && (
              <Badge variant="warning">{anonRemaining} free {anonRemaining === 1 ? 'use' : 'uses'} left</Badge>
            )}
            {isSignedIn && isProUser && (
              <Badge variant="success">Pro account</Badge>
            )}
            {isSignedIn && !isProUser && freeUsedThisMonth !== null && (
              <Badge variant={freeUsedThisMonth >= FREE_LIMITS['cover-letter'] ? 'danger' : 'default'}>
                {Math.max(0, FREE_LIMITS['cover-letter'] - freeUsedThisMonth)} / {FREE_LIMITS['cover-letter']} uses left
              </Badge>
            )}
            {isSignedIn && !isProUser && freeUsedThisMonth === null && (
              <Badge variant="default">Free account</Badge>
            )}
          </div>
        </div>

        <div className="animate-fade-up-4 mt-0 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="rounded-2xl border border-[#e8e3dc] bg-white p-5 sm:p-6 shadow-sm">
            <div className="space-y-5">
              <Textarea
                label="Resume or Experience"
                value={resume}
                onChange={(event) => setResume(event.target.value)}
                placeholder="Paste your resume summary, responsibilities, and achievements..."
                maxLength={5000}
                showCount
                className="min-h-[180px]"
              />

              <Textarea
                label="Job Description"
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                placeholder="Paste the target role description, requirements, and responsibilities..."
                maxLength={5000}
                showCount
                className="min-h-[180px]"
              />

              <div className="space-y-2">
                <p className="text-sm font-medium text-stone-700">Tone</p>
                <TonePills
                  options={COVER_LETTER_TONES}
                  value={tone}
                  onChange={setTone}
                  aria-label="Cover letter tone"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                  {isLimitError && (
                    <a href="/pricing" className="ml-1 font-medium underline hover:text-red-900">
                      View Pro plans →
                    </a>
                  )}
                </div>
              )}

              <Button
                onClick={handleGenerate}
                isLoading={isStreaming}
                className="w-full"
                size="lg"
                icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              >
                Generate Cover Letter
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e8e3dc] bg-white p-5 sm:p-6 shadow-sm flex flex-col min-h-[580px]">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-display font-semibold text-stone-900">Generated Letter</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  disabled={!coverLetterText || isStreaming}
                  icon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Copy
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownloadDocx}
                  disabled={!coverLetterText || isStreaming}
                  icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Download .docx
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={isStreaming || !resume.trim() || !jobDescription.trim()}
                  icon={<RefreshCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Regenerate
                </Button>
              </div>
            </div>

            {(atsScore !== null || atsReason) && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-800">
                <div className="flex items-center gap-2 font-semibold">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> ATS Score: {atsScore}/10
                </div>
                {atsReason && <p className="mt-1 text-emerald-700 text-xs leading-relaxed">{atsReason}</p>}
              </div>
            )}

            <div className="flex-1 rounded-xl border border-[#e8e3dc] bg-[#faf9f7] p-4 overflow-y-auto">
              {!rawOutput && !isStreaming && (
                <p className="text-sm text-stone-400">
                  Your generated letter will appear here.
                </p>
              )}

              {(rawOutput || isStreaming) && (
                <p className={['generated-content', isStreaming ? 'streaming-cursor' : ''].join(' ')}>
                  {coverLetterText || rawOutput}
                </p>
              )}
            </div>

            {coverLetterText && !isProUser && (
              <div className="mt-4">
                <UpgradeBanner />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export { CoverLetterGenerator };
