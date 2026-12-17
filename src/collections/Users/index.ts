import type { CollectionConfig } from 'payload'

import { hasRole, ownerFieldOnly } from '../../access/roles'

/**
 * Everyone who signs in: the studio owner, teachers (masters) and students.
 * Students can sign up on the site; only the owner can make someone a teacher or owner.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    // Only staff may open the admin panel
    admin: ({ req: { user } }) => hasRole(user as never, 'owner', 'teacher'),
    // Public sign-up creates students (role is forced below)
    create: () => true,
    delete: ({ req: { user } }) => hasRole(user as never, 'owner'),
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user as never, 'owner', 'teacher')) return true
      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user as never, 'owner')) return true
      return { id: { equals: user.id } }
    },
  },
  admin: {
    defaultColumns: ['name', 'email', 'roles', 'country'],
    useAsTitle: 'name',
    group: 'People',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 24 * 7,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        // The very first account (created on /admin) is the studio owner
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
          if (totalDocs === 0) {
            data.roles = ['owner']
            return data
          }
        }
        // Nobody can give themselves a role: anyone who is not the owner becomes / stays a student
        if (!hasRole(req.user as never, 'owner')) {
          if (operation === 'create') data.roles = ['student']
          else delete data.roles
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'As it should appear on certificates' } },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      defaultValue: ['student'],
      saveToJWT: true,
      options: [
        { label: 'Owner', value: 'owner' },
        { label: 'Teacher (master)', value: 'teacher' },
        { label: 'Student', value: 'student' },
      ],
      access: { update: ownerFieldOnly },
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', admin: { description: 'With country code, e.g. +91 98765 43210' } },
        { name: 'country', type: 'text', defaultValue: 'India' },
        { name: 'timezone', type: 'text', defaultValue: 'Asia/Kolkata' },
      ],
    },
    {
      name: 'experience',
      type: 'select',
      options: [
        { label: 'New to painting', value: 'new' },
        { label: 'Some experience', value: 'some' },
        { label: 'Experienced', value: 'experienced' },
      ],
    },
    {
      name: 'address',
      type: 'group',
      fields: [
        { name: 'line1', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'state', type: 'text' },
        { name: 'postcode', type: 'text' },
      ],
    },
    {
      name: 'notifications',
      type: 'group',
      fields: [
        { name: 'classReminders', type: 'checkbox', defaultValue: true },
        { name: 'newMaterials', type: 'checkbox', defaultValue: true },
        { name: 'whatsappReminders', type: 'checkbox', defaultValue: false },
        { name: 'newsletter', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'master',
      type: 'relationship',
      relationTo: 'masters',
      admin: { description: 'For teachers: link this login to their master profile' },
      access: { update: ownerFieldOnly },
    },
  ],
  timestamps: true,
}
