import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import type { SanityProject } from '../../lib/sanity/projects';

interface ProjectsSectionProps {
  prefersReducedMotion: boolean;
  onSelectProject: (slug: string) => void;
  sanityProjects?: SanityProject[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

interface UnifiedProjectCard {
  id: string;
  slug: string;
  title: string;
  description: string;
  category?: string;
  imageSrc: string;
  imageAlt: string;
  toolsLine: string;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  prefersReducedMotion,
  onSelectProject,
  sanityProjects = [],
  loading = false,
  error = null,
  onRetry,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const sanitySlugs = new Set(sanityProjects.map((p) => p.slug));

  const cards: UnifiedProjectCard[] = [
    ...sanityProjects.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      category: p.projectType || p.categories[0],
      imageSrc: p.thumbnailUrl || p.featuredImageUrl,
      imageAlt: p.featuredImageAlt || `${p.title} featured image`,
      toolsLine:
        p.toolsUsed.length > 0
          ? p.toolsUsed.join(', ')
          : p.tags.join(', '),
    })),
    ...PROJECTS.filter((p) => !sanitySlugs.has(p.slug)).map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.shortDescription,
      category: p.category,
      imageSrc: p.coverThumb || p.coverImage,
      imageAlt: p.coverAlt,
      toolsLine: p.tags
        .filter((t) => t !== 'Google Business Profile' && t !== 'Vibe Coding')
        .join(', '),
    })),
  ];

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="hero-bg relative w-full scroll-mt-24 px-5 pb-16 pt-12 text-[var(--text-primary)] sm:px-6 md:px-[4vw] md:pb-24 md:pt-[calc(var(--nav-h)+32px)]"
    >
      <style>{`
        .proj-card {
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease;
        }
        .proj-card:hover {
          transform: translateY(-4px);
        }
        .proj-card-img {
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .proj-card:hover .proj-card-img {
          transform: scale(1.04);
        }
        .proj-row-link-text {
          text-decoration: underline;
          text-decoration-color: transparent;
          text-underline-offset: 4px;
          transition: text-decoration-color 0.25s ease, color 0.25s ease;
        }
        .proj-card:hover .proj-row-link-text {
          text-decoration-color: #A99BE0;
          color: #A99BE0;
        }
        .proj-row-arrow {
          display: inline-block;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .proj-card:hover .proj-row-arrow {
          transform: translateX(4px);
        }
        @media (prefers-reduced-motion: reduce) {
          .proj-card,
          .proj-card-img,
          .proj-row-link-text,
          .proj-row-arrow {
            transition: none;
            transform: none !important;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1100px]">
        {/* Header: Eyebrow + H2 + content.md intro */}
        <div className="mb-12 border-b border-[var(--hairline)] pb-8">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA]">
            Selected work
          </p>
          <h2
            id="projects-title"
            className="font-display text-[clamp(28px,6.8vw,34px)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] lg:text-[clamp(30px,3.8vw,48px)] lg:leading-[1.1] lg:tracking-[-0.035em]"
          >
            Projects
          </h2>
          <p className="mt-4 max-w-[68ch] font-normal text-[clamp(16px,4vw,17px)] leading-[1.65] text-[var(--text-secondary)] lg:text-[18px]">
            A selection of work and experiments across SEO and automation. Each project will show
            the problem, the approach and the outcome where details are available.
          </p>
        </div>

        {/* Loading / Error / Empty states for Sanity sync */}
        {loading && sanityProjects.length === 0 && (
          <p className="mb-4 text-sm text-[var(--text-secondary)]" aria-live="polite">
            Syncing latest projects…
          </p>
        )}

        {!loading && error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4 text-sm text-[var(--text-secondary)]">
            <span>{error}</span>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded-full border border-[var(--hairline)] px-3.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[#7167C9] hover:text-[#7167C9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {!loading && !error && cards.length === 0 ? (
          <p className="py-8 text-[16px] text-[var(--text-secondary)]">
            No projects published yet. Check back soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            {cards.map((project) => {
              const showPlaceholder = !project.imageSrc || failedImages[project.id];

              return (
                <a
                  key={project.id}
                  href={`/projects/${encodeURIComponent(project.slug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectProject(project.slug);
                  }}
                  aria-label={`Read case study: ${project.title}`}
                  className="proj-card group flex cursor-pointer flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
                >
                  {/* 16:9 Featured Thumbnail */}
                  <div className="mb-5 aspect-video w-full overflow-hidden rounded-[10px] border border-[var(--hairline)] bg-[#7167C9]/[0.05] dark:bg-[#A99BE0]/[0.06]">
                    {showPlaceholder ? (
                      <div
                        className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center"
                        aria-hidden="true"
                      >
                        <ImageIcon className="h-7 w-7 text-[#7167C9]/60 dark:text-[#A99BE0]/60" />
                        <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                          {project.category || 'Case study'}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={project.imageSrc}
                        alt={project.imageAlt}
                        width={960}
                        height={540}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="proj-card-img block h-full w-full object-cover object-center"
                      />
                    )}
                  </div>

                  {/* Card Copy */}
                  <div className="flex flex-1 flex-col">
                    {project.category && (
                      <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[#6258B5] dark:text-[#A99BE0]">
                        {project.category}
                      </p>
                    )}

                    <h3 className="mb-2.5 font-display text-[clamp(21px,5vw,25px)] font-bold leading-[1.18] tracking-[-0.02em] text-[var(--text-primary)] [text-wrap:balance] lg:text-[26px]">
                      {project.title}
                    </h3>

                    {project.description && (
                      <p className="mb-3 line-clamp-2 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
                        {project.description}
                      </p>
                    )}

                    {project.toolsLine && (
                      <p className="mb-4 text-[14px] text-[var(--text-secondary)]">
                        Made with {project.toolsLine}
                      </p>
                    )}

                    <p
                      className="mt-auto inline-flex items-center gap-1.5 text-[16px] font-semibold text-[var(--text-primary)]"
                      style={prefersReducedMotion ? { transition: 'none' } : undefined}
                    >
                      <span className="proj-row-link-text">Read the story</span>
                      <span aria-hidden="true" className="proj-row-arrow">
                        →
                      </span>
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {/* Plain footer line */}
        <p className="mt-4 border-t border-[var(--hairline)] pt-6 text-sm text-[var(--text-secondary)]">
          More coming soon.
        </p>
      </div>
    </section>
  );
};

export default ProjectsSection;
