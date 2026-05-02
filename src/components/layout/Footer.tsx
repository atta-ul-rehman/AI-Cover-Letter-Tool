import Link from 'next/link';
import { PenLine } from 'lucide-react';
import { NAV_LINKS, SITE_NAME } from '@/lib/constants';

const FOOTER_LINKS = [
  ...NAV_LINKS,
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Blog' },
];

/**
 * Site-wide footer with tool links and legal text.
 */
function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#e8e3dc] bg-[#f4f2ee] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="flex items-center gap-2 font-display font-bold text-stone-900 hover:opacity-75 transition-opacity"
              aria-label={`${SITE_NAME} home`}
            >
              <span className="h-6 w-6 rounded-md bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
                <PenLine className="h-3 w-3 text-white" aria-hidden="true" />
              </span>
              <span className="gradient-text">{SITE_NAME}</span>
            </Link>
            <p className="mt-1.5 text-xs text-stone-500 max-w-xs leading-relaxed">
              Free AI tools for job seekers — cover letters, interview prep,
              resignation letters, and LinkedIn summaries.
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-500 hover:text-stone-900 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-[#e8e3dc] text-xs text-stone-400">
          <p>
            &copy; {year} {SITE_NAME}. All rights reserved. Not affiliated with any
            employer or job board.
          </p>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
