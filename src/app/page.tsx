import type { Metadata } from 'next';
import { TOOL_META } from '@/lib/constants';
import { CoverLetterGenerator } from '@/components/cover-letter/CoverLetterGenerator';

export const metadata: Metadata = {
  title: TOOL_META['cover-letter'].title,
  description: TOOL_META['cover-letter'].description,
  alternates: { canonical: '/' },
  openGraph: {
    title: TOOL_META['cover-letter'].title,
    description: TOOL_META['cover-letter'].description,
  },
  twitter: {
    title: TOOL_META['cover-letter'].title,
    description: TOOL_META['cover-letter'].description,
  },
};

export default function HomePage() {
  return <CoverLetterGenerator />;
}
