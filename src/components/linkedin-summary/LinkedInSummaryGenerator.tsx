'use client';

import { useEffect, useState } from 'react';
import { Copy, Sparkles, Linkedin, RefreshCw } from 'lucide-react';
import {
  ANON_LIMIT,
  ANON_USAGE_KEY,
  FREE_LIMITS,
  LINKEDIN_GOALS,
} from '@/lib/constants';
import { parseAnonUsage } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { TonePills } from '@/components/ui/TonePills';
import { Badge } from '@/components/ui/Badge';
import { UpgradeBanner } from '@/components/layout/UpgradeBanner';
import { ToolNav } from '@/components/layout/ToolNav';
import { createClient } from '@/lib/supabase/client';
import type { LinkedInGoal, LinkedInSummaryResponse } from '@/types';

function LinkedInSummaryGenerator() {
  // Form state
  const [jobTitle, setJobTitle] = useState('');
  const [industry, setIndustry] = useState('');
  const [skillsAndExperience, setSkillsAndExperience] = useState('');
  const [goal, setGoal] = useState<LinkedInGoal>('open-to-work');

  // Output state
  const [isLoading, setIsLoading] = useState(false);
  const [variations, setVariations] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLimitError, setIsLimitError] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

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
          .eq('tool', 'linkedin-summary')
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

  async function handleGenerate() {
    if (!jobTitle.trim()) {
      setError('Please enter your job title.');
      return;
    }
    if (!industry.trim()) {
      setError('Please enter your industry.');
      return;
    }
    if (!skillsAndExperience.trim() || skillsAndExperience.trim().length < 20) {
      setError('Please describe your skills and experience (at least a sentence).');
      return;
    }
    if (!isSignedIn && anonUsed >= ANON_LIMIT) {
      setError('You have used all free anonymous generations. Sign in or upgrade to continue.');
      return;
    }

    setError(null);
    setIsLimitError(false);
    setVariations([]);
    setActiveTab(0);
    setIsLoading(true);

    try {
      const response = await fetch('/api/linkedin-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          industry: industry.trim(),
          skillsAndExperience: skillsAndExperience.trim(),
          goal,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        const msg = payload?.error ?? 'Failed to generate LinkedIn summary.';
        if (response.status === 403) setIsLimitError(true);
        throw new Error(msg);
      }

      const data = (await response.json()) as LinkedInSummaryResponse;
      setVariations(data.variations);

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

  async function handleCopy(text: string, idx: number) {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  }

  const activeText = variations[activeTab] ?? '';

  return (
    <div className="relative">
      <ToolNav />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative">
        {/* Hero */}
        <div className="max-w-3xl mb-8">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-xs font-semibold text-sky-700">
            <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
            Stand out to recruiters
          </div>
          <h1 className="animate-fade-up-1 mt-4 text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-stone-900 leading-[1.1]">
            AI <span className="gradient-text">LinkedIn Summary</span>
          </h1>
          <p className="animate-fade-up-2 mt-4 text-lg text-stone-600 max-w-2xl leading-relaxed">
            Enter your role and experience. Get 3 distinct LinkedIn About section variations — pick the one that sounds most like you.
          </p>
          <div className="animate-fade-up-3 mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="indigo">No sign-up needed</Badge>
            <Badge variant="success">3 variations per generation</Badge>
            {!isSignedIn && (
              <Badge variant="warning">
                {anonRemaining} free {anonRemaining === 1 ? 'use' : 'uses'} left
              </Badge>
            )}
            {isSignedIn && isProUser && <Badge variant="success">Pro account</Badge>}
            {isSignedIn && !isProUser && freeUsedThisMonth !== null && (
              <Badge
                variant={
                  freeUsedThisMonth >= FREE_LIMITS['linkedin-summary'] ? 'danger' : 'default'
                }
              >
                {Math.max(0, FREE_LIMITS['linkedin-summary'] - freeUsedThisMonth)} /{' '}
                {FREE_LIMITS['linkedin-summary']} uses left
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
              <Input
                label="Current / Target Job Title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Product Manager"
                maxLength={100}
              />

              <Input
                label="Industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. FinTech, Healthcare, SaaS"
                maxLength={100}
              />

              <Textarea
                label="Skills & Experience"
                value={skillsAndExperience}
                onChange={(e) => setSkillsAndExperience(e.target.value)}
                placeholder="Describe your background, key skills, achievements, and what you've built or led. The more detail you give, the better the output."
                maxLength={2000}
                showCount
                className="min-h-[160px]"
              />

              <div className="space-y-2">
                <p className="text-sm font-medium text-stone-700">My LinkedIn Goal</p>
                <TonePills
                  options={LINKEDIN_GOALS}
                  value={goal}
                  onChange={setGoal}
                  aria-label="LinkedIn goal"
                />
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
                Generate Summaries
              </Button>
            </div>
          </div>

          {/* ── Output ── */}
          <div className="rounded-2xl border border-[#e8e3dc] bg-white p-5 sm:p-6 shadow-sm flex flex-col min-h-[520px]">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-display font-semibold text-stone-900">
                {variations.length > 0 ? '3 Variations' : 'Your Summaries'}
              </h2>
              {variations.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={isLoading}
                  icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Regenerate
                </Button>
              )}
            </div>

            {/* Variation tabs */}
            {variations.length > 0 && (
              <div className="flex gap-1.5 mb-4">
                {variations.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTab(idx)}
                    className={[
                      'flex-1 rounded-lg border py-1.5 text-xs font-medium transition-all duration-150',
                      activeTab === idx
                        ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm'
                        : 'border-[#e8e3dc] text-stone-500 hover:border-indigo-200 hover:bg-indigo-50/50',
                    ].join(' ')}
                  >
                    Variation {idx + 1}
                  </button>
                ))}
              </div>
            )}

            {/* Empty state */}
            {variations.length === 0 && !isLoading && (
              <div className="flex-1 rounded-xl border border-[#e8e3dc] bg-[#faf9f7] p-8 flex flex-col items-center justify-center text-center">
                <Linkedin className="h-10 w-10 text-stone-200 mb-3" aria-hidden="true" />
                <p className="text-sm text-stone-400">
                  Your 3 LinkedIn About section variations will appear here. Fill in the form and click Generate.
                </p>
              </div>
            )}

            {/* Loading state */}
            {isLoading && (
              <div className="flex-1 rounded-xl border border-[#e8e3dc] bg-[#faf9f7] p-8 flex flex-col items-center justify-center text-center animate-pulse">
                <p className="text-sm text-stone-400">Crafting your summaries…</p>
              </div>
            )}

            {/* Active variation */}
            {variations.length > 0 && !isLoading && (
              <>
                <div className="flex-1 rounded-xl border border-[#e8e3dc] bg-[#faf9f7] p-4 overflow-y-auto">
                  <p className="generated-content">{activeText}</p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-stone-400">
                    {activeText.length.toLocaleString()} / 2,600 chars
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopy(activeText, activeTab)}
                    icon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {copiedIdx === activeTab ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
              </>
            )}

            {variations.length > 0 && !isProUser && (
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

export { LinkedInSummaryGenerator };
