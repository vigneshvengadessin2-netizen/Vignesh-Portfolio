import React, { Component, Suspense, lazy, useRef } from 'react';
import { PORTFOLIO } from '../config/portfolio';
import { GiantName } from './GiantName';
import { MobileIdCard } from './MobileIdCard';

const Badge3D = lazy(() => import('./Badge3D'));
const MobileLanyardBadge = lazy(() => import('./MobileLanyardBadge'));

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
      className="hero-bg relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden pt-[var(--nav-h)] lg:h-[100dvh] lg:min-h-[680px]"
    >
      {/* Accessible avatar alt text and crawlable card contact info */}
      <img
        src="/avatar.png"
        alt={`Portrait of ${PORTFOLIO.name}, SEO Executive`}
        decoding="async"
        className="sr-only"
      />
      <p className="sr-only">
        {PORTFOLIO.name}, SEO Executive, {PORTFOLIO.city},{' '}
        <a href={PORTFOLIO.mailto}>{PORTFOLIO.email}</a>
      </p>

      {/* Main Editorial Hero Content pinned top-left */}
      <div className="pointer-events-none relative z-30 flex w-full flex-none flex-col justify-start px-5 pt-4 sm:px-8 sm:pt-6 lg:flex-1 lg:px-10 lg:pt-8">
        <div className="pointer-events-auto max-w-[540px]">
          <p
            data-hero-stagger="1"
            className="mb-1 text-[15px] font-semibold tracking-[-0.01em] text-[#6258B5] dark:text-[#A99BE0] sm:mb-1.5 sm:text-[17px]"
          >
            {PORTFOLIO.name}
          </p>

          <h1
            data-hero-heading=""
            className="font-display text-[clamp(28px,7.5vw,38px)] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] lg:text-[clamp(34px,4.6vw,60px)] lg:leading-[1.06] lg:tracking-[-0.045em]"
          >
            SEO Executive
          </h1>
        </div>
      </div>

      {/* Mobile & Tablet (<1024px): Interactive 3D physics lanyard + card cleanly below heading */}
      <div className="relative z-20 flex min-h-[260px] w-full flex-1 items-stretch justify-center overflow-visible lg:hidden">
        <BadgeErrorBoundary>
          <Suspense fallback={<MobileIdCard prefersReducedMotion={prefersReducedMotion} isDark={isDark} />}>
            <MobileLanyardBadge prefersReducedMotion={prefersReducedMotion} isDark={isDark} />
          </Suspense>
        </BadgeErrorBoundary>
      </div>

      {/* Desktop (>=1024px): Lazy-loaded 3D Physics Lanyard Badge (skipped when root PersistentBadge3D is active) */}
      {!skipBadge && (
        <div className="hidden lg:block">
          <BadgeErrorBoundary>
            <Suspense fallback={null}>
              <Badge3D prefersReducedMotion={prefersReducedMotion} isDark={isDark} />
            </Suspense>
          </BadgeErrorBoundary>
        </div>
      )}

      {/* Bottom: Giant Display Name anchored at bottom of viewport (NOT a second h1) */}
      <div
        data-hero-stagger="5"
        className="pointer-events-none relative z-10 mt-auto flex w-full flex-col items-center pb-1 lg:pb-2"
      >
        <GiantName prefersReducedMotion={prefersReducedMotion} isDark={isDark} />
      </div>

      {/* Bottom-centre double-chevron scroll indicator: flow on mobile/tablet so it never touches GiantName, absolute on desktop */}
      <div className="relative z-30 flex w-full justify-center pb-2.5 lg:pointer-events-none lg:absolute lg:bottom-1.5 lg:left-0 lg:right-0 lg:pb-0">
        <button
          type="button"
          onClick={onScrollDown}
          aria-label="Scroll down to About section"
          className="pointer-events-auto inline-flex min-h-[36px] min-w-[44px] cursor-pointer items-center justify-center rounded-full px-3 py-1 text-[var(--chevron-color)] transition-colors hover:text-[var(--text-primary)] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258B5]"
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
      </div>
    </section>
  );
};
