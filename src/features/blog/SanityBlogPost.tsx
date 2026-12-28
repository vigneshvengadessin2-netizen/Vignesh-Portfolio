import React, { useEffect, useMemo, useState } from 'react';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import { X } from 'lucide-react';
import { buildSanityImageUrl } from '../../lib/sanity/client';
import type { SanityPost } from '../../lib/sanity/posts';
import {
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  LINKEDIN_URL,
  handleEmailClick,
} from '../../utils/contactLinks';

interface SanityBlogPostProps {
  post: SanityPost;
  prefersReducedMotion?: boolean;
  onBack: () => void;
  nextPost?: { slug: string; title: string } | null;
  onNavigatePost?: (slug: string) => void;
}

function formatPublishedDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function estimateReadMinutes(post: SanityPost): number {
  const parts: string[] = [post.title, post.description];

  if (Array.isArray(post.body)) {
    for (const b of post.body) {
      if (
        b &&
        typeof b === 'object' &&
        'children' in b &&
        Array.isArray((b as { children: unknown[] }).children)
      ) {
        for (const child of (b as { children: Array<{ text?: string }> }).children) {
          if (child?.text) parts.push(child.text);
        }
      }
    }
  }

  const words = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export const SanityBlogPost: React.FC<SanityBlogPostProps> = ({
  post,
  prefersReducedMotion = false,
  onBack,
  nextPost = null,
  onNavigatePost,
}) => {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  const readMinutes = useMemo(() => estimateReadMinutes(post), [post]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [post.slug]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const portableComponents: PortableTextComponents = useMemo(
    () => ({
      block: {
        h2: ({ children }) => (
          <h2 className="mt-10 mb-4 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="mt-7 mb-3 font-display text-xl font-bold tracking-[-0.015em] text-[var(--text-primary)]">
            {children}
          </h3>
        ),
        h4: ({ children }) => (
          <h4 className="mt-6 mb-2 font-display text-lg font-semibold text-[var(--text-primary)]">
            {children}
          </h4>
        ),
        normal: ({ children }) => <p className="mb-4">{children}</p>,
        blockquote: ({ children }) => (
          <blockquote className="my-6 border-l-2 border-[#7167C9] pl-4 italic text-[var(--text-secondary)]">
            {children}
          </blockquote>
        ),
      },
      list: {
        bullet: ({ children }) => (
          <ul className="mb-5 list-disc space-y-2 pl-6">{children}</ul>
        ),
        number: ({ children }) => (
          <ol className="mb-5 list-decimal space-y-2 pl-6">{children}</ol>
        ),
      },
      listItem: {
        bullet: ({ children }) => <li className="leading-[1.7]">{children}</li>,
        number: ({ children }) => <li className="leading-[1.7]">{children}</li>,
      },
      marks: {
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        em: ({ children }) => <em>{children}</em>,
        code: ({ children }) => (
          <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/10">
            {children}
          </code>
        ),
        link: ({ children, value }) => {
          const href = value?.href as string | undefined;
          if (!href) return <>{children}</>;
          const isExternal = /^https?:\/\//i.test(href);
          return (
            <a
              href={href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className="text-[#7167C9] underline underline-offset-4 hover:text-[#6258B5]"
            >
              {children}
            </a>
          );
        },
      },
      types: {
        image: ({ value }) => {
          const imgUrl =
            value?.asset?.url ||
            buildSanityImageUrl(value?.asset?._ref, { width: 1200, quality: 85 });
          if (!imgUrl) return null;
          const alt = (value?.alt as string) || post.title;
          const caption = value?.caption as string | undefined;
          return (
            <figure className="my-8">
              <button
                type="button"
                onClick={() => setLightbox({ src: imgUrl, alt })}
                className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
                aria-label={`View larger image: ${alt}`}
              >
                <img
                  src={imgUrl}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  className="block w-full rounded-[6px] object-cover"
                />
              </button>
              {caption && (
                <figcaption className="mt-2.5 text-sm text-[var(--text-secondary)]">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        },
      },
    }),
    [post.title]
  );

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/blog/${encodeURIComponent(post.slug)}`
      : `https://www.vigneshvengadessin.com/blog/${encodeURIComponent(post.slug)}`;

  const copyShareLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
      });
    }
  };

  const dateLabel = formatPublishedDate(post.publishedAt);
  const bylineParts = [dateLabel, `${readMinutes} min read`, ...post.categories].filter(Boolean);

  return (
    <div className="hero-bg min-h-screen w-full overflow-x-hidden pb-24 pt-[calc(var(--nav-h)+28px)] text-[var(--text-primary)]">
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="fixed left-0 top-[var(--nav-h)] z-[900] h-[2px] bg-[#A99BE0]"
          style={{ width: `${readProgress}%` }}
        />
      )}

      <article className="mx-auto w-full max-w-[740px] px-5 sm:px-6">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-5">
          <nav aria-label="Breadcrumb" className="text-sm text-[var(--text-secondary)]">
            <a
              href="/#blog"
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
            >
              Blog
            </a>
            <span aria-hidden="true" className="mx-2 opacity-50">
              /
            </span>
            <span className="text-[var(--text-primary)]">{post.title}</span>
          </nav>

          <div className="flex items-center gap-3 text-[var(--text-secondary)]">
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              className="inline-flex h-8 w-8 items-center justify-center rounded transition-colors hover:text-[#A99BE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
            <button
              type="button"
              onClick={copyShareLink}
              aria-label={linkCopied ? 'Link copied' : 'Copy article link'}
              className="inline-flex h-8 w-8 items-center justify-center rounded transition-colors hover:text-[#A99BE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
            >
              {linkCopied ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <header className="mb-10">
          {bylineParts.length > 0 && (
            <p className="mb-4 text-sm text-[var(--text-secondary)]">
              {bylineParts.join(' · ')}
            </p>
          )}
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.15rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)] [text-wrap:balance]">
            {post.title}
          </h1>
          {post.description && (
            <p className="mt-5 text-[18px] leading-[1.65] text-[var(--text-secondary)] sm:text-[19px]">
              {post.description}
            </p>
          )}
        </header>

        {post.featuredImageUrl && (
          <figure className="mb-12">
            <button
              type="button"
              onClick={() =>
                setLightbox({ src: post.featuredImageUrl, alt: post.featuredImageAlt })
              }
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
              aria-label={`View larger image: ${post.featuredImageAlt}`}
            >
              <img
                src={post.featuredImageUrl}
                alt={post.featuredImageAlt}
                className="block aspect-[16/10] w-full rounded-[6px] object-cover object-center"
              />
            </button>
          </figure>
        )}

        {post.body && post.body.length > 0 ? (
          <div className="max-w-[66ch] text-[18px] leading-[1.7] text-[var(--text-primary)]">
            <PortableText value={post.body} components={portableComponents} />
          </div>
        ) : (
          <p className="text-[17px] leading-[1.7] text-[var(--text-secondary)]">
            Full article content will be available shortly.
          </p>
        )}

        {post.tags.length > 0 && (
          <div className="mt-10 border-t border-[var(--hairline)] pt-6 text-sm text-[var(--text-secondary)]">
            Topics: {post.tags.join(' · ')}
          </div>
        )}

        <footer className="mt-14 border-t border-[var(--hairline)] pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--text-secondary)]">
            <span>Written by Vignesh Vengadessin · SEO Executive</span>
            <div className="flex items-center gap-5">
              <a
                href={EMAIL_MAILTO}
                onClick={handleEmailClick}
                className="underline decoration-transparent underline-offset-4 hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                {EMAIL_ADDRESS}
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-transparent underline-offset-4 hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                LinkedIn
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <a
              href="/#blog"
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="text-base font-medium text-[var(--text-primary)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
            >
              ← All articles
            </a>

            {nextPost && onNavigatePost && (
              <a
                href={`/blog/${encodeURIComponent(nextPost.slug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePost(nextPost.slug);
                }}
                className="text-base font-medium text-[var(--text-primary)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                Next article: {nextPost.title} →
              </a>
            )}
          </div>
        </footer>
      </article>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close image preview"
            className="fixed right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-[6px] object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default SanityBlogPost;
