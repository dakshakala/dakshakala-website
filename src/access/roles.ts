import type { Access, FieldAccess, PayloadRequest } from 'payload'

/**
 * Roles
 * - owner:   runs the studio, full access to everything
 * - teacher: a master; sees their own courses, batches, enrolments and assignments
 * - student: sees and edits only their own records
 */
export type Role = 'owner' | 'teacher' | 'student'

type MaybeUser = { id: number | string; roles?: Role[] | null } | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  Boolean(user?.roles?.some((r) => roles.includes(r)))

const userOf = (req: PayloadRequest) => req.user as MaybeUser

export const isOwner: Access = ({ req }) => hasRole(userOf(req), 'owner')
export const isStaff: Access = ({ req }) => hasRole(userOf(req), 'owner', 'teacher')
export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

/** Owner and teachers see everything; a student sees only documents where `field` is their own id. */
export const staffOrOwnRecord =
  (field: string): Access =>
  ({ req }) => {
    const user = userOf(req)
    if (!user) return false
    if (hasRole(user, 'owner', 'teacher')) return true
    return { [field]: { equals: user.id } }
  }

/** Public can read only published/active items; staff see everything. */
export const publicIfActive =
  (field = 'active'): Access =>
  ({ req }) => {
    if (hasRole(userOf(req), 'owner', 'teacher')) return true
    return { [field]: { equals: true } }
  }

export const ownerFieldOnly: FieldAccess = ({ req }) => hasRole(userOf(req), 'owner')
export const staffFieldOnly: FieldAccess = ({ req }) => hasRole(userOf(req), 'owner', 'teacher')
