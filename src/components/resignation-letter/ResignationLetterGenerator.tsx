'use client';

import { useEffect, useState } from 'react';
import { Download, Copy, RefreshCcw, Sparkles, FileSignature } from 'lucide-react';
import {
  ANON_LIMIT,
  ANON_USAGE_KEY,
  FREE_LIMITS,
  RESIGNATION_TONES,
} from '@/lib/constants';
import { parseAnonUsage } from '@/lib/utils';
import { generateDocx, downloadDocx } from '@/lib/docx';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { TonePills } from '@/components/ui/TonePills';
import { Badge } from '@/components/ui/Badge';
import { UpgradeBanner } from '@/components/layout/UpgradeBanner';
import { ToolNav } from '@/components/layout/ToolNav';
import { createClient } from '@/lib/supabase/client';
import type { ResignationTone } from '@/types';

function ResignationLetterGenerator() {
  // Form state
  const [yourName, setYourName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [managerName, setManagerName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [lastWorkingDay, setLastWorkingDay] = useState('');
  const [tone, setTone] = useState<ResignationTone>('professional');
  const [reason, setReason] = useState('');

  // Output state
  const [isStreaming, setIsStreaming] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLimitError, setIsLimitError] = useState(false);

  // Auth state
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
          .eq('tool', 'resignation-letter')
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

  async function streamResignationLetter() {
    const response = await fetch('/api/resignation-letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        yourName: yourName.trim(),
        companyName: companyName.trim(),
        managerName: managerName.trim(),
        jobTitle: jobTitle.trim(),
        lastWorkingDay,
        tone,
        reason: reason.trim() || undefined,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      const msg = payload?.error ?? 'Failed to generate resignation letter.';
      if (response.status === 403) setIsLimitError(true);
      throw new Error(msg);
    }

    if (!response.body) {
      throw new Error('No response stream received from server.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      setOutput(text);
    }

    text += decoder.decode();
    setOutput(text);
  }

  async function handleGenerate() {
    if (!yourName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!companyName.trim()) {
      setError('Please enter the company name.');
      return;
    }
    if (!managerName.trim()) {
      setError("Please enter your manager's name.");
      return;
    }
    if (!jobTitle.trim()) {
      setError('Please enter your job title.');
      return;
    }
    if (!lastWorkingDay) {
      setError('Please select your last working day.');
      return;
    }

    if (!isSignedIn && anonUsed >= ANON_LIMIT) {
      setError('You have used all free anonymous generations. Sign in or upgrade to continue.');
      return;
    }

    setError(null);
    setIsLimitError(false);
    setOutput('');
    setIsStreaming(true);

    try {
      await streamResignationLetter();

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
    if (!output.trim()) return;
    const blob = await generateDocx(output, 'Resignation Letter');
    downloadDocx(blob, 'resignation-letter.docx');
  }

  async function handleCopy() {
    if (!output.trim()) return;
    await navigator.clipboard.writeText(output);
  }

  // Today's date as the min value for the date picker (can't resign in the past)
  const todayIso = new Date().toISOString().split('T')[0] ?? '';

  return (
    <div className="relative">
      <ToolNav />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative">
        {/* Hero */}
        <div className="max-w-3xl mb-8">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50/80 px-3.5 py-1 text-xs font-semibold text-amber-700">
            <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
            Leave on the best terms
          </div>
          <h1 className="animate-fade-up-1 mt-4 text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-stone-900 leading-[1.1]">
            AI <span className="gradient-text">Resignation Letter</span>
          </h1>
          <p className="animate-fade-up-2 mt-4 text-lg text-stone-600 max-w-2xl leading-relaxed">
            Enter your details. Get a professional, graceful resignation letter ready to send in seconds.
          </p>
          <div className="animate-fade-up-3 mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="indigo">No sign-up needed</Badge>
            <Badge variant="success">Download as Word</Badge>
            {!isSignedIn && (
              <Badge variant="warning">
                {anonRemaining} free {anonRemaining === 1 ? 'use' : 'uses'} left
              </Badge>
            )}
            {isSignedIn && isProUser && <Badge variant="success">Pro account</Badge>}
            {isSignedIn && !isProUser && freeUsedThisMonth !== null && (
              <Badge
                variant={
                  freeUsedThisMonth >= FREE_LIMITS['resignation-letter'] ? 'danger' : 'default'
                }
              >
                {Math.max(0, FREE_LIMITS['resignation-letter'] - freeUsedThisMonth)} /{' '}
                {FREE_LIMITS['resignation-letter']} uses left
              </Badge>
            )}
            {isSignedIn && !isProUser && freeUsedThisMonth === null && (
              <Badge variant="default">Free account</Badge>
            )}
          </div>
        </div>

        <div className="animate-fade-up-4 mt-0 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* ── Form ── */}
          <div className="rounded-2xl border border-[#e8e3dc] bg-white p-5 sm:p-6 shadow-sm">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Your Name"
                  value={yourName}
                  onChange={(e) => setYourName(e.target.value)}
                  placeholder="e.g. Jane Smith"
                  maxLength={100}
                />
                <Input
                  label="Your Job Title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Product Manager"
                  maxLength={100}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Company Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  maxLength={100}
                />
                <Input
                  label="Manager's Name"
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  placeholder="e.g. John Doe"
                  maxLength={100}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-stone-700">
                  Last Working Day
                </label>
                <input
                  type="date"
                  value={lastWorkingDay}
                  min={todayIso}
                  onChange={(e) => setLastWorkingDay(e.target.value)}
                  className={[
                    'w-full rounded-lg border px-3 py-2 text-sm text-stone-900',
                    'border-[#e8e3dc] bg-white placeholder:text-stone-400',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
                    'transition-colors duration-150',
                    !lastWorkingDay ? 'text-stone-400' : '',
                  ].join(' ')}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-stone-700">Tone</p>
                <TonePills
                  options={RESIGNATION_TONES}
                  value={tone}
                  onChange={setTone}
                  aria-label="Resignation letter tone"
                />
              </div>

              <Textarea
                label="Reason for Leaving (optional)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. pursuing a new opportunity, relocating, career change... (kept private, used to personalise tone)"
                maxLength={500}
                showCount
                className="min-h-[80px]"
              />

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
                isLoading={isStreaming}
                className="w-full"
                size="lg"
                icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              >
                Generate Letter
              </Button>
            </div>
          </div>

          {/* ── Output ── */}
          <div className="rounded-2xl border border-[#e8e3dc] bg-white p-5 sm:p-6 shadow-sm flex flex-col min-h-[560px]">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-display font-semibold text-stone-900">
                Generated Letter
              </h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  disabled={!output || isStreaming}
                  icon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Copy
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownloadDocx}
                  disabled={!output || isStreaming}
                  icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Download .docx
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={
                    isStreaming ||
                    !yourName.trim() ||
                    !companyName.trim() ||
                    !managerName.trim() ||
                    !jobTitle.trim() ||
                    !lastWorkingDay
                  }
                  icon={<RefreshCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Regenerate
                </Button>
              </div>
            </div>

            <div className="flex-1 rounded-xl border border-[#e8e3dc] bg-[#faf9f7] p-4 overflow-y-auto">
              {!output && !isStreaming && (
                <p className="text-sm text-stone-400">
                  Your resignation letter will appear here. Fill in the details on the left and
                  click Generate.
                </p>
              )}

              {(output || isStreaming) && (
                <p
                  className={[
                    'generated-content',
                    isStreaming ? 'streaming-cursor' : '',
                  ].join(' ')}
                >
                  {output}
                </p>
              )}
            </div>

            {output && !isProUser && (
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

export { ResignationLetterGenerator };
