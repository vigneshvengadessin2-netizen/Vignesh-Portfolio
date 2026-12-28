import React, { useEffect, useMemo, useState } from 'react';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import { X } from 'lucide-react';
import { buildSanityImageUrl } from '../../lib/sanity/client';
import type { SanityProject } from '../../lib/sanity/projects';
import {
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  LINKEDIN_URL,
  handleEmailClick,
} from '../../utils/contactLinks';

interface SanityProjectCaseStudyProps {
  project: SanityProject;
  prefersReducedMotion?: boolean;
  onBack: () => void;
  nextProject?: { slug: string; title: string } | null;
  onNavigateProject?: (slug: string) => void;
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

function estimateReadMinutes(project: SanityProject): number {
  const parts: string[] = [
    project.title,
    project.description,
    project.projectChallenge || '',
    project.resultsAndOutcomes || '',
  ];

  const extractBlocks = (blocks?: unknown[]) => {
    if (!Array.isArray(blocks)) return;
    for (const b of blocks) {
      if (b && typeof b === 'object' && 'children' in b && Array.isArray((b as { children: unknown[] }).children)) {
        for (const child of (b as { children: Array<{ text?: string }> }).children) {
          if (child?.text) parts.push(child.text);
        }
      }
    }
  };
  extractBlocks(project.strategyAndImplementation);
  extractBlocks(project.body);

  const words = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export const SanityProjectCaseStudy: React.FC<SanityProjectCaseStudyProps> = ({
  project,
  prefersReducedMotion = false,
  onBack,
  nextProject = null,
  onNavigateProject,
}) => {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  const readMinutes = useMemo(() => estimateReadMinutes(project), [project]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [project.slug]);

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
        bullet: ({ children }) => <ul className="mb-5 list-disc space-y-2 pl-5">{children}</ul>,
        number: ({ children }) => <ol className="mb-5 list-decimal space-y-2 pl-5">{children}</ol>,
      },
      marks: {
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        code: ({ children }) => (
          <code className="rounded bg-[var(--tint)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--text-primary)]">
            {children}
          </code>
        ),
        link: ({ value, children }) => {
          const href = value?.href || '#';
          const blank = Boolean(value?.blank);
          return (
            <a
              href={href}
              target={blank ? '_blank' : undefined}
              rel={blank ? 'noopener noreferrer' : undefined}
              className="underline decoration-[#A99BE0] underline-offset-4 transition-colors hover:text-[#7167C9]"
            >
              {children}
            </a>
          );
        },
      },
      types: {
        image: ({ value }) => {
          const ref = value?.asset?._ref || value?.asset?._id;
          const src = value?.asset?.url || buildSanityImageUrl(ref, { width: 1200, quality: 82 });
          if (!src) return null;
          const alt = value?.alt || project.title;
          return (
            <figure className="my-8 w-full">
              <button
                type="button"
                onClick={() => setLightbox({ src, alt })}
                aria-label={`Zoom image: ${alt}`}
                className="block w-full cursor-zoom-in overflow-hidden rounded-[6px] border border-[var(--hairline)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
              >
                <img
                  src={src}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full rounded-[6px] object-contain"
                />
              </button>
              {value?.caption && (
                <figcaption className="mt-2.5 text-sm leading-[1.6] text-[var(--text-secondary)]">
                  {value.caption}
                </figcaption>
              )}
            </figure>
          );
        },
      },
    }),
    [project.title]
  );

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(project.title);
  const primaryCategory = project.projectType || project.categories[0] || 'Case Study';
  const dateLabel = formatPublishedDate(project.publishedAt);
  const toolsList = project.toolsUsed.length > 0 ? project.toolsUsed : project.tags;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="hero-bg min-h-screen w-full pb-20 pt-[calc(var(--nav-h)+24px)] text-[var(--text-primary)] sm:pb-24 sm:pt-[calc(var(--nav-h)+32px)]">
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="fixed left-0 top-0 z-[1010] h-[2px] bg-[#A99BE0]"
          style={{ width: `${readProgress}%` }}
        />
      )}

      <article className="mx-auto box-border block w-full max-w-[740px] px-[20px]">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex w-full items-center gap-2 text-left text-xs text-[var(--text-secondary)]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="shrink-0 underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
          >
            Home
          </a>
          <span aria-hidden="true">›</span>
          <a
            href="/#projects"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="shrink-0 underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
          >
            Projects
          </a>
          <span aria-hidden="true">›</span>
          <span className="truncate text-[var(--text-primary)]">{project.title}</span>
        </nav>

        {/* Meta line */}
        <p className="w-full text-center text-xs font-medium text-[var(--text-secondary)]">
          {primaryCategory} · {readMinutes} min read
        </p>

        {/* Title */}
        <h1
          className="mt-4 w-full text-center font-display font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)] [text-wrap:balance]"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
        >
          {project.title}
        </h1>

        {/* Byline */}
        <p className="mt-4 w-full text-center text-sm text-[var(--text-secondary)]">
          By Vignesh Vengadessin{dateLabel ? ` · ${dateLabel}` : ''}
        </p>

        {/* Share icons */}
        <div className="mt-5 flex w-full items-center justify-center gap-1">
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on LinkedIn"
            className="inline-flex h-9 w-9 items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on X"
            className="inline-flex h-9 w-9 items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          <a
            href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
            aria-label="Share via Email"
            className="inline-flex h-9 w-9 items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copy article link"
            className="inline-flex h-9 w-9 items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </button>
          {linkCopied && <span className="ml-2 text-xs text-[#A99BE0]">Link copied</span>}
        </div>

        {/* Featured Image */}
        {project.featuredImageUrl && (
          <div className="mt-10 w-full">
            <button
              type="button"
              onClick={() =>
                setLightbox({ src: project.featuredImageUrl, alt: project.featuredImageAlt })
              }
              aria-label={`Zoom image: ${project.featuredImageAlt}`}
              className="block w-full cursor-zoom-in overflow-hidden rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
            >
              <img
                src={project.featuredImageUrl}
                alt={project.featuredImageAlt}
                className="block aspect-[16/10] h-auto w-full rounded-[6px] object-cover object-center"
              />
            </button>
          </div>
        )}

        {/* Facts row (plain text, hairline above) */}
        {(project.clientName || project.industry || toolsList.length > 0 || project.websiteUrl) && (
          <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-[var(--hairline)] pt-6 text-sm sm:grid-cols-3">
            {project.clientName && (
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Client</dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">{project.clientName}</dd>
              </div>
            )}
            {project.industry && (
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Industry</dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">{project.industry}</dd>
              </div>
            )}
            {toolsList.length > 0 && (
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Tools used</dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">
                  {toolsList.join(', ')}
                </dd>
              </div>
            )}
            {project.websiteUrl && (
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Website</dt>
                <dd className="mt-1 font-medium">
                  <a
                    href={project.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[var(--hairline)] underline-offset-4 transition-colors hover:text-[#7167C9] hover:decoration-[#7167C9]"
                  >
                    Visit project ↗
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}

        {/* Body sections */}
        <div className="mt-12 w-full space-y-12 text-left text-[17px] leading-[1.7] text-[var(--text-primary)] sm:text-[18px]">
          {project.description && (
            <p className="text-[19px] leading-[1.6] text-[var(--text-secondary)]">
              {project.description}
            </p>
          )}

          {project.projectChallenge && (
            <section aria-labelledby="cs-challenge-h" className="scroll-mt-24">
              <h2
                id="cs-challenge-h"
                className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
              >
                Project challenge
              </h2>
              <p className="whitespace-pre-line">{project.projectChallenge}</p>
            </section>
          )}

          {project.strategyAndImplementation && project.strategyAndImplementation.length > 0 && (
            <section aria-labelledby="cs-strategy-h" className="scroll-mt-24">
              <h2
                id="cs-strategy-h"
                className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
              >
                Strategy and implementation
              </h2>
              <PortableText
                value={project.strategyAndImplementation}
                components={portableComponents}
              />
            </section>
          )}

          {project.body && project.body.length > 0 && (
            <section aria-label="Case study details">
              <PortableText value={project.body} components={portableComponents} />
            </section>
          )}

          {project.resultsAndOutcomes && (
            <section
              aria-labelledby="cs-results-h"
              className="scroll-mt-24 border-t border-[var(--hairline)] pt-8"
            >
              <h2
                id="cs-results-h"
                className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
              >
                Results and outcomes
              </h2>
              <p className="whitespace-pre-line">{project.resultsAndOutcomes}</p>
            </section>
          )}

          {/* Author contact note */}
          <section
            aria-labelledby="cs-contact-h"
            className="scroll-mt-24 border-t border-[var(--hairline)] pt-8"
          >
            <h2
              id="cs-contact-h"
              className="mb-3 font-display text-xl font-bold tracking-[-0.02em]"
            >
              Get in touch
            </h2>
            <div className="flex flex-wrap gap-6 text-base font-medium">
              <a
                href={EMAIL_MAILTO}
                onClick={handleEmailClick}
                className="underline decoration-[var(--hairline)] underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                {EMAIL_ADDRESS}
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--hairline)] underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                LinkedIn
              </a>
            </div>
          </section>

          {/* Back / Next project navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-8 text-sm">
            <a
              href="/#projects"
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="text-[var(--text-secondary)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
            >
              ← Projects
            </a>

            {nextProject && onNavigateProject ? (
              <a
                href={`/projects/${encodeURIComponent(nextProject.slug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateProject(nextProject.slug);
                }}
                className="font-medium text-[var(--text-primary)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                Next project: {nextProject.title} →
              </a>
            ) : (
              <span className="text-[var(--text-secondary)]">More case studies coming soon</span>
            )}
          </div>
        </div>
      </article>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed image preview"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0B0B10] text-white hover:border-[#A99BE0]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] max-w-[94vw] rounded-[6px] object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default SanityProjectCaseStudy;
