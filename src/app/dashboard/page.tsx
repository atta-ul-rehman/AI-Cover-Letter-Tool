import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Crown, Zap, BarChart2, Settings } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { SITE_NAME, FREE_LIMITS, PRO_MONTHLY_PRICE_USD } from '@/lib/constants';
import type { MonthlyUsage, ToolSlug, UserTier } from '@/types';

export const metadata: Metadata = {
  title: `Dashboard | ${SITE_NAME}`,
  description: 'View your usage stats and manage your subscription.',
};

const TOOL_LABELS: Record<ToolSlug, string> = {
  'cover-letter': 'Cover Letter',
  'interview-prep': 'Interview Prep',
  'resignation-letter': 'Resignation Letter',
  'linkedin-summary': 'LinkedIn Summary',
};

const TOOL_HREFS: Record<ToolSlug, string> = {
  'cover-letter': '/',
  'interview-prep': '/interview-prep',
  'resignation-letter': '/resignation-letter',
  'linkedin-summary': '/linkedin-summary',
};

async function getMonthlyUsage(userId: string): Promise<MonthlyUsage> {
  const supabase = await createClient();
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from('usage')
    .select('tool')
    .eq('user_id', userId)
    .gte('created_at', start.toISOString());

  const counts: MonthlyUsage = {
    'cover-letter': 0,
    'interview-prep': 0,
    'resignation-letter': 0,
    'linkedin-summary': 0,
  };

  if (data) {
    for (const row of data) {
      const tool = row.tool as ToolSlug;
      if (tool in counts) counts[tool]++;
    }
  }

  return counts;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier, subscription_status, lemon_squeezy_customer_id')
    .eq('id', user.id)
    .single();

  const tier: UserTier = (profile?.tier as UserTier) ?? 'free';
  const isPro = tier === 'pro';
  const usage = await getMonthlyUsage(user.id);

  const manageUrl = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CUSTOMER_PORTAL_URL;
  const checkoutMonthly = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_MONTHLY_URL ?? '/pricing';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="mb-8 animate-fade-up-1">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-1">Dashboard</h1>
        <p className="text-stone-500 text-sm">{user.email}</p>
      </div>

      {/* Tier banner */}
      <div className="mb-8 animate-fade-up-2">
        {isPro ? (
          <div
            className="flex items-center justify-between gap-4 rounded-2xl px-6 py-4 text-white"
            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                <Crown className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-sm">Pro plan — active</p>
                <p className="text-xs text-white/70">Unlimited generations on all tools</p>
              </div>
            </div>
            {manageUrl && (
              <a
                href={manageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25 transition-colors"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Manage subscription
              </a>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e8e3dc] bg-white px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100">
                <Zap className="h-5 w-5 text-stone-500" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-sm text-stone-900">Free plan</p>
                <p className="text-xs text-stone-500">Limited monthly generations per tool</p>
              </div>
            </div>
            <a
              href={checkoutMonthly}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              Upgrade — ${PRO_MONTHLY_PRICE_USD}/mo
            </a>
          </div>
        )}
      </div>

      {/* Usage grid */}
      <div className="animate-fade-up-3">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="h-4 w-4 text-stone-400" aria-hidden="true" />
          <h2 className="font-semibold text-stone-900 text-sm">This month&apos;s usage</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {(Object.keys(TOOL_LABELS) as ToolSlug[]).map((tool) => {
            const used = usage[tool];
            const limit = FREE_LIMITS[tool];
            const pct = isPro ? 100 : Math.min(100, Math.round((used / limit) * 100));
            const atLimit = !isPro && used >= limit;

            return (
              <div
                key={tool}
                className="rounded-xl border border-[#e8e3dc] bg-white p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <Link
                    href={TOOL_HREFS[tool]}
                    className="font-medium text-stone-900 text-sm hover:text-indigo-600 transition-colors"
                  >
                    {TOOL_LABELS[tool]}
                  </Link>
                  <span className={`text-xs font-semibold ${atLimit ? 'text-red-500' : 'text-stone-500'}`}>
                    {isPro ? (
                      <span className="text-indigo-600">Unlimited</span>
                    ) : (
                      `${used} / ${limit}`
                    )}
                  </span>
                </div>
                {!isPro && (
                  <div className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${atLimit ? 'bg-red-400' : 'bg-indigo-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
                {isPro && (
                  <div className="h-1.5 w-full rounded-full bg-indigo-100">
                    <div className="h-full w-full rounded-full bg-indigo-400" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upgrade nudge for free users */}
      {!isPro && (
        <div className="mt-8 rounded-xl border border-[#e8e3dc] bg-stone-50 p-5 text-center animate-fade-up-3">
          <p className="text-sm text-stone-700 mb-3">
            Upgrade to Pro for unlimited generations, Word export, and higher-quality AI.
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
          >
            <Crown className="h-4 w-4" aria-hidden="true" />
            See Pro plans
          </Link>
        </div>
      )}
    </div>
  );
}
