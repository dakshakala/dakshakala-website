import clsx from 'clsx'
import React from 'react'

import { SITE_NAME } from '@/utilities/site'

interface Props {
  className?: string
  // Kept for the existing call sites; the text wordmark has nothing to load
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

// Text wordmark until a Dakshakala logo file is added. It is drawn white like the
// template's logo, so the `invert dark:invert-0` classes in the header still apply.
export const Logo = ({ className }: Props) => {
  return (
    <span
      aria-label={SITE_NAME}
      className={clsx(
        'inline-block text-white text-2xl font-semibold tracking-tight leading-[34px] whitespace-nowrap',
        className,
      )}
    >
      Dakshakala
    </span>
  )
}
