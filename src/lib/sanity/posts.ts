import type { PortableTextBlock } from '@portabletext/react';
import { buildSanityImageUrl, sanityClient } from './client';

export interface SanityPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  featuredImageUrl: string;
  featuredImageAlt: string;
  categories: string[];
  tags: string[];
  body?: PortableTextBlock[];
  seoTitle?: string;
  metaDescription?: string;
  ogImageUrl?: string;
}

interface RawSanityPost {
  _id: string;
  title?: string;
  slug?: string;
  description?: string;
  publishedAt?: string;
  featuredImage?: {
    alt?: string;
    asset?: { _ref?: string; url?: string };
  };
  categories?: Array<{ title?: string } | null>;
  tags?: Array<{ title?: string } | null>;
  body?: PortableTextBlock[];
  seoTitle?: string;
  metaDescription?: string;
  ogImage?: {
    asset?: { _ref?: string; url?: string };
  };
}

const POST_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  description,
  publishedAt,
  featuredImage {
    alt,
    asset->{ _id, url }
  },
  "categories": categories[]->{ title },
  "tags": tags[]->{ title },
  body,
  seoTitle,
  metaDescription,
  ogImage {
    asset->{ _id, url }
  }
}`;

function mapRawPost(raw: RawSanityPost): SanityPost | null {
  if (!raw.slug || !raw.title) return null;

  const featuredImageUrl =
    raw.featuredImage?.asset?.url ||
    buildSanityImageUrl(raw.featuredImage?.asset?._ref, { width: 1280, quality: 82 });
  const ogImageUrl =
    raw.ogImage?.asset?.url ||
    buildSanityImageUrl(raw.ogImage?.asset?._ref, { width: 1200, quality: 82 }) ||
    featuredImageUrl;

  return {
    id: raw._id,
    slug: raw.slug,
    title: raw.title,
    description: raw.description || '',
    publishedAt: raw.publishedAt || '',
    featuredImageUrl,
    featuredImageAlt: raw.featuredImage?.alt || raw.title,
    categories: (raw.categories || [])
      .map((c) => c?.title)
      .filter((t): t is string => Boolean(t)),
    tags: (raw.tags || []).map((t) => t?.title).filter((t): t is string => Boolean(t)),
    body: raw.body,
    seoTitle: raw.seoTitle,
    metaDescription: raw.metaDescription,
    ogImageUrl,
  };
}

export async function fetchPublishedPosts(): Promise<SanityPost[]> {
  const query = `*[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))] | order(publishedAt desc, _createdAt desc) ${POST_PROJECTION}`;
  const raw = await sanityClient.fetch<RawSanityPost[]>(query);
  return (raw || []).map(mapRawPost).filter((p): p is SanityPost => Boolean(p));
}

export async function fetchPublishedPostBySlug(slug: string): Promise<SanityPost | null> {
  const query = `*[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))][0] ${POST_PROJECTION}`;
  const raw = await sanityClient.fetch<RawSanityPost | null>(query, { slug });
  return raw ? mapRawPost(raw) : null;
}
