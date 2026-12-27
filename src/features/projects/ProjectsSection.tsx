import React from 'react';
import { PROJECTS } from '../../data/projects';

interface ProjectsSectionProps {
  prefersReducedMotion: boolean;
  onSelectProject: (slug: string) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  prefersReducedMotion,
  onSelectProject,
}) => {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="hero-bg relative w-full scroll-mt-24 px-6 pb-24 pt-[calc(var(--nav-h)+32px)] text-[var(--text-primary)] sm:px-10 md:px-[4vw]"
    >
      <style>{`
        .proj-row-link-text {
          text-decoration: underline;
          text-decoration-color: transparent;
          text-underline-offset: 4px;
          transition: text-decoration-color 0.25s ease, color 0.25s ease;
        }
        .proj-row:hover .proj-row-link-text {
          text-decoration-color: #A99BE0;
          color: #A99BE0;
        }
        .proj-row-arrow {
          display: inline-block;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .proj-row:hover .proj-row-arrow {
          transform: translateX(4px);
        }
        @media (prefers-reduced-motion: reduce) {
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
            className="font-display font-bold leading-[1.1] tracking-[-0.035em] text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(30px, 3.8vw, 48px)' }}
          >
            Projects
          </h2>
          <p className="mt-4 max-w-[68ch] text-[16px] leading-[1.65] text-[var(--text-secondary)] sm:text-[18px]">
            A selection of work and experiments across SEO and automation. Each project will show
            the problem, the approach and the outcome where details are available.
          </p>
        </div>

        {/* Open Editorial Rows */}
        <div className="divide-y divide-[var(--hairline)]">
          {PROJECTS.map((project) => {
            const toolsLine = project.tags
              .filter((t) => t !== 'Google Business Profile' && t !== 'Vibe Coding')
              .join(', ');

            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project.slug);
                  }
                }}
                tabIndex={0}
                role="link"
                aria-label={`Read case study: ${project.title}`}
                className="proj-row mx-auto grid max-w-[1100px] cursor-pointer grid-cols-1 items-center gap-[clamp(24px,4vw,56px)] py-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
              >
                {/* Left: Cover image (first on mobile) */}
                {(project.coverThumb || project.coverImage) && (
                  <img
                    src={project.coverThumb || project.coverImage}
                    alt={project.coverAlt}
                    width={1280}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-[16/10] w-full rounded-[6px] object-cover object-center"
                  />
                )}

                {/* Right: Title, Made with line, Read the story link */}
                <div>
                  <h3
                    className="mb-3 font-display font-bold leading-[1.15] tracking-[-0.02em] text-[var(--text-primary)] [text-wrap:balance]"
                    style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)' }}
                  >
                    {project.title}
                  </h3>

                  <p className="mb-5 text-[16px] text-[var(--text-secondary)]">
                    Made with {toolsLine}
                  </p>

                  <p
                    className="inline-flex items-center gap-1.5 text-[18px] font-semibold text-[var(--text-primary)]"
                    style={prefersReducedMotion ? { transition: 'none' } : undefined}
                  >
                    <span className="proj-row-link-text">Read the story</span>
                    <span aria-hidden="true" className="proj-row-arrow">
                      →
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Plain footer line */}
        <p className="mt-4 border-t border-[var(--hairline)] pt-6 text-sm text-[var(--text-secondary)]">
          More coming soon.
        </p>
      </div>
    </section>
  );
};

export default ProjectsSection;
