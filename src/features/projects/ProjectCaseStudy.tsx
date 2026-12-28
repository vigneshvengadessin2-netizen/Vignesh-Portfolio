import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import {
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  LINKEDIN_URL,
  handleEmailClick,
} from '../../utils/contactLinks';

interface ProjectCaseStudyProps {
  slug: string;
  prefersReducedMotion?: boolean;
  onBack: () => void;
  onNavigateProject: (slug: string) => void;
}

interface Marker {
  num: number;
  left: string;
  top: string;
  label: string;
}

const REVIEW_MARKERS: Marker[] = [
  { num: 1, left: '12.4%', top: '57.6%', label: '1 Watch reviews' },
  { num: 2, left: '30.6%', top: '57.6%', label: '2 Router splits by rating' },
  { num: 3, left: '48.9%', top: '57.6%', label: '3 Groq writes the reply for 4 and 5 stars' },
  { num: 4, left: '67.1%', top: '57.6%', label: '4 Reply is posted to Google' },
  { num: 5, left: '48.9%', top: '17.8%', label: '5 Telegram alert for 1 to 3 stars' },
];

const POSTS_MARKERS: Marker[] = [
  { num: 1, left: '11.9%', top: '44.7%', label: '1 Set variable' },
  { num: 2, left: '21.0%', top: '44.7%', label: '2 Router, one branch per client' },
  { num: 3, left: '35.4%', top: '31.4%', label: '3 Search the sheet for rows whose date is reached' },
  { num: 4, left: '46.1%', top: '31.9%', label: '4 Create the post on Google Business Profile' },
  { num: 5, left: '56.3%', top: '31.6%', label: '5 Update the row to Posted' },
];

function formatPublishedDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export const ProjectCaseStudy: React.FC<ProjectCaseStudyProps> = ({
  slug,
  prefersReducedMotion = false,
  onBack,
  onNavigateProject,
}) => {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const project = index >= 0 ? PROJECTS[index] : PROJECTS[0];
  const nextProject = PROJECTS.length > 1 ? PROJECTS[(index + 1) % PROJECTS.length] : null;

  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  const readMinutes = useMemo(() => {
    if (!project) return 1;
    const cs = project.caseStudy;
    const textParts = [
      project.title,
      project.shortDescription,
      cs.problemIntro,
      ...cs.problemList,
      cs.problemOutro,
      cs.idea,
      ...cs.part1Steps.map((s) => `${s.title} ${s.body}`),
      cs.part1Quote,
      cs.part2Intro,
      cs.part2PositiveNote,
      cs.part2Bonus,
      cs.part3Intro,
      ...cs.part3Steps,
      cs.freePlanNote,
      ...cs.results,
      ...cs.learnings,
      cs.authorNote,
    ];
    const words = textParts.join(' ').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }, [project]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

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
    if (!project) return;
    const prevTitle = document.title;
    document.title = `${project.title} · Vignesh Vengadessin`;

    const setMeta = (attr: 'property' | 'name', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const imageUrl = `${window.location.origin}${project.coverImage}`;
    setMeta('property', 'og:title', project.title);
    setMeta('property', 'og:description', project.shortDescription);
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', project.title);
    setMeta('name', 'twitter:description', project.shortDescription);
    setMeta('name', 'twitter:image', imageUrl);

    return () => {
      document.title = prevTitle;
    };
  }, [project]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  if (!project) return null;
  const cs = project.caseStudy;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(project.title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const renderAnnotatedScreenshot = (
    src: string,
    alt: string,
    caption: string | undefined,
    markers: Marker[],
    extraLine: string,
    alignKey: string
  ) => (
    <figure data-align={alignKey} className="my-10 w-full">
      <button
        type="button"
        onClick={() => setLightbox({ src, alt })}
        aria-label={`Zoom screenshot: ${alt}`}
        className="relative block w-full cursor-zoom-in overflow-hidden rounded-[6px] border border-[var(--hairline)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="block h-auto w-full rounded-[6px] object-contain"
        />
        {markers.map((m) => (
          <span
            key={m.num}
            aria-hidden="true"
            style={{ left: m.left, top: m.top }}
            className="absolute flex h-[22px] w-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#A99BE0] font-display text-[11px] font-bold text-white"
          >
            {m.num}
          </span>
        ))}
      </button>
      <figcaption className="mt-3 text-left text-sm leading-[1.6] text-[var(--text-secondary)]">
        {caption && <p>{caption}</p>}
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          {markers.map((m) => m.label).join(' | ')}
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{extraLine}</p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">Click the image to zoom.</p>
      </figcaption>
    </figure>
  );

  return (
    <div className="hero-bg min-h-screen w-full pb-20 pt-[calc(var(--nav-h)+24px)] text-[var(--text-primary)] sm:pb-24 sm:pt-[calc(var(--nav-h)+32px)]">
      {/* Thin reading-progress line */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="fixed left-0 top-0 z-[1010] h-[2px] bg-[#A99BE0]"
          style={{ width: `${readProgress}%` }}
        />
      )}

      {/* Single centered 740px article column */}
      <article className="mx-auto box-border block w-full max-w-[740px] px-[20px]">
        {/* a. Breadcrumb */}
        <nav
          data-align="breadcrumb"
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

        {/* b. Meta line */}
        <p
          data-align="meta"
          className="w-full text-center text-xs font-medium text-[var(--text-secondary)]"
        >
          {project.category} · {readMinutes} min read
        </p>

        {/* c. Centered Title */}
        <h1
          data-align="title"
          className="mt-4 w-full text-center font-display font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)] [text-wrap:balance]"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
        >
          {project.title}
        </h1>

        {/* d. Centered Byline */}
        <p
          data-align="byline"
          className="mt-4 w-full text-center text-sm text-[var(--text-secondary)]"
        >
          By Vignesh Vengadessin · {formatPublishedDate(project.publishedAt)}
        </p>

        {/* e. Centered Share Icons */}
        <div
          data-align="share"
          className="mt-5 flex w-full items-center justify-center gap-1"
        >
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

        {/* f. Hero Image */}
        {project.coverImage && (
          <div data-align="hero" className="mt-10 w-full">
            <button
              type="button"
              onClick={() => setLightbox({ src: project.coverImage, alt: project.coverAlt })}
              aria-label={`Zoom image: ${project.coverAlt}`}
              className="block w-full cursor-zoom-in overflow-hidden rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
            >
              <img
                src={project.coverImage}
                alt={project.coverAlt}
                className="block aspect-[16/10] h-auto w-full rounded-[6px] object-cover object-center"
              />
            </button>
          </div>
        )}

        {/* g. Body */}
        <div
          data-align="body"
          className="mt-14 w-full space-y-14 text-left text-[18px] leading-[1.7] text-[var(--text-primary)]"
        >
          {/* The short version */}
          <section id="cs-short" aria-labelledby="cs-short-heading" className="scroll-mt-24">
            <h2
              id="cs-short-heading"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              The short version
            </h2>
            <div className="space-y-2.5">
              <p>
                <strong className="font-semibold">The problem:</strong> 1,100 old reviews to
                answer, plus daily reviews and weekly posts.
              </p>
              <p>
                <strong className="font-semibold">What I did:</strong> Built two small tools to
                clear the backlog in 15 hours, then automated replies and posts with Make.com.
              </p>
              <p>
                <strong className="font-semibold">The result:</strong> Backlog cleared in 15 hours.
                New reviews and posts now run on their own.
              </p>
              <p>
                <strong className="font-semibold">Made with:</strong> Make.com, Groq API, Google
                Sheets, Telegram, vibe-coded tools
              </p>
            </div>
          </section>

          {/* The problem */}
          <section id="cs-problem" aria-labelledby="cs-problem-h" className="scroll-mt-24">
            <h2
              id="cs-problem-h"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              The problem
            </h2>
            <p className="mb-4">{cs.problemIntro}</p>
            <ol className="mb-4 list-decimal space-y-2 pl-5">
              {cs.problemList.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
            <p>{cs.problemOutro}</p>
          </section>

          {/* The idea */}
          <section id="cs-idea" aria-labelledby="cs-idea-h" className="scroll-mt-24">
            <h2 id="cs-idea-h" className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]">
              The idea
            </h2>
            <p>{cs.idea}</p>
          </section>

          {/* Part 1 */}
          <section id="cs-part1" aria-labelledby="cs-part1-h" className="scroll-mt-24">
            <h2
              id="cs-part1-h"
              className="mb-5 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              Clearing 1,100 reviews in one day
            </h2>
            <div className="space-y-5">
              {cs.part1Steps.map((step, idx) => {
                const cleanTitle = step.title.replace(/^Step\s+\d+:\s*/i, '');
                return (
                  <p key={idx}>
                    <strong className="font-semibold">
                      {idx + 1}. {cleanTitle}.
                    </strong>{' '}
                    {step.body}
                  </p>
                );
              })}
              <p className="text-[var(--text-secondary)]">{cs.part1Quote}</p>
            </div>
          </section>

          {/* Part 2 */}
          <section id="cs-part2" aria-labelledby="cs-part2-h" className="scroll-mt-24">
            <h2
              id="cs-part2-h"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              Automating daily review replies
            </h2>
            <p className="mb-4">{cs.part2Intro}</p>
            <ol className="mb-5 list-decimal space-y-3 pl-5">
              <li>It watches for new reviews.</li>
              <li>
                It splits them by rating:
                <ul className="mt-2 list-disc space-y-2 pl-5">
                  <li>
                    <strong className="font-semibold">4 and 5 stars:</strong> The Groq API reads the
                    review and writes a reply that fits what the customer said. It posts the reply
                    automatically.
                  </li>
                  <li>
                    <strong className="font-semibold">1, 2, and 3 stars:</strong> It sends a
                    Telegram notification to my phone, so I can handle sensitive reviews personally.
                    A copy also goes to the sales team, so they can handle it too.
                  </li>
                </ul>
              </li>
              <li>
                Everything is logged in Google Sheets, so I can always see what has been done.
              </li>
            </ol>

            <p className="mb-4">
              <strong className="font-semibold">Why Groq?</strong> I used it because it is free. If
              you have access to the Claude API or another LLM, it will give you better results.
            </p>

            <p>
              <strong className="font-semibold">Bonus advantage:</strong> {cs.part2Bonus}
            </p>

            {renderAnnotatedScreenshot(
              cs.part2Image.src,
              cs.part2Image.alt,
              cs.part2Image.caption,
              REVIEW_MARKERS,
              'Both branches end by logging a row in Google Sheets.',
              'shot1'
            )}
          </section>

          {/* Part 3 */}
          <section id="cs-part3" aria-labelledby="cs-part3-h" className="scroll-mt-24">
            <h2
              id="cs-part3-h"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              Automating GMB posts
            </h2>
            <p className="mb-4">{cs.part3Intro}</p>
            <ol className="list-decimal space-y-2 pl-5">
              {cs.part3Steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>

            {renderAnnotatedScreenshot(
              cs.part3Image.src,
              cs.part3Image.alt,
              cs.part3Image.caption,
              POSTS_MARKERS,
              'The lower branch does the same for the second client.',
              'shot2'
            )}
          </section>

          {/* Free plan note */}
          <section id="cs-free-plan" aria-labelledby="cs-free-plan-h" className="scroll-mt-24">
            <h2
              id="cs-free-plan-h"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              A note on Make.com&apos;s free plan
            </h2>
            <p>
              <strong className="font-semibold">Make.com free plan:</strong> {cs.freePlanNote}
            </p>
          </section>

          {/* Results */}
          <section
            id="cs-results"
            aria-labelledby="cs-results-h"
            className="scroll-mt-24 border-t border-[var(--hairline)] pt-10"
          >
            <h2
              id="cs-results-h"
              className="mb-6 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              Results
            </h2>

            <div className="mb-8 grid w-full grid-cols-1 items-start divide-y divide-[var(--hairline)] min-[700px]:grid-cols-3 min-[700px]:gap-8 min-[700px]:divide-y-0">
              <div className="py-4 min-[700px]:py-0">
                <p
                  className="inline-block whitespace-nowrap font-display font-bold leading-none tracking-[-0.03em]"
                  style={{ fontSize: 'clamp(2rem, 4.2vw, 3rem)' }}
                >
                  1,100
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 10"
                    fill="none"
                    className="mt-1.5 block h-2.5 w-full text-[#A99BE0]"
                  >
                    <path
                      d="M2 7.5C32 3 82 2 118 6.5"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">reviews replied to</p>
              </div>
              <div className="py-4 min-[700px]:py-0">
                <p
                  className="whitespace-nowrap font-display font-bold leading-none tracking-[-0.03em]"
                  style={{ fontSize: 'clamp(2rem, 4.2vw, 3rem)' }}
                >
                  15 hours
                </p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">to clear the backlog</p>
              </div>
              <div className="py-4 min-[700px]:py-0">
                <p
                  className="whitespace-nowrap font-display font-bold leading-none tracking-[-0.03em]"
                  style={{ fontSize: 'clamp(2rem, 4.2vw, 3rem)' }}
                >
                  5 sec
                </p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  per reply, down from 20 to 25 sec
                </p>
              </div>
            </div>

            <ul className="list-disc space-y-2.5 pl-5">
              {cs.results.slice(1).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          {/* What I learned */}
          <section id="cs-learned" aria-labelledby="cs-learned-h" className="scroll-mt-24">
            <h2
              id="cs-learned-h"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              What I learned
            </h2>
            <ul className="list-disc space-y-2.5 pl-5">
              {cs.learnings.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          {/* A note from me */}
          <section
            id="cs-author-note"
            aria-labelledby="cs-author-note-h"
            className="scroll-mt-24 border-t border-[var(--hairline)] pt-10"
          >
            <h2
              id="cs-author-note-h"
              className="mb-4 font-display text-2xl font-bold tracking-[-0.02em]"
            >
              A note from me
            </h2>
            <p className="mb-5">{cs.authorNote}</p>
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

          {/* Next project link */}
          <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-8 text-sm">
            <button
              type="button"
              onClick={onBack}
              className="text-[var(--text-secondary)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
            >
              ← Projects
            </button>

            {nextProject ? (
              <button
                type="button"
                onClick={() => onNavigateProject(nextProject.slug)}
                className="font-medium text-[var(--text-primary)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#A99BE0] hover:decoration-[#A99BE0]"
              >
                Next project: {nextProject.title} →
              </button>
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

export default ProjectCaseStudy;
