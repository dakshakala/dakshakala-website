import type { CollectionConfig } from 'payload'

import { anyone } from '../../access/anyone'
import { isOwner, isStaff, publicIfActive, staffFieldOnly } from '../../access/roles'
import { priceFields, slugField } from '../../fields/prices'

const STATES = [
  'Andhra Pradesh', 'Bihar', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Odisha', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other',
].map((s) => ({ label: s, value: s }))

/** Madhubani, Gond, Tanjore, Warli … */
export const ArtForms: CollectionConfig = {
  slug: 'art-forms',
  labels: { singular: 'Art form', plural: 'Art forms' },
  admin: { useAsTitle: 'name', group: 'Studio', defaultColumns: ['name', 'region', 'order'] },
  access: { read: anyone, create: isOwner, update: isOwner, delete: isOwner },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    slugField('name'),
    { name: 'region', type: 'text', localized: true, admin: { description: 'e.g. Mithila, Bihar' } },
    { name: 'state', type: 'select', options: STATES },
    { name: 'story', type: 'textarea', localized: true, admin: { description: 'Two or three sentences about where it comes from' } },
    { name: 'lookFor', type: 'text', localized: true, admin: { description: 'What to look for, e.g. double-line borders, fish, peacocks' } },
    { name: 'gi', label: 'Has a Geographical Indication (GI) tag', type: 'checkbox' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}

/** The artists who teach and sell, credited by name */
export const Masters: CollectionConfig = {
  slug: 'masters',
  admin: { useAsTitle: 'name', group: 'Studio', defaultColumns: ['name', 'artForm', 'state', 'active'] },
  access: { read: publicIfActive(), create: isOwner, update: isStaff, delete: isOwner },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'artForm', type: 'relationship', relationTo: 'art-forms', required: true },
    {
      type: 'row',
      fields: [
        { name: 'hometown', type: 'text', admin: { description: 'Village or town' } },
        { name: 'state', type: 'select', options: STATES },
        { name: 'paintingSince', type: 'number', admin: { description: 'Year' } },
      ],
    },
    { name: 'bio', type: 'textarea', localized: true, admin: { description: 'Lineage, training, awards, what they love about their art form' } },
    { name: 'portrait', type: 'upload', relationTo: 'media' },
    { name: 'handwrittenNote', type: 'upload', relationTo: 'media', admin: { description: 'Photo of a line in their own handwriting (optional)' } },
    { name: 'videoUrl', type: 'text', admin: { description: 'Short clip of them painting (optional)' } },
    {
      name: 'giStatus',
      label: 'GI register',
      type: 'select',
      defaultValue: 'unknown',
      options: [
        { label: 'Registered', value: 'registered' },
        { label: 'Not registered', value: 'not' },
        { label: 'Not applicable / unknown', value: 'unknown' },
      ],
    },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Show on the website' } },
  ],
}

/** Original paintings for sale */
export const Artworks: CollectionConfig = {
  slug: 'artworks',
  admin: { useAsTitle: 'title', group: 'Store', defaultColumns: ['title', 'sku', 'master', 'status', 'priceINR'] },
  access: { read: publicIfActive(), create: isStaff, update: isStaff, delete: isOwner },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('title'),
    { name: 'sku', type: 'text', required: true, unique: true, admin: { description: 'e.g. DK-MAD-0001' } },
    {
      type: 'row',
      fields: [
        { name: 'artForm', type: 'relationship', relationTo: 'art-forms', required: true },
        { name: 'master', type: 'relationship', relationTo: 'masters', required: true },
      ],
    },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, required: true, admin: { description: 'First image is the main one. Upload as-is: the card takes the painting’s own shape.' } },
    {
      type: 'row',
      fields: [
        { name: 'widthCm', type: 'number', min: 0 },
        { name: 'heightCm', type: 'number', min: 0 },
        { name: 'medium', type: 'text', localized: true, admin: { description: 'e.g. natural pigments on handmade paper' } },
      ],
    },
    priceFields({ required: true }),
    { name: 'description', type: 'textarea', localized: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'available',
      options: [
        { label: 'Available', value: 'available' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Sold', value: 'sold' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'customisable', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Show “Customise on WhatsApp”' } },
    { name: 'shippingWeightGrams', type: 'number', admin: { position: 'sidebar' } },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Show on the website' } },
  ],
}

