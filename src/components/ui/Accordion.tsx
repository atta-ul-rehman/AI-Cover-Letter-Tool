'use client';

import { useState, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionItemData {
  id: string | number;
  question: string;
  answer: string;
}

interface AccordionProps {
  /** Array of question/answer pairs to render */
  items: AccordionItemData[];
  /** Optional render prop for a custom action (e.g. Copy button) per item */
  renderAction?: (item: AccordionItemData) => ReactNode;
}

/**
 * Expandable accordion list for interview questions and answers.
 * Only one item can be open at a time.
 */
function Accordion({ items, renderAction }: AccordionProps) {
  const [openId, setOpenId] = useState<string | number | null>(null);

  const toggle = (id: string | number) =>
    setOpenId((prev) => (prev === id ? null : id));

  return (
    <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 overflow-hidden">
      {items.map((item, index) => {
        const isOpen = openId === item.id;
        const headingId = `accordion-heading-${item.id}`;
        const panelId = `accordion-panel-${item.id}`;

        return (
          <div key={item.id} className="bg-white">
            <h3>
              <button
                id={headingId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className={[
                  'w-full flex items-center justify-between gap-4 px-5 py-4',
                  'text-left text-sm font-medium text-gray-900',
                  'hover:bg-gray-50 transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500',
                ].join(' ')}
              >
                <span className="flex items-center gap-3">
                  <span className="shrink-0 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-full px-2 py-0.5">
                    Q{index + 1}
                  </span>
                  <span>{item.question}</span>
                </span>
                <ChevronDown
                  className={[
                    'shrink-0 h-4 w-4 text-gray-400 transition-transform duration-200',
                    isOpen ? 'rotate-180' : '',
                  ].join(' ')}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={headingId}
              hidden={!isOpen}
            >
              <div className="px-5 pb-5 pt-2 space-y-3">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {item.answer}
                </p>
                {renderAction && (
                  <div className="flex justify-end">{renderAction(item)}</div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { Accordion };
export type { AccordionProps, AccordionItemData };
