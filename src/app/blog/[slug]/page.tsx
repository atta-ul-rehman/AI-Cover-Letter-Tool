import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Tag } from 'lucide-react';
import { SITE_NAME } from '@/lib/constants';
import { BLOG_POSTS, getBlogPost } from '@/lib/blog';

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getBlogPost(params.slug);
  if (!post) return {};
  return {
    title: `${post.title} | ${SITE_NAME}`,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

const CATEGORY_COLORS: Record<string, string> = {
  'Cover Letters': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Interview Prep': 'bg-violet-50 text-violet-700 border-violet-200',
  'Career Moves': 'bg-rose-50 text-rose-700 border-rose-200',
  LinkedIn: 'bg-sky-50 text-sky-700 border-sky-200',
};

export default function BlogPostPage({ params }: Props) {
  const post = getBlogPost(params.slug);
  if (!post) notFound();

  const colorClass =
    CATEGORY_COLORS[post.category] ?? 'bg-stone-50 text-stone-700 border-stone-200';

  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f9f8f6]">
      {/* Header */}
      <div className="border-b border-[#e8e3dc] bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${colorClass}`}
            >
              <Tag className="w-3 h-3" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-stone-400">
              <Clock className="w-3 h-3" /> {post.readingTime}
            </span>
            <span className="text-xs text-stone-400">
              {new Date(post.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 leading-tight mb-4">
            {post.title}
          </h1>
          <p className="text-lg text-stone-600 leading-relaxed">{post.description}</p>
        </div>
      </div>

      {/* Article body */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div
          className="prose prose-stone prose-lg max-w-none
            prose-headings:font-display prose-headings:text-stone-900
            prose-h2:text-2xl prose-h2:font-bold prose-h2:mt-10 prose-h2:mb-4
            prose-p:text-stone-700 prose-p:leading-relaxed
            prose-li:text-stone-700
            prose-strong:text-stone-900
            prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline
            prose-ol:my-4 prose-ul:my-4"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      {/* CTA Banner */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-8 text-white text-center">
          <h2 className="font-display text-xl font-bold mb-2">Put this advice into action</h2>
          <p className="text-indigo-100 text-sm mb-5">
            Use our AI tools to create polished, professional documents in minutes.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              { label: 'Write a Cover Letter', href: '/cover-letter' },
              { label: 'Prep for Interviews', href: '/interview-prep' },
              { label: 'Optimize LinkedIn', href: '/linkedin-summary' },
            ].map((cta) => (
              <Link
                key={cta.href}
                href={cta.href}
                className="px-4 py-2 text-sm font-semibold bg-white/20 hover:bg-white/30 rounded-xl border border-white/30 transition-colors"
              >
                {cta.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* More posts */}
      {otherPosts.length > 0 && (
        <div className="border-t border-[#e8e3dc] bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
            <h2 className="font-display text-xl font-bold text-stone-900 mb-6">More articles</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {otherPosts.map((p) => {
                const cc =
                  CATEGORY_COLORS[p.category] ?? 'bg-stone-50 text-stone-700 border-stone-200';
                return (
                  <Link
                    key={p.slug}
                    href={`/blog/${p.slug}`}
                    className="group flex flex-col bg-[#f9f8f6] border border-[#e8e3dc] rounded-xl p-4 hover:shadow-brand-sm transition-all"
                  >
                    <span
                      className={`self-start text-xs font-semibold px-2 py-0.5 rounded-full border mb-3 ${cc}`}
                    >
                      {p.category}
                    </span>
                    <h3 className="text-sm font-semibold text-stone-900 group-hover:text-indigo-700 transition-colors leading-snug">
                      {p.title}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
