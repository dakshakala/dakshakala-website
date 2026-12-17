import clsx from 'clsx'
import React from 'react'

import { SITE_NAME } from '@/utilities/site'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

// Dakshakala emblem (page 2 of the "Dakshakala" Canva design), transparent background
export const Logo = (props: Props) => {
  const { loading: loadingFromProps, priority: priorityFromProps, className } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'

  return (
    /* eslint-disable @next/next/no-img-element */
    <img
      alt={SITE_NAME}
      width={440}
      height={440}
      loading={loading}
      fetchPriority={priority}
      decoding="async"
      className={clsx('h-20 w-20 md:h-24 md:w-24', className)}
      src="/logo.png"
    />
  )
}
