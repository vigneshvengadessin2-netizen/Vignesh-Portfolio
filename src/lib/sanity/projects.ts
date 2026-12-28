import type { PortableTextBlock } from '@portabletext/react';
import { buildSanityImageUrl, sanityClient } from './client';

export interface SanityProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  featured: boolean;
  clientName?: string;
  industry?: string;
  projectType?: string;
  websiteUrl?: string;
  featuredImageUrl: string;
  thumbnailUrl: string;
  featuredImageAlt: string;
  categories: string[];
  tags: string[];
  toolsUsed: string[];
  projectChallenge?: string;
  strategyAndImplementation?: PortableTextBlock[];
  body?: PortableTextBlock[];
  resultsAndOutcomes?: string;
  seoTitle?: string;
  metaDescription?: string;
  ogImageUrl?: string;
}

interface RawSanityProject {
  _id: string;
  title?: string;
  slug?: string;
  description?: string;
  publishedAt?: string;
  featured?: boolean;
  clientName?: string;
  industry?: string;
  projectType?: string;
  websiteUrl?: string;
  featuredImage?: {
    alt?: string;
    asset?: { _id?: string; _ref?: string; url?: string };
  };
  categories?: Array<{ title?: string } | null>;
  tags?: Array<{ title?: string } | null>;
  toolsUsed?: string[];
  projectChallenge?: string;
  strategyAndImplementation?: PortableTextBlock[];
  body?: PortableTextBlock[];
  resultsAndOutcomes?: string;
  seoTitle?: string;
  metaDescription?: string;
  ogImage?: {
    asset?: { _ref?: string; url?: string };
  };
}

const PROJECT_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  description,
  publishedAt,
  featured,
  clientName,
  industry,
  projectType,
  websiteUrl,
  featuredImage {
    alt,
    asset->{ _id, url }
  },
  "categories": categories[]->{ title },
  "tags": tags[]->{ title },
  toolsUsed,
  projectChallenge,
  strategyAndImplementation,
  body,
  resultsAndOutcomes,
  seoTitle,
  metaDescription,
  ogImage {
    asset->{ _id, url }
  }
}`;

function mapRawProject(raw: RawSanityProject): SanityProject | null {
  if (!raw.slug || !raw.title) return null;
  const imageSource =
    raw.featuredImage?.asset?._id ||
    raw.featuredImage?.asset?._ref ||
    raw.featuredImage?.asset?.url;
  const featuredImageUrl = buildSanityImageUrl(imageSource, {
    width: 1280,
    quality: 82,
  });
  const thumbnailUrl = buildSanityImageUrl(imageSource, {
    width: 960,
    height: 540,
    fit: 'crop',
    quality: 82,
  });
  const ogSource = raw.ogImage?.asset?._ref || raw.ogImage?.asset?.url;
  const ogImageUrl =
    buildSanityImageUrl(ogSource, { width: 1200, quality: 82 }) ||
    featuredImageUrl;

  return {
    id: raw._id,
    slug: raw.slug,
    title: raw.title,
    description: raw.description || '',
    publishedAt: raw.publishedAt || '',
    featured: Boolean(raw.featured),
    clientName: raw.clientName,
    industry: raw.industry,
    projectType: raw.projectType,
    websiteUrl: raw.websiteUrl,
    featuredImageUrl,
    thumbnailUrl,
    featuredImageAlt: raw.featuredImage?.alt || raw.title,
    categories: (raw.categories || [])
      .map((c) => c?.title)
      .filter((t): t is string => Boolean(t)),
    tags: (raw.tags || []).map((t) => t?.title).filter((t): t is string => Boolean(t)),
    toolsUsed: (raw.toolsUsed || []).filter(Boolean),
    projectChallenge: raw.projectChallenge,
    strategyAndImplementation: raw.strategyAndImplementation,
    body: raw.body,
    resultsAndOutcomes: raw.resultsAndOutcomes,
    seoTitle: raw.seoTitle,
    metaDescription: raw.metaDescription,
    ogImageUrl,
  };
}

export async function fetchPublishedProjects(): Promise<SanityProject[]> {
  const query = `*[_type == "project" && defined(slug.current) && !(_id in path("drafts.**"))] | order(coalesce(featured, false) desc, publishedAt desc, _createdAt desc) ${PROJECT_PROJECTION}`;
  const raw = await sanityClient.fetch<RawSanityProject[]>(query);
  return (raw || []).map(mapRawProject).filter((p): p is SanityProject => Boolean(p));
}

export async function fetchPublishedProjectBySlug(slug: string): Promise<SanityProject | null> {
  const query = `*[_type == "project" && slug.current == $slug && !(_id in path("drafts.**"))][0] ${PROJECT_PROJECTION}`;
  const raw = await sanityClient.fetch<RawSanityProject | null>(query, { slug });
  return raw ? mapRawProject(raw) : null;
}
