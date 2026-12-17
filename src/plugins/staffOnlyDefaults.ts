import type { Access, Config, Plugin } from 'payload'

import { hasRole } from '../access/roles'

const staff: Access = ({ req }) => hasRole(req.user as never, 'owner', 'teacher')
const OPS = ['create', 'read', 'update', 'delete'] as const

/**
 * Payload's default access is "any logged-in user". On this site students log in too,
 * so every collection or global that doesn't set its own rule becomes staff-only.
 * Explicit rules (public reads, form submissions, students' own records) are left untouched.
 * Runs last, after the other plugins have added their collections.
 */
export const staffOnlyDefaults: Plugin = (config: Config): Config => ({
  ...config,
  collections: (config.collections || []).map((c) => {
    const access = { ...(c.access || {}) } as Record<string, unknown>
    for (const op of OPS) if (access[op] === undefined) access[op] = staff
    return { ...c, access }
  }),
  globals: (config.globals || []).map((g) => {
    const access = { ...(g.access || {}) } as Record<string, unknown>
    if (access.update === undefined) access.update = staff
    return { ...g, access }
  }),
})
