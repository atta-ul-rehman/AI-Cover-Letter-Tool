import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SITE_NAME } from '@/lib/constants';
import { BLOG_POSTS } from '@/lib/blog';

export const metadata: Metadata = {
  title: `Blog | ${SITE_NAME}`,
  description: `Job search tips, resume advice, and career guides from the ${SITE_NAME} team.`,
  alternates: { canonical: '/blog' },
  openGraph: {
    title: `Blog | ${SITE_NAME}`,
    description: `Job search tips, resume advice, and career guides from the ${SITE_NAME} team.`,
  },
  twitter: {
    title: `Blog | ${SITE_NAME}`,
    description: `Job search tips, resume advice, and career guides from the ${SITE_NAME} team.`,
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  'Cover Letters': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Interview Prep': 'bg-violet-50 text-violet-700 border-violet-200',
  'Career Moves': 'bg-rose-50 text-rose-700 border-rose-200',
  LinkedIn: 'bg-sky-50 text-sky-700 border-sky-200',
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[#f9f8f6]">
      {/* Hero */}
      <section className="border-b border-[#e8e3dc] bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <p className="text-sm font-semibold tracking-widest text-indigo-600 uppercase mb-4 animate-fade-up-1">
            Career Resources
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-stone-900 mb-4 animate-fade-up-2">
            Job Search <span className="gradient-text">Guides &amp; Tips</span>
          </h1>
          <p className="text-lg text-stone-600 max-w-2xl mx-auto animate-fade-up-3">
            Practical advice on cover letters, interviews, LinkedIn, and career moves — written by people who care about your success.
          </p>
        </div>
      </section>

      {/* Posts grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid sm:grid-cols-2 gap-6">
          {BLOG_POSTS.map((post, i) => {
            const colorClass =
              CATEGORY_COLORS[post.category] ?? 'bg-stone-50 text-stone-700 border-stone-200';
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className={`group flex flex-col bg-white border border-[#e8e3dc] rounded-2xl p-6 hover:shadow-brand transition-all duration-200 animate-fade-up-${Math.min(i + 1, 3)}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${colorClass}`}
                  >
                    {post.category}
                  </span>
                  <span className="text-xs text-stone-400">{post.readingTime}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-stone-900 mb-2 group-hover:text-indigo-700 transition-colors leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-stone-600 flex-1 leading-relaxed mb-4">
                  {post.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-400">
                    {new Date(post.publishedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-indigo-600 group-hover:gap-2 transition-all">
                    Read more <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[#e8e3dc] bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-3">
            Ready to put these tips into practice?
          </h2>
          <p className="text-stone-600 mb-6">
            Use our AI-powered tools to create polished documents in minutes.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {[
              { label: 'Cover Letter', href: '/cover-letter' },
              { label: 'Interview Prep', href: '/interview-prep' },
              { label: 'Resignation Letter', href: '/resignation-letter' },
              { label: 'LinkedIn Summary', href: '/linkedin-summary' },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="px-4 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors"
              >
                {tool.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
