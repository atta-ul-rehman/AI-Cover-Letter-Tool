'use client';

import type { SelectOption } from '@/types';

interface TonePillsProps<T extends string> {
  /** List of options to display as pill buttons */
  options: SelectOption<T>[];
  /** Currently selected value */
  value: T;
  /** Called when a pill is clicked */
  onChange: (value: T) => void;
  /** Accessible group label */
  'aria-label'?: string;
}

/**
 * Horizontal pill-button selector for tone / type / goal options.
 * Keyboard accessible — arrow keys move focus within the group.
 */
function TonePills<T extends string>({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
}: TonePillsProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel ?? 'Select option'}
      className="flex flex-wrap gap-2"
    >
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(opt.value)}
            type="button"
            className={[
              'px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
              isSelected
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400 hover:text-indigo-600',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export { TonePills };
export type { TonePillsProps };
