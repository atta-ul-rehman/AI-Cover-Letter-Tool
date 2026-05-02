'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

/** Visual style variants for the Button component */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** Size variants for the Button component */
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant — defaults to 'primary' */
  variant?: ButtonVariant;
  /** Size variant — defaults to 'md' */
  size?: ButtonSize;
  /** Shows a loading spinner and disables interaction when true */
  isLoading?: boolean;
  /** Optional icon to render before the label */
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm ' +
    'hover:from-indigo-500 hover:to-violet-500 hover:shadow-brand-sm hover:-translate-y-px ' +
    'active:translate-y-0 active:shadow-none ' +
    'disabled:from-indigo-300 disabled:to-violet-300 disabled:shadow-none disabled:translate-y-0',
  secondary:
    'bg-white text-stone-800 border border-[#e8e3dc] shadow-sm ' +
    'hover:bg-stone-50 hover:border-stone-300 active:bg-stone-100 disabled:opacity-50',
  ghost:
    'text-stone-600 hover:text-stone-900 hover:bg-stone-100 active:bg-stone-200 disabled:opacity-50',
  danger:
    'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm ' +
    'hover:from-red-500 hover:to-rose-500 disabled:from-red-300 disabled:to-rose-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2',
};

/**
 * Reusable Button component with variant, size, loading state, and icon support.
 * Forwards ref to the underlying <button> element.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      icon,
      children,
      className = '',
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        className={[
          'inline-flex items-center justify-center font-body font-medium rounded-lg',
          'transition-all duration-150 focus-visible:outline-none',
          'focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
          variantClasses[variant],
          sizeClasses[size],
          disabled || isLoading ? 'cursor-not-allowed' : 'cursor-pointer',
          className,
        ].join(' ')}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="animate-spin h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          icon && <span className="shrink-0">{icon}</span>
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';

export { Button };
export type { ButtonProps, ButtonVariant, ButtonSize };
