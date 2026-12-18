import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

type Variant = 'banner' | 'rail' | 'inline'

const HEIGHT: Record<Variant, string> = {
  banner: 'min-h-[132px]',
  rail: 'min-h-[196px]',
  inline: 'min-h-[104px]',
}

/**
 * Isolated affiliate mount point. External partner code may target either the
 * element ID or data-affiliate-slot. Empty slots collapse completely.
 */
export function AffiliateWidgetSlot({
  id,
  variant = 'banner',
  label = 'Partner offer',
  className,
  children,
}: {
  id: string
  variant?: Variant
  label?: string
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      id={id}
      data-affiliate-slot={id}
      data-affiliate-variant={variant}
      data-affiliate-label={label}
      className={cx(
        'relative flex flex-col justify-center gap-2 overflow-hidden rounded-card border border-dashed border-white/15 bg-white/[0.015] p-4 empty:hidden',
        HEIGHT[variant],
        className,
      )}
    >
      {children}
    </div>
  )
}
