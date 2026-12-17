import type { CollectionConfig } from 'payload'
import { randomBytes } from 'crypto'

import { anyone } from '../../access/anyone'
import { hasRole, isLoggedIn, isOwner, isStaff, staffFieldOnly, staffOrOwnRecord } from '../../access/roles'

const addressFields = [
  { name: 'line1', type: 'text' as const },
  { name: 'city', type: 'text' as const },
  { name: 'state', type: 'text' as const },
  { name: 'postcode', type: 'text' as const },
  { name: 'country', type: 'text' as const },
]

/** A student's place in a batch */
export const Enrolments: CollectionConfig = {
  slug: 'enrolments',
  admin: { useAsTitle: 'ref', group: 'People', defaultColumns: ['ref', 'student', 'batch', 'status', 'amount', 'currency'] },
  access: {
    read: staffOrOwnRecord('student'),
    create: isLoggedIn,
    update: isStaff,
    delete: isOwner,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create') {
          data.ref = data.ref || `EN-${randomBytes(4).toString('hex').toUpperCase()}`
          // Students can only enrol themselves, and never mark themselves paid
          if (!hasRole(req.user as never, 'owner', 'teacher')) {
            data.student = req.user?.id
            data.status = 'pending'
            delete data.paymentId
          }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'ref', type: 'text', unique: true, admin: { readOnly: true } },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true },
    { name: 'batch', type: 'relationship', relationTo: 'batches', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Awaiting payment', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Waiting list', value: 'waitlist' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Refunded', value: 'refunded' },
      ],
      access: { update: staffFieldOnly },
    },
    {
      type: 'row',
      fields: [
        { name: 'priceList', type: 'select', options: [{ label: 'India ₹', value: 'INR' }, { label: 'Outside India US$', value: 'USD' }] },
        { name: 'currency', type: 'text', admin: { readOnly: true } },
        { name: 'amount', type: 'number', admin: { readOnly: true, description: 'Charged amount after discount' } },
      ],
    },
    { name: 'discountCode', type: 'relationship', relationTo: 'discount-codes' },
    { name: 'paymentId', type: 'text', admin: { readOnly: true, description: 'Filled by Razorpay (Phase 8)' }, access: { read: staffFieldOnly } },
    { name: 'timezone', type: 'text' },
    { name: 'goals', label: 'What they want from the course', type: 'textarea' },
    { name: 'billingAddress', type: 'group', fields: addressFields },
    {
      name: 'consent',
      type: 'group',
      fields: [
        { name: 'terms', type: 'checkbox', required: true },
        { name: 'at', type: 'date', admin: { readOnly: true } },
      ],
    },
  ],
}

/** Private files students upload (assignments). Never public. */
export const StudentFiles: CollectionConfig = {
  slug: 'student-files',
  admin: { group: 'People', defaultColumns: ['filename', 'owner', 'createdAt'] },
  access: { read: staffOrOwnRecord('owner'), create: isLoggedIn, update: isStaff, delete: isStaff },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && req.user) data.owner = req.user.id
        return data
      },
    ],
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'],
  },
  fields: [{ name: 'owner', type: 'relationship', relationTo: 'users', admin: { readOnly: true } }],
}

/** Assignment submissions and the teacher's feedback */
export const Assignments: CollectionConfig = {
  slug: 'assignments',
  admin: { useAsTitle: 'title', group: 'Academy', defaultColumns: ['title', 'student', 'batch', 'status'] },
  access: { read: staffOrOwnRecord('student'), create: isLoggedIn, update: isStaff, delete: isOwner },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && !hasRole(req.user as never, 'owner', 'teacher')) {
          data.student = req.user?.id
          data.status = 'submitted'
          delete data.feedback
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true },
    { name: 'batch', type: 'relationship', relationTo: 'batches', required: true },
    { name: 'files', type: 'upload', relationTo: 'student-files', hasMany: true, required: true },
    { name: 'note', label: 'Note for the teacher', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'submitted',
      options: [
        { label: 'Submitted', value: 'submitted' },
        { label: 'In review', value: 'review' },
        { label: 'Feedback ready', value: 'feedback' },
      ],
      access: { update: staffFieldOnly },
    },
    { name: 'feedback', type: 'textarea', access: { update: staffFieldOnly } },
  ],
}

