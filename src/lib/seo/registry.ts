import { PROJECTS } from '../../data/projects';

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
