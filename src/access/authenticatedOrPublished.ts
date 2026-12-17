import type { Access } from 'payload'

import { hasRole } from './roles'

/** Staff see drafts; everyone else (students included) sees only published content. */
export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (hasRole(user as never, 'owner', 'teacher')) {
    return true
  }

  return {
    _status: {
      equals: 'published',
    },
  }
}
