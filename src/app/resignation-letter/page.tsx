import type { Metadata } from 'next';
import { TOOL_META } from '@/lib/constants';
import { ResignationLetterGenerator } from '@/components/resignation-letter/ResignationLetterGenerator';

export const metadata: Metadata = {
  title: TOOL_META['resignation-letter'].title,
  description: TOOL_META['resignation-letter'].description,
  alternates: { canonical: '/resignation-letter' },
  openGraph: {
    title: TOOL_META['resignation-letter'].title,
    description: TOOL_META['resignation-letter'].description,
  },
  twitter: {
    title: TOOL_META['resignation-letter'].title,
    description: TOOL_META['resignation-letter'].description,
  },
};

export default function ResignationLetterPage() {
  return <ResignationLetterGenerator />;
}