/** Pigments, paper, brushes and kits */
export const Materials: CollectionConfig = {
  slug: 'materials',
  labels: { singular: 'Art material', plural: 'Art materials & kits' },
  admin: { useAsTitle: 'name', group: 'Store', defaultColumns: ['name', 'category', 'stock', 'priceINR'] },
  access: { read: publicIfActive(), create: isOwner, update: isOwner, delete: isOwner },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    slugField('name'),
    { name: 'sku', type: 'text', required: true, unique: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Pigments', value: 'pigments' },
        { label: 'Paper & boards', value: 'paper' },
        { label: 'Brushes & nibs', value: 'brushes' },
        { label: 'Kits', value: 'kits' },
        { label: 'Other', value: 'other' },
      ],
    },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    priceFields({ required: true }),
    { name: 'description', type: 'textarea', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'stock', type: 'number', min: 0, defaultValue: 0 },
        { name: 'shippingWeightGrams', type: 'number', min: 0 },
        { name: 'shipsInternationally', type: 'checkbox', defaultValue: true },
      ],
    },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Show on the website' } },
  ],
}

/** A class or workshop. Each run of it is a Batch. */
export const Courses: CollectionConfig = {
  slug: 'courses',
  labels: { singular: 'Class or workshop', plural: 'Classes & workshops' },
  admin: { useAsTitle: 'title', group: 'Academy', defaultColumns: ['title', 'artForm', 'kind', 'format', 'active'] },
  access: { read: publicIfActive(), create: isOwner, update: isStaff, delete: isOwner },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('title'),
    {
      type: 'row',
      fields: [
        { name: 'artForm', type: 'relationship', relationTo: 'art-forms', required: true },
        { name: 'master', type: 'relationship', relationTo: 'masters', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'kind', type: 'select', required: true, defaultValue: 'paid', options: [{ label: 'Paid class', value: 'paid' }, { label: 'Free workshop', value: 'free' }] },
        { name: 'format', type: 'select', required: true, defaultValue: 'online', options: [{ label: 'Live online (Google Meet)', value: 'online' }, { label: 'In studio', value: 'studio' }] },
        { name: 'level', type: 'select', defaultValue: 'beginner', options: [{ label: 'Beginner', value: 'beginner' }, { label: 'Intermediate', value: 'intermediate' }, { label: 'All levels', value: 'all' }] },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'sessions', type: 'number', min: 1, defaultValue: 1 },
        { name: 'minutesPerSession', type: 'number', min: 15, defaultValue: 120 },
      ],
    },
    priceFields(),
    { name: 'summary', type: 'textarea', localized: true, admin: { description: 'One or two lines for cards and Google' } },
    { name: 'description', type: 'richText', localized: true },
    { name: 'youWillNeed', type: 'textarea', localized: true, admin: { description: 'Materials list' } },
    { name: 'starterKit', type: 'relationship', relationTo: 'materials', admin: { description: 'Optional kit offered at enrolment' } },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    { name: 'certificate', label: 'Certificate on completion', type: 'checkbox', defaultValue: true },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Show on the website' } },
  ],
}

/** One scheduled run of a course: dates, seats, Meet links, recordings */
export const Batches: CollectionConfig = {
  slug: 'batches',
  admin: { useAsTitle: 'label', group: 'Academy', defaultColumns: ['label', 'course', 'startsAt', 'seats', 'status'] },
  access: {
    read: ({ req }) => (req.user ? true : { status: { not_equals: 'draft' } }),
    create: isStaff,
    update: isStaff,
    delete: isOwner,
  },
  fields: [
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true },
    { name: 'label', type: 'text', required: true, admin: { description: 'e.g. Saturdays from 05 Dec' } },
    {
      type: 'row',
      fields: [
        { name: 'startsAt', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Enter in India time (IST). Students see it in their own time zone.' } },
        { name: 'seats', type: 'number', min: 1, defaultValue: 12 },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'open',
      options: [
        { label: 'Draft (hidden)', value: 'draft' },
        { label: 'Open', value: 'open' },
        { label: 'Full (waiting list)', value: 'full' },
        { label: 'Running', value: 'running' },
        { label: 'Finished', value: 'finished' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'sessionsList',
      label: 'Sessions',
      type: 'array',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'startsAt', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
        // Private: staff only through the API; the student dashboard shows a student only their own batch's links and recordings, after checking enrolment and attendance
        { name: 'meetLink', type: 'text', access: { read: staffFieldOnly } },
        { name: 'recordingDriveFileId', label: 'Recording (Google Drive file ID)', type: 'text', access: { read: staffFieldOnly } },
        { name: 'attended', type: 'relationship', relationTo: 'users', hasMany: true, admin: { description: 'Teacher marks who attended. Only they get the recording.' }, access: { read: staffFieldOnly } },
      ],
    },
    { name: 'whatsappGroupLink', type: 'text', access: { read: staffFieldOnly }, admin: { description: 'Shown to students only after their enrolment is confirmed' } },
  ],
}
