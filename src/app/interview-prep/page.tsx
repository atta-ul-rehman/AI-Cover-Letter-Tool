import type { Metadata } from 'next';
import { TOOL_META } from '@/lib/constants';
import { InterviewPrepGenerator } from '@/components/interview-prep/InterviewPrepGenerator';

export const metadata: Metadata = {
  title: TOOL_META['interview-prep'].title,
  description: TOOL_META['interview-prep'].description,
  alternates: { canonical: '/interview-prep' },
  openGraph: {
    title: TOOL_META['interview-prep'].title,
    description: TOOL_META['interview-prep'].description,
  },
  twitter: {
    title: TOOL_META['interview-prep'].title,
    description: TOOL_META['interview-prep'].description,
  },
};

export default function InterviewPrepPage() {
  return <InterviewPrepGenerator />;
}
