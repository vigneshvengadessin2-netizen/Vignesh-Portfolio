import React from 'react';
import type { SanityPost } from '../../lib/sanity/posts';

interface BlogSectionProps {
  prefersReducedMotion: boolean;
  posts: SanityPost[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectPost: (slug: string) => void;
}

function formatPostDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const BlogSection: React.FC<BlogSectionProps> = ({
  prefersReducedMotion,
  posts,
  loading,
  error,
  onRetry,
  onSelectPost,
}) => {
  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      className="hero-bg relative w-full scroll-mt-24 px-5 pb-16 pt-12 text-[var(--text-primary)] sm:px-6 md:px-[4vw] md:pb-24 md:pt-[calc(var(--nav-h)+32px)]"
    >
      <style>{`
        .blog-row-link-text {
          text-decoration: underline;
          text-decoration-color: transparent;
          text-underline-offset: 4px;
          transition: text-decoration-color 0.25s ease, color 0.25s ease;
        }
        .blog-row:hover .blog-row-link-text {
          text-decoration-color: #A99BE0;
          color: #A99BE0;
        }
        .blog-row-arrow {
          display: inline-block;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .blog-row:hover .blog-row-arrow {
          transform: translateX(4px);
        }
        @media (prefers-reduced-motion: reduce) {
          .blog-row-link-text,
          .blog-row-arrow {
            transition: none;
            transform: none !important;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1100px]">
        {/* Header */}
        <div className="mb-12 border-b border-[var(--hairline)] pb-8">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA]">
            Writing
          </p>
          <h2
            id="blog-title"
            className="font-display text-[clamp(28px,6.8vw,34px)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] lg:text-[clamp(30px,3.8vw,48px)] lg:leading-[1.1] lg:tracking-[-0.035em]"
          >
            Blog
          </h2>
          <p className="mt-4 max-w-[68ch] font-normal text-[clamp(16px,4vw,17px)] leading-[1.65] text-[var(--text-secondary)] lg:text-[18px]">
            Notes and deep dives on local SEO, search visibility, AEO/GEO experiments, and
            practical workflow automations.
          </p>
        </div>

        {/* Loading state */}
        {loading && posts.length === 0 && (
          <div className="space-y-8 py-6" aria-busy="true" aria-label="Loading blog posts">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 items-center gap-6 border-b border-[var(--hairline)] pb-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
              >
                <div className="aspect-[16/10] w-full animate-pulse rounded-[6px] bg-black/5 dark:bg-white/5" />
                <div className="space-y-3">
                  <div className="h-3 w-28 animate-pulse rounded bg-black/5 dark:bg-white/5" />
                  <div className="h-7 w-4/5 animate-pulse rounded bg-black/5 dark:bg-white/5" />
                  <div className="h-4 w-full animate-pulse rounded bg-black/5 dark:bg-white/5" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-black/5 dark:bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && posts.length === 0 && (
          <div className="border-b border-[var(--hairline)] py-8">
            <p className="text-[16px] text-[var(--text-secondary)]">
              Unable to load articles right now.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center rounded-full border border-[var(--hairline)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[#7167C9] hover:text-[#7167C9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && posts.length === 0 && (
          <div className="border-b border-[var(--hairline)] py-8">
            <p className="text-[16px] text-[var(--text-secondary)]">
              No articles published yet. Check back soon.
            </p>
          </div>
        )}

        {/* Published posts list */}
        {posts.length > 0 && (
          <div className="divide-y divide-[var(--hairline)]">
            {posts.map((post) => {
              const dateLabel = formatPostDate(post.publishedAt);
              const metaParts = [post.categories[0], dateLabel].filter(Boolean);

              return (
                <a
                  key={post.id}
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectPost(post.slug);
                  }}
                  aria-label={`Read article: ${post.title}`}
                  className="blog-row mx-auto grid max-w-[1100px] cursor-pointer grid-cols-1 items-center gap-[clamp(24px,4vw,56px)] py-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
                >
                  {post.featuredImageUrl && (
                    <img
                      src={post.featuredImageUrl}
                      alt={post.featuredImageAlt}
                      width={1280}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="block aspect-[16/10] w-full rounded-[6px] object-cover object-center"
                    />
                  )}

                  <div className={!post.featuredImageUrl ? 'md:col-span-2' : undefined}>
                    {metaParts.length > 0 && (
                      <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[#6258B5] dark:text-[#A99BE0]">
                        {metaParts.join(' · ')}
                      </p>
                    )}

                    <h3 className="mb-3 font-display text-[clamp(22px,5.6vw,28px)] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--text-primary)] [text-wrap:balance] lg:text-[clamp(1.6rem,3vw,2.2rem)]">
                      {post.title}
                    </h3>

                    {post.description && (
                      <p className="mb-4 line-clamp-2 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
                        {post.description}
                      </p>
                    )}

                    {post.tags.length > 0 && (
                      <p className="mb-5 text-[14px] text-[var(--text-secondary)]">
                        {post.tags.join(' · ')}
                      </p>
                    )}

                    <p
                      className="inline-flex items-center gap-1.5 text-[18px] font-semibold text-[var(--text-primary)]"
                      style={prefersReducedMotion ? { transition: 'none' } : undefined}
                    >
                      <span className="blog-row-link-text">Read article</span>
                      <span aria-hidden="true" className="blog-row-arrow">
                        →
                      </span>
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default BlogSection;
