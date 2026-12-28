import { defineField, defineType } from 'sanity';

export const seoSettingsType = defineType({
  name: 'seoSettings',
  title: 'SEO Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'siteTitle',
      title: 'Default Site Title',
      type: 'string',
      initialValue: 'Vignesh Vengadessin | SEO Executive',
      validation: (rule) => rule.required().max(60).warning('Keep titles under 60 characters.'),
    }),
    defineField({
      name: 'titleTemplate',
      title: 'Title Template',
      type: 'string',
      description: 'Use %s for the page title, e.g. "%s | Vignesh Vengadessin"',
      initialValue: '%s | Vignesh Vengadessin',
    }),
    defineField({
      name: 'defaultDescription',
      title: 'Default Meta Description',
      type: 'text',
      rows: 3,
      initialValue:
        "I'm Vignesh, an SEO Executive with 8 months of experience, learning AEO and GEO and exploring automation and AI-assisted development.",
      validation: (rule) =>
        rule.required().max(160).warning('Keep meta descriptions under 160 characters.'),
    }),
    defineField({
      name: 'canonicalBaseUrl',
      title: 'Canonical Base URL',
      type: 'url',
      initialValue: 'https://www.vigneshvengadessin.com',
      validation: (rule) => rule.required().uri({ scheme: ['https'] }),
    }),
    defineField({
      name: 'defaultOgImage',
      title: 'Default Social Sharing Image (OG)',
      type: 'image',
      description: 'Recommended 1200×630 px image used when a page does not specify its own.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'LinkedIn Profile URL',
      type: 'url',
      initialValue: 'https://www.linkedin.com/in/vignesh-vengadessin-b94486359/',
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Global SEO Settings',
        subtitle: 'https://www.vigneshvengadessin.com',
      };
    },
  },
});
