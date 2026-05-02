import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Sparkles, Zap } from 'lucide-react';
import { SITE_NAME, PRO_MONTHLY_PRICE_USD, PRO_ANNUAL_PRICE_USD, FREE_LIMITS } from '@/lib/constants';

const PRICING_TITLE = `Pricing | ${SITE_NAME}`;
const PRICING_DESC = `Upgrade to ${SITE_NAME} Pro for unlimited AI generations, Word document downloads, and more.`;

export const metadata: Metadata = {
  title: PRICING_TITLE,
  description: PRICING_DESC,
  alternates: { canonical: '/pricing' },
  openGraph: {
    title: PRICING_TITLE,
    description: PRICING_DESC,
  },
  twitter: {
    title: PRICING_TITLE,
    description: PRICING_DESC,
  },
};

const FREE_FEATURES = [
  `${FREE_LIMITS['cover-letter']} cover letters / month`,
  `${FREE_LIMITS['interview-prep']} interview prep sessions / month`,
  `${FREE_LIMITS['resignation-letter']} resignation letters / month`,
  `${FREE_LIMITS['linkedin-summary']} LinkedIn summaries / month`,
  'All 4 AI tools included',
  'No credit card required',
];

const PRO_FEATURES = [
  'Unlimited cover letters',
  'Unlimited interview prep',
  'Unlimited resignation letters',
  'Unlimited LinkedIn summaries',
  'Download as Word (.docx) document',
  'Pro Claude model (higher quality)',
  'Priority support',
];

export default function PricingPage() {
  const checkoutMonthly = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_MONTHLY_URL ?? '/pricing';
  const checkoutAnnual = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_ANNUAL_URL ?? '/pricing';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      {/* Header */}
      <div className="text-center mb-14 animate-fade-up-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest uppercase text-indigo-600 mb-4">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Simple Pricing
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-stone-900 leading-tight mb-4">
          Free to try.{' '}
          <span className="gradient-text">Pro when you&apos;re ready.</span>
        </h1>
        <p className="text-lg text-stone-600 max-w-xl mx-auto">
          All 4 tools work immediately — no credit card, no sign-up needed for your first {FREE_LIMITS['cover-letter']} uses.
        </p>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-2 gap-6 animate-fade-up-2">
        {/* Free Card */}
        <div className="rounded-2xl border border-[#e8e3dc] bg-white p-8 flex flex-col">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-widest text-stone-500 mb-2">Free</p>
            <div className="flex items-end gap-1">
              <span className="text-5xl font-display font-bold text-stone-900">$0</span>
              <span className="text-stone-500 mb-2 ml-1">/ forever</span>
            </div>
            <p className="text-stone-600 mt-2 text-sm">Try every tool with no commitment.</p>
          </div>

          <ul className="space-y-3 mb-8 flex-1">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm text-stone-700">
                <Check className="h-4 w-4 text-stone-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>

          <Link
            href="/"
            className="block w-full text-center rounded-xl border border-[#e8e3dc] bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
          >
            Get started free
          </Link>
        </div>

        {/* Pro Card */}
        <div className="rounded-2xl border-2 border-indigo-500 bg-white p-8 flex flex-col relative overflow-hidden shadow-brand">
          {/* badge */}
          <div className="absolute top-5 right-5 inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
            <Zap className="h-3 w-3" aria-hidden="true" />
            Most popular
          </div>

          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 mb-2">Pro</p>
            <div className="flex items-end gap-1">
              <span className="text-5xl font-display font-bold text-stone-900">${PRO_MONTHLY_PRICE_USD}</span>
              <span className="text-stone-500 mb-2 ml-1">/ month</span>
            </div>
            <p className="text-stone-500 text-sm mt-1">
              or{' '}
              <span className="font-semibold text-stone-700">${PRO_ANNUAL_PRICE_USD}/year</span>
              <span className="ml-1.5 text-xs text-green-600 font-semibold">
                (save ${PRO_MONTHLY_PRICE_USD * 12 - PRO_ANNUAL_PRICE_USD})
              </span>
            </p>
            <p className="text-stone-600 mt-2 text-sm">Unlimited everything. Cancel any time.</p>
          </div>

          <ul className="space-y-3 mb-8 flex-1">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm text-stone-700">
                <Check className="h-4 w-4 text-indigo-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2">
            <a
              href={checkoutMonthly}
              className="block w-full text-center rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
            >
              Upgrade — ${PRO_MONTHLY_PRICE_USD}/month
            </a>
            <a
              href={checkoutAnnual}
              className="block w-full text-center rounded-xl border border-[#e8e3dc] bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
            >
              Annual plan — ${PRO_ANNUAL_PRICE_USD}/year
            </a>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="mt-16 animate-fade-up-3">
        <h2 className="font-display text-2xl font-bold text-stone-900 text-center mb-8">
          Frequently asked questions
        </h2>
        <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {[
            {
              q: 'Do I need a credit card to try it?',
              a: 'No. The free tier requires no payment details — just start using the tools.',
            },
            {
              q: 'What happens when I hit the free limit?',
              a: 'You can sign up for a free account to reset your limit each month, or upgrade to Pro for unlimited use.',
            },
            {
              q: 'Can I cancel any time?',
              a: 'Yes. Cancel your Pro subscription at any time from your dashboard — no questions asked.',
            },
            {
              q: 'What payment methods are accepted?',
              a: 'All major credit and debit cards via Lemon Squeezy, our payment partner.',
            },
          ].map(({ q, a }) => (
            <div key={q} className="rounded-xl border border-[#e8e3dc] bg-white p-5">
              <h3 className="font-semibold text-stone-900 mb-1.5 text-sm">{q}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
