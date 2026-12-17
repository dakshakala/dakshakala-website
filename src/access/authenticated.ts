import type { AccessArgs } from 'payload'

import type { User } from '@/payload-types'
import { hasRole } from './roles'

type isAuthenticated = (args: AccessArgs<User>) => boolean

/**
 * Used by the template's pages, posts, media and categories.
 * Students also log in, so "may edit site content" means staff (owner or teacher), not just "logged in".
 */
export const authenticated: isAuthenticated = ({ req: { user } }) => {
  return hasRole(user as never, 'owner', 'teacher')
}
