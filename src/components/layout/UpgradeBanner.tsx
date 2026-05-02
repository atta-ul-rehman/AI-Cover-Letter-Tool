'use client';

import Link from 'next/link';
import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { PRO_MONTHLY_PRICE_USD } from '@/lib/constants';

/**
 * Upsell banner shown below tool output for free users.
 * Gradient design, dismissible.
 */
function UpgradeBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Upgrade offer"
      className="relative overflow-hidden flex items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm"
      style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
    >
      {/* subtle noise overlay */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
      <div className="relative flex items-center gap-2.5 text-white">
        <span className="h-6 w-6 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        </span>
        <span className="font-medium">
          Unlock unlimited generations &amp; Word export —{' '}
          <Link
            href="/pricing"
            className="underline underline-offset-2 decoration-white/60 hover:decoration-white font-semibold transition-all"
          >
            Go Pro for ${PRO_MONTHLY_PRICE_USD}/month
          </Link>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss upgrade offer"
        className="relative shrink-0 rounded-md p-1 text-white/60 hover:text-white hover:bg-white/15 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export { UpgradeBanner };
