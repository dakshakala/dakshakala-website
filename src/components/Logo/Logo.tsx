import clsx from 'clsx'
import React from 'react'

import { SITE_NAME } from '@/utilities/site'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

// Primary Dakshakala logo (brand/dakshakala-logo-primary.svg)
export const Logo = (props: Props) => {
  const { loading: loadingFromProps, priority: priorityFromProps, className } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'

  return (
    /* eslint-disable @next/next/no-img-element */
    <img
      alt={SITE_NAME}
      width={1500}
      height={1500}
      loading={loading}
      fetchPriority={priority}
      decoding="async"
      className={clsx('h-20 w-20 md:h-24 md:w-24', className)}
      src="/logo.svg"
    />
  )
}
