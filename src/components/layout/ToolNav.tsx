'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Mic2, LogOut, Linkedin } from 'lucide-react';

const TOOLS = [
  {
    href: '/',
    label: 'Cover Letter',
    icon: FileText,
    activeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    activeIcon: 'text-indigo-500',
  },
  {
    href: '/interview-prep',
    label: 'Interview Prep',
    icon: Mic2,
    activeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    activeIcon: 'text-violet-500',
  },
  {
    href: '/resignation-letter',
    label: 'Resignation Letter',
    icon: LogOut,
    activeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    activeIcon: 'text-amber-500',
  },
  {
    href: '/linkedin-summary',
    label: 'LinkedIn Summary',
    icon: Linkedin,
    activeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    activeIcon: 'text-sky-500',
  },
] as const;

/**
 * Pill-style tool switcher shown at the top of every tool page.
 * Lets users jump between all 4 tools at a glance.
 */
function ToolNav() {
  const pathname = usePathname();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
      <div
        className="inline-flex flex-wrap gap-2"
        role="navigation"
        aria-label="Switch AI tool"
      >
        {TOOLS.map(({ href, label, icon: Icon, activeClass, activeIcon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={[
                'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150',
                isActive
                  ? activeClass
                  : 'bg-white border-stone-200 text-stone-500 hover:border-stone-300 hover:text-stone-700 hover:bg-stone-50',
              ].join(' ')}
            >
              <Icon
                className={['h-3 w-3 flex-shrink-0', isActive ? activeIcon : 'text-stone-400'].join(' ')}
                aria-hidden="true"
              />
              {label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export { ToolNav };
