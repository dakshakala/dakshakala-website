import { mcpPlugin } from '@payloadcms/plugin-mcp'
import type { Access, PayloadRequest, Plugin } from 'payload'

import { hasRole } from '../access/roles'

/**
 * MCP endpoint at /api/mcp, so Claude (or another MCP client) can work with the studio's content.
 *
 * - Only the owner can create, see or revoke MCP API keys (MCP → API Keys in the admin panel).
 * - A key acts as the user who created it, under that user's normal access rules.
 * - Every permission on a new key starts off; the owner switches on what the key may do.
 * - The options below are the ceiling: a key can never do more than what is enabled here.
 */
const ownerOnly: Access = ({ req }) => hasRole(req.user as never, 'owner')
const ownerOnlyAdmin = ({ req }: { req: PayloadRequest }): boolean => hasRole(req.user as never, 'owner')

const all = { find: true, create: true, update: true, delete: true }
const noDelete = { find: true, create: true, update: true, delete: false }

export const mcp: Plugin = mcpPlugin({
  collections: {
    // Content
    pages: { enabled: all, description: 'Website pages' },
    posts: { enabled: all, description: 'Blog posts and journal entries' },
    faqs: { enabled: all, description: 'Frequently asked questions' },
    media: { enabled: { find: true, create: false, update: true, delete: false }, description: 'Uploaded images and files (alt text and captions can be edited; uploading is done in the admin panel)' },
    categories: { enabled: all, description: 'Post categories' },
    // Studio and store catalogue
    'art-forms': { enabled: all, description: 'Traditional art forms taught and sold by the studio' },
    masters: { enabled: all, description: 'Master artists and teachers' },
    artworks: { enabled: all, description: 'Original artworks for sale' },
    materials: { enabled: all, description: 'Art materials and natural pigments for sale' },
    courses: { enabled: all, description: 'Courses offered by the academy' },
    batches: { enabled: all, description: 'Scheduled batches (cohorts) of a course' },
    'discount-codes': { enabled: all, description: 'Shop and course discount codes' },
    // Academy records: no deleting through MCP
    enrolments: { enabled: noDelete, description: 'Student enrolments in batches' },
    assignments: { enabled: noDelete, description: 'Assignments set for batches' },
    certificates: { enabled: noDelete, description: 'Certificates issued to students' },
    'student-files': { enabled: { find: true, create: false, update: false, delete: false }, description: 'Files uploaded by students (read only)' },
    // Money and people: read, plus order status updates
    orders: { enabled: { find: true, create: false, update: true, delete: false }, description: 'Shop and course orders' },
    users: { enabled: { find: true, create: false, update: false, delete: false }, description: 'Owner, teachers and students (read only)' },
  },
  globals: {
    header: { enabled: { find: true, update: true }, description: 'Site header navigation' },
    footer: { enabled: { find: true, update: true }, description: 'Site footer navigation' },
  },
  overrideApiKeyCollection: (collection) => ({
    ...collection,
    access: {
      ...collection.access,
      admin: ownerOnlyAdmin,
      create: ownerOnly,
      read: ownerOnly,
      update: ownerOnly,
      delete: ownerOnly,
      unlock: ownerOnly,
    },
  }),
  mcp: {
    serverOptions: { serverInfo: { name: 'Dakshakala Studio', version: '1.0.0' } },
  },
})
