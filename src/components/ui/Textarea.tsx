'use client';

import { forwardRef, TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Label text displayed above the textarea */
  label?: string;
  /** Error message — shows in red below the textarea */
  error?: string;
  /** Helper text shown when there's no error */
  hint?: string;
  /** Shows a character count below the textarea (requires maxLength) */
  showCount?: boolean;
}

/**
 * Accessible multi-line textarea with label, error, hint, and char count support.
 * Forwards ref to the underlying <textarea> element.
 */
const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, error, hint, showCount = false, className = '', id, value, ...props },
    ref,
  ) => {
    const textareaId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const hintId = hint ? `${textareaId}-hint` : undefined;
    const errorId = error ? `${textareaId}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    const currentLength = typeof value === 'string' ? value.length : 0;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-gray-700"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          aria-describedby={describedBy}
          aria-invalid={!!error}
          className={[
            'block w-full rounded-lg border px-3 py-2 text-sm',
            'text-gray-900 placeholder:text-gray-400 resize-y min-h-[120px]',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
            'transition-colors duration-150',
            error
              ? 'border-red-400 bg-red-50'
              : 'border-gray-300 bg-white hover:border-gray-400',
            props.disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : '',
            className,
          ].join(' ')}
          {...props}
        />
        <div className="flex items-center justify-between">
          <div>
            {error && (
              <p id={errorId} className="text-xs text-red-600" role="alert">
                {error}
              </p>
            )}
            {hint && !error && (
              <p id={hintId} className="text-xs text-gray-500">
                {hint}
              </p>
            )}
          </div>
          {showCount && props.maxLength && (
            <p
              className={[
                'text-xs tabular-nums',
                currentLength > props.maxLength * 0.9
                  ? 'text-amber-600'
                  : 'text-gray-400',
              ].join(' ')}
            >
              {currentLength} / {props.maxLength}
            </p>
          )}
        </div>
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export { Textarea };
export type { TextareaProps };
