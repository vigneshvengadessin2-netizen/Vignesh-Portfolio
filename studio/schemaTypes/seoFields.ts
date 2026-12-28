import { defineField } from 'sanity';

export const seoFields = [
  defineField({
    name: 'seoTitle',
    title: 'SEO Title',
    type: 'string',
    group: 'seo',
    description: 'Recommended max ~60 characters. Falls back to document title if left empty.',
    validation: (rule) => rule.max(60).warning('Keep SEO titles under 60 characters to avoid truncation.'),
  }),
  defineField({
    name: 'metaDescription',
    title: 'Meta Description',
    type: 'text',
    rows: 3,
    group: 'seo',
    description: 'Recommended 120–160 characters for search snippets.',
    validation: (rule) =>
      rule.max(160).warning('Keep meta descriptions under 160 characters.'),
  }),
  defineField({
    name: 'ogImage',
    title: 'Social Sharing Image (OG)',
    type: 'image',
    group: 'seo',
    description: 'Recommended 1200×630 px image for Open Graph and Twitter/X previews.',
    options: {
      hotspot: true,
    },
    fields: [
      defineField({
        name: 'alt',
        title: 'Alt Text',
        type: 'string',
        description: 'Brief description of the social sharing image.',
      }),
    ],
  }),
];
