import { HTMLAttributes } from 'react';

/** Colour variants for the Badge component */
type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'indigo'
  | 'purple';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Colour variant — defaults to 'default' */
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:  'bg-stone-100 text-stone-700 border border-stone-200',
  success:  'bg-emerald-50 text-emerald-700 border border-emerald-200',
  warning:  'bg-amber-50 text-amber-700 border border-amber-200',
  danger:   'bg-red-50 text-red-700 border border-red-200',
  indigo:   'bg-indigo-50 text-indigo-700 border border-indigo-200',
  purple:   'bg-violet-50 text-violet-700 border border-violet-200',
};

/**
 * Small label badge for statuses, scores, and tags.
 * Uses a <span> so it can appear inline.
 */
function Badge({
  variant = 'default',
  children,
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantClasses[variant],
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}

export { Badge };
export type { BadgeProps, BadgeVariant };
