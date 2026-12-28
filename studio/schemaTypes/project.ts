import { defineArrayMember, defineField, defineType } from 'sanity';
import { seoFields } from './seoFields';

export const projectType = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'meta', title: 'Taxonomy & Publishing' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Short summary displayed on project cards and case study headers.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featuredImage',
      title: 'Featured Image',
      type: 'image',
      group: 'content',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          validation: (rule) => rule.required().warning('Add alt text for accessibility and SEO.'),
        }),
      ],
    }),
    defineField({
      name: 'projectChallenge',
      title: 'Project Challenge',
      type: 'text',
      rows: 4,
      group: 'content',
      description: 'Core challenge or problem solved in this project.',
    }),
    defineField({
      name: 'strategyAndImplementation',
      title: 'Strategy and Implementation',
      type: 'blockContent',
      group: 'content',
      description: 'Approach, workflow, and implementation details.',
    }),
    defineField({
      name: 'body',
      title: 'Case Study Content',
      type: 'blockContent',
      group: 'content',
    }),
    defineField({
      name: 'resultsAndOutcomes',
      title: 'Results and Outcomes',
      type: 'text',
      rows: 4,
      group: 'content',
      description: 'Measured outcomes, impact, or key takeaways.',
    }),
    defineField({
      name: 'featured',
      title: 'Featured Project',
      type: 'boolean',
      group: 'meta',
      initialValue: false,
      description: 'Highlight this project near the top of the Projects list.',
    }),
    defineField({
      name: 'clientName',
      title: 'Client / Brand Name',
      type: 'string',
      group: 'meta',
    }),
    defineField({
      name: 'industry',
      title: 'Industry',
      type: 'string',
      group: 'meta',
    }),
    defineField({
      name: 'projectType',
      title: 'Project Type',
      type: 'string',
      group: 'meta',
      description: 'e.g. Local SEO, Technical SEO, Automation, Case Study',
    }),
    defineField({
      name: 'websiteUrl',
      title: 'Website URL',
      type: 'url',
      group: 'meta',
      validation: (rule) =>
        rule.uri({
          scheme: ['http', 'https'],
        }),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publication Date',
      type: 'datetime',
      group: 'meta',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }] })],
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'tag' }] })],
    }),
    defineField({
      name: 'toolsUsed',
      title: 'Tools Used',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
    }),
    ...seoFields,
  ],
  orderings: [
    {
      title: 'Featured & Newest',
      name: 'featuredAndNewest',
      by: [
        { field: 'featured', direction: 'desc' },
        { field: 'publishedAt', direction: 'desc' },
      ],
    },
    {
      title: 'Publication Date, Newest',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      media: 'featuredImage',
      publishedAt: 'publishedAt',
      clientName: 'clientName',
      featured: 'featured',
    },
    prepare({ title, media, publishedAt, clientName, featured }) {
      const dateStr = publishedAt
        ? new Date(publishedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
        : 'Draft';
      const parts = [featured ? '★ Featured' : null, clientName, dateStr].filter(Boolean);
      return {
        title,
        subtitle: parts.join(' · '),
        media,
      };
    },
  },
});