/** Orders from the Art Store */
export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: { useAsTitle: 'ref', group: 'Store', defaultColumns: ['ref', 'customer', 'status', 'total', 'currency', 'createdAt'] },
  access: { read: staffOrOwnRecord('customer'), create: isLoggedIn, update: isOwner, delete: isOwner },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create') {
          data.ref = data.ref || `DK-${randomBytes(4).toString('hex').toUpperCase()}`
          if (!hasRole(req.user as never, 'owner')) {
            data.customer = req.user?.id
            data.status = 'pending'
            delete data.paymentId
            // Totals are always recalculated on the server from current prices (checkout, Phase 5)
          }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'ref', type: 'text', unique: true, admin: { readOnly: true } },
    { name: 'customer', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'items',
      type: 'array',
      required: true,
      fields: [
        { name: 'product', type: 'relationship', relationTo: ['artworks', 'materials'], required: true },
        { name: 'quantity', type: 'number', min: 1, defaultValue: 1 },
        { name: 'unitPrice', type: 'number', admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'currency', type: 'select', options: ['INR', 'USD'], admin: { readOnly: true } },
        { name: 'subtotal', type: 'number', admin: { readOnly: true } },
        { name: 'shipping', type: 'number', admin: { readOnly: true } },
        { name: 'discount', type: 'number', admin: { readOnly: true } },
        { name: 'total', type: 'number', admin: { readOnly: true } },
      ],
    },
    { name: 'discountCode', type: 'relationship', relationTo: 'discount-codes' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Awaiting payment', value: 'pending' },
        { label: 'Paid', value: 'paid' },
        { label: 'Packed', value: 'packed' },
        { label: 'Shipped', value: 'shipped' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Refunded', value: 'refunded' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'shippingAddress', type: 'group', fields: [{ name: 'name', type: 'text' }, { name: 'phone', type: 'text' }, ...addressFields] },
    { name: 'trackingNumber', type: 'text', admin: { position: 'sidebar' } },
    { name: 'courier', type: 'text', admin: { position: 'sidebar' } },
    { name: 'paymentId', type: 'text', admin: { readOnly: true, position: 'sidebar' }, access: { read: staffFieldOnly } },
    { name: 'customNote', label: 'Customisation request', type: 'textarea' },
  ],
}

/** Discount codes, e.g. DIWALI10 */
export const DiscountCodes: CollectionConfig = {
  slug: 'discount-codes',
  admin: { useAsTitle: 'code', group: 'Store', defaultColumns: ['code', 'type', 'value', 'appliesTo', 'validTo', 'used'] },
  access: { read: isStaff, create: isOwner, update: isOwner, delete: isOwner },
  fields: [
    { name: 'code', type: 'text', required: true, unique: true, hooks: { beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value)] } },
    {
      type: 'row',
      fields: [
        { name: 'type', type: 'select', required: true, defaultValue: 'percent', options: [{ label: 'Percent off', value: 'percent' }, { label: 'Fixed amount off', value: 'fixed' }] },
        { name: 'value', type: 'number', required: true, min: 0, admin: { description: 'Percent, or amount in the price list’s currency' } },
      ],
    },
    { name: 'appliesTo', type: 'select', defaultValue: 'all', options: [{ label: 'Everything', value: 'all' }, { label: 'Classes only', value: 'courses' }, { label: 'Store only', value: 'store' }] },
    { name: 'priceList', type: 'select', defaultValue: 'both', options: [{ label: 'Both price lists', value: 'both' }, { label: 'India ₹ only', value: 'INR' }, { label: 'Outside India US$ only', value: 'USD' }] },
    { name: 'courses', type: 'relationship', relationTo: 'courses', hasMany: true, admin: { description: 'Limit to these classes (optional)' } },
    {
      type: 'row',
      fields: [
        { name: 'validFrom', type: 'date' },
        { name: 'validTo', type: 'date' },
        { name: 'maxUses', type: 'number', min: 1 },
        { name: 'used', type: 'number', defaultValue: 0, admin: { readOnly: true } },
      ],
    },
    { name: 'active', type: 'checkbox', defaultValue: true },
  ],
}

/** Certificates of completion, each with a public verification page */
export const Certificates: CollectionConfig = {
  slug: 'certificates',
  admin: { useAsTitle: 'certificateId', group: 'Academy', defaultColumns: ['certificateId', 'student', 'course', 'issuedAt'] },
  access: { read: staffOrOwnRecord('student'), create: isStaff, update: isOwner, delete: isOwner },
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create') {
          data.certificateId = data.certificateId || `DK-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`
          data.issuedAt = data.issuedAt || new Date().toISOString()
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'certificateId', type: 'text', unique: true, admin: { readOnly: true, description: 'Used in the public link dakshakala.com/verify/<id>' } },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true },
    { name: 'nameOnCertificate', type: 'text', required: true },
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true },
    { name: 'batch', type: 'relationship', relationTo: 'batches' },
    { name: 'issuedAt', type: 'date', admin: { readOnly: true } },
    { name: 'revoked', type: 'checkbox', defaultValue: false },
  ],
}

/** FAQs for the Academy and the Art Store */
export const FAQs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', group: 'Content', defaultColumns: ['question', 'category', 'order'] },
  access: { read: anyone, create: isOwner, update: isOwner, delete: isOwner },
  fields: [
    { name: 'question', type: 'text', required: true, localized: true },
    { name: 'answer', type: 'textarea', required: true, localized: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Academy & classes', value: 'academy' },
        { label: 'Art Store', value: 'store' },
        { label: 'Prices & payment', value: 'payment' },
        { label: 'Shipping & returns', value: 'shipping' },
        { label: 'Account & privacy', value: 'account' },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
