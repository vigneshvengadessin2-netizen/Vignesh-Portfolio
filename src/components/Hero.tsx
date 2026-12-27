import React, { Component, Suspense, lazy, useRef } from 'react';
import { PORTFOLIO } from '../config/portfolio';
import { GiantName } from './GiantName';

const Badge3D = lazy(() => import('./Badge3D'));

interface ErrorBoundaryState {
  hasError: boolean;
}

class BadgeErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface HeroProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onScrollDown: () => void;
  // ABOUT-TRANSITION: when true, root PersistentBadge3D renders the single persistent Canvas
  skipBadge?: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  prefersReducedMotion,
  isDark,
  onScrollDown,
  skipBadge = false,
}) => {
  const heroRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={heroRef}
      aria-label="Portfolio Hero"
      className="hero-bg relative flex h-[100dvh] min-h-[680px] w-full flex-col justify-between overflow-hidden pt-[var(--nav-h)]"
    >
      {/* Accessible avatar alt text and crawlable card contact info */}
      <img
        src="/avatar.png"
        alt={`Portrait of ${PORTFOLIO.name}, SEO Executive`}
        className="sr-only"
      />
      <p className="sr-only">
        {PORTFOLIO.name}, SEO Executive, {PORTFOLIO.city},{' '}
        <a href={PORTFOLIO.mailto}>{PORTFOLIO.email}</a>
      </p>

      {/* Main Editorial Hero Content pinned top-left */}
      <div className="pointer-events-none relative z-30 flex w-full flex-1 flex-col justify-start px-5 pt-6 sm:px-8 lg:px-10 lg:pt-8">
        <div className="pointer-events-auto max-w-[540px]">
          <p
            data-hero-stagger="1"
            className="mb-2 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA]"
          >
            {PORTFOLIO.name}
          </p>

          <h1
            data-hero-heading=""
            className="font-display font-bold leading-[1.06] tracking-[-0.045em] text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(34px, 4.6vw, 60px)' }}
          >
            SEO Executive
          </h1>
        </div>
      </div>

      {/* Center/Right: Lazy-loaded 3D Physics Lanyard Badge (ABOUT-TRANSITION: skipped when root PersistentBadge3D is active) */}
      {!skipBadge && (
        <BadgeErrorBoundary>
          <Suspense fallback={null}>
            <Badge3D prefersReducedMotion={prefersReducedMotion} isDark={isDark} />
          </Suspense>
        </BadgeErrorBoundary>
      )}

      {/* Bottom: Giant Display Name anchored at bottom of viewport (NOT a second h1) */}
      <div
        data-hero-stagger="5"
        className="pointer-events-none relative z-10 mt-auto flex w-full flex-col items-center pb-2"
      >
        <GiantName prefersReducedMotion={prefersReducedMotion} isDark={isDark} />
      </div>

      {/* Bottom-centre double-chevron scroll indicator (above 3D canvas at z-30) */}
      <button
        type="button"
        onClick={onScrollDown}
        aria-label="Scroll down to About section"
        className="pointer-events-auto absolute bottom-1.5 left-1/2 z-30 -translate-x-1/2 cursor-pointer rounded-full px-3 py-1 text-[var(--chevron-color)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258B5]"
      >
        <svg
          className="chevron-bounce"
          width="16"
          height="18"
          viewBox="0 0 16 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 3.5L8 8.5L13 3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 9.5L8 14.5L13 9.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </section>
  );
};
