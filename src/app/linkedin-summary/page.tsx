import type { Metadata } from 'next';
import { TOOL_META } from '@/lib/constants';
import { LinkedInSummaryGenerator } from '@/components/linkedin-summary/LinkedInSummaryGenerator';

export const metadata: Metadata = {
  title: TOOL_META['linkedin-summary'].title,
  description: TOOL_META['linkedin-summary'].description,
  alternates: { canonical: '/linkedin-summary' },
  openGraph: {
    title: TOOL_META['linkedin-summary'].title,
    description: TOOL_META['linkedin-summary'].description,
  },
  twitter: {
    title: TOOL_META['linkedin-summary'].title,
    description: TOOL_META['linkedin-summary'].description,
  },
};

export default function LinkedInSummaryPage() {
  return <LinkedInSummaryGenerator />;
}
