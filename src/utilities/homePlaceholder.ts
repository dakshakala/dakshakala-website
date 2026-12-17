import type { RequiredDataFromCollectionSlug } from 'payload'

/**
 * Shown at / until the real Dakshakala home page is built (Phase 2).
 */
export const homePlaceholder: RequiredDataFromCollectionSlug<'pages'> = {
  slug: 'home',
  _status: 'published',
  title: 'Dakshakala Art Studio',
  hero: {
    type: 'lowImpact',
    richText: {
      root: {
        type: 'root',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'heading',
            tag: 'h1',
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
            children: [{ type: 'text', text: 'Dakshakala Art Studio', detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
          },
          {
            type: 'paragraph',
            direction: 'ltr',
            format: '',
            indent: 0,
            textFormat: 0,
            version: 1,
            children: [{ type: 'text', text: 'Our new website is being built. Learn the old ways. Make them yours.', detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
          },
        ],
      },
    },
  },
  layout: [],
}
