import { PROJECTS } from '../../data/projects';
import type { SanityPost } from '../sanity/posts';
import type { SanityProject } from '../sanity/projects';

/** Single source of truth for all absolute URLs (01-SEO-TECHNICAL.md §1, §3). */
export const SITE_ORIGIN = 'https://www.vigneshvengadessin.com';
export const SITE_NAME = 'Vignesh Vengadessin';

export type SitemapGroup = 'pages' | 'projects';

export interface PageEntry {
  path: string;
  group: SitemapGroup;
  title: string;
  description: string;
  indexable: boolean;
  canonicalPath?: string;
  lastModified?: string;
  ogImage?: string;
}

export const HOME_PAGE: PageEntry = {
  path: '/',
  group: 'pages',
  title: 'Vignesh Vengadessin | SEO Executive',
  description:
    "I'm Vignesh, an SEO Executive with 8 months of experience, learning AEO and GEO and exploring automation and AI-assisted development.",
  indexable: true,
  ogImage: '/avatar.png',
};

export const PROJECT_PAGES: PageEntry[] = PROJECTS.map((project) => ({
  path: `/projects/${project.slug}`,
  group: 'projects',
  title: `${project.title} | ${SITE_NAME}`,
  description: project.shortDescription,
  indexable: true,
  lastModified: project.publishedAt,
  ogImage: project.coverImage,
}));

export const PAGE_REGISTRY: PageEntry[] = [HOME_PAGE, ...PROJECT_PAGES];

export function getCanonicalUrl(entry: PageEntry): string {
  return `${SITE_ORIGIN}${entry.canonicalPath ?? entry.path}`;
}

export function isSitemapEligible(entry: PageEntry): boolean {
  return entry.indexable && (!entry.canonicalPath || entry.canonicalPath === entry.path);
}

export function getPageEntryBySlug(slug: string | null): PageEntry {
  if (!slug) return HOME_PAGE;
  return PROJECT_PAGES.find((p) => p.path === `/projects/${slug}`) ?? HOME_PAGE;
}

/** Keeps <title>, description, canonical, and Open Graph tags in sync for SPA navigation. */
export function applyPageMetadata(entry: PageEntry): void {
  if (typeof document === 'undefined') return;

  const canonicalUrl = getCanonicalUrl(entry);
  const ogImageUrl = `${SITE_ORIGIN}${entry.ogImage ?? '/avatar.png'}`;

  document.title = entry.title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', entry.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', entry.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', entry.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
}

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: SITE_NAME,
    },
    {
      '@type': 'Person',
      '@id': `${SITE_ORIGIN}/#person`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      jobTitle: 'SEO Executive',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Chennai',
        addressCountry: 'IN',
      },
      email: 'mailto:vigneche@gmail.com',
      sameAs: ['https://www.linkedin.com/in/vignesh-vengadessin-b94486359/'],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'professional inquiries',
        email: 'vigneche@gmail.com',
      },
    },
  ],
};

function updateJsonLd(data: unknown): void {
  if (typeof document === 'undefined') return;
  let script = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
}

export function restoreHomeMetadata(): void {
  applyPageMetadata(HOME_PAGE);
  updateJsonLd(HOME_JSON_LD);
}

export function applySanityProjectMetadata(project: SanityProject): void {
  const title = project.seoTitle || `${project.title} | ${SITE_NAME}`;
  const description = project.metaDescription || project.description;
  const canonicalUrl = `${SITE_ORIGIN}/projects/${encodeURIComponent(project.slug)}`;
  const ogImageUrl =
    project.ogImageUrl || project.featuredImageUrl || `${SITE_ORIGIN}/avatar.png`;

  if (typeof document === 'undefined') return;

  document.title = title;
  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  updateJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${canonicalUrl}#article`,
        headline: project.title,
        description,
        url: canonicalUrl,
        ...(project.publishedAt ? { datePublished: project.publishedAt } : {}),
        ...(ogImageUrl ? { image: ogImageUrl } : {}),
        author: { '@id': `${SITE_ORIGIN}/#person` },
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_ORIGIN}/#projects` },
          { '@type': 'ListItem', position: 3, name: project.title, item: canonicalUrl },
        ],
      },
    ],
  });
}

export function applySanityPostMetadata(post: SanityPost): void {
  const title = post.seoTitle || `${post.title} | ${SITE_NAME}`;
  const description = post.metaDescription || post.description;
  const canonicalUrl = `${SITE_ORIGIN}/blog/${encodeURIComponent(post.slug)}`;
  const ogImageUrl =
    post.ogImageUrl || post.featuredImageUrl || `${SITE_ORIGIN}/avatar.png`;

  if (typeof document === 'undefined') return;

  document.title = title;
  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:type"]', 'property', 'og:type', 'article');
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  updateJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${canonicalUrl}#article`,
        headline: post.title,
        description,
        url: canonicalUrl,
        ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
        ...(ogImageUrl ? { image: ogImageUrl } : {}),
        author: { '@id': `${SITE_ORIGIN}/#person` },
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_ORIGIN}/#blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
        ],
      },
    ],
  });
}
