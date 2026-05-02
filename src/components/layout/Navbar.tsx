'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_LINKS, SITE_NAME } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { Sparkles, PenLine } from 'lucide-react';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

/**
 * Top navigation bar with logo, tool links, and Upgrade CTA.
 * Collapses to a hamburger menu on mobile.
 */
function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#f9f8f6]/90 backdrop-blur-md border-b border-[#e8e3dc]">
      <nav
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-display font-bold text-lg tracking-tight hover:opacity-80 transition-opacity"
          aria-label={`${SITE_NAME} home`}
        >
          <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-brand-sm flex-shrink-0">
            <PenLine className="h-3.5 w-3.5 text-white" aria-hidden="true" />
          </span>
          <span className="gradient-text">{SITE_NAME}</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-0.5">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'text-indigo-700 bg-indigo-50 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100',
                ].join(' ')}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/pricing">
            <Button
              size="sm"
              icon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
              aria-label="Upgrade to JobDraft Pro"
            >
              Upgrade to Pro
            </Button>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden rounded-lg p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#e8e3dc] bg-[#f9f8f6] px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'block px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'text-indigo-700 bg-indigo-50'
                    : 'text-stone-700 hover:text-stone-900 hover:bg-stone-100',
                ].join(' ')}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2">
            <Link href="/pricing" onClick={() => setMobileOpen(false)}>
              <Button
                size="sm"
                className="w-full"
                icon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Upgrade to Pro
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export { Navbar };
