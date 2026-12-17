import type { Field } from 'payload'

/**
 * Two price lists on everything sold:
 * India (₹, incl. GST) for visitors and buyers in India, and US$ for everyone else.
 * The site picks one from the visitor's country; checkout confirms it from the billing/shipping country.
 */
export const priceFields = (opts: { required?: boolean } = {}): Field => ({
  type: 'row',
  fields: [
    {
      name: 'priceINR',
      label: 'India price (₹, incl. GST)',
      type: 'number',
      min: 0,
      required: opts.required,
      admin: { width: '50%' },
    },
    {
      name: 'priceUSD',
      label: 'Outside India price (US$)',
      type: 'number',
      min: 0,
      required: opts.required,
      admin: { width: '50%' },
    },
  ],
})

export const slugField = (from = 'name'): Field => ({
  name: 'slug',
  type: 'text',
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: `Web address. Filled from the ${from} if left empty.` },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (value) return value
        const src = data?.[from]
        return typeof src === 'string'
          ? src.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-')
          : value
      },
    ],
  },
})
