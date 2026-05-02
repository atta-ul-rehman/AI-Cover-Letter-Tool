'use client';

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
} from 'docx';

/**
 * Generates a Word .docx blob from plain text content.
 * Splits content on double newlines to create paragraphs.
 *
 * @param content - The text content to embed in the document
 * @param title   - Optional document title shown as a heading
 * @returns A Blob containing the .docx file
 */
export async function generateDocx(content: string, title?: string): Promise<Blob> {
  const paragraphs: Paragraph[] = [];

  if (title) {
    paragraphs.push(
      new Paragraph({
        text: title,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 300 },
      }),
    );
  }

  const lines = content.split(/\n\n+/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: trimmed, size: 24 })],
        alignment: AlignmentType.LEFT,
        spacing: { after: 200 },
      }),
    );
  }

  const doc = new Document({
    sections: [{ properties: {}, children: paragraphs }],
  });

  const buffer = await Packer.toBlob(doc);
  return buffer;
}

/**
 * Triggers a browser download of the given blob as a .docx file.
 *
 * @param blob     - Blob returned from generateDocx
 * @param filename - Name of the downloaded file (without extension)
 */
export function downloadDocx(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
