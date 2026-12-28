import { createClient } from '@sanity/client';

export const SANITY_PROJECT_ID = 'g7xkibse';
export const SANITY_DATASET = 'production';
export const SANITY_API_VERSION = '2025-01-01';

/**
 * Read-only public client (no tokens/secrets).
 * useCdn: false + perspective: 'published' ensures drafts never appear publicly
 * and newly published, unpublished, or deleted projects reflect immediately.
 */
export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: SANITY_API_VERSION,
  useCdn: false,
  perspective: 'published',
});

export function buildSanityImageUrl(
  assetRefOrUrl?: string | null,
  options?: { width?: number; height?: number; fit?: 'crop' | 'clip' | 'max'; quality?: number }
): string {
  if (!assetRefOrUrl) return '';

  const params = new URLSearchParams({ auto: 'format' });
  if (options?.width) params.set('w', String(options.width));
  if (options?.height) params.set('h', String(options.height));
  if (options?.fit) params.set('fit', options.fit);
  if (options?.quality) params.set('q', String(options.quality));

  if (/^https?:\/\//i.test(assetRefOrUrl)) {
    if (!assetRefOrUrl.includes('cdn.sanity.io/')) return assetRefOrUrl;
    const sep = assetRefOrUrl.includes('?') ? '&' : '?';
    return `${assetRefOrUrl}${sep}${params.toString()}`;
  }

  if (assetRefOrUrl.startsWith('/')) {
    return assetRefOrUrl;
  }

  // Format: image-<id>-<width>x<height>-<ext>
  const match = assetRefOrUrl.match(/^image-([^-]+)-(\d+x\d+)-([a-z0-9]+)$/i);
  if (!match) return '';
  const [, id, dims, ext] = match;
  return `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${id}-${dims}.${ext}?${params.toString()}`;
}
