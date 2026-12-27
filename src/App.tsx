import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PROJECTS } from './data/projects';
import { ProjectsSection } from './features/projects/ProjectsSection';
import { CurrentlyExploring } from './components/CurrentlyExploring';
import { LocalSeoServices } from './components/LocalSeoServices';
import { ToolsIWorkWith } from './components/ToolsIWorkWith';
import { switchTheme } from './utils/ink-theme';
import { applyPageMetadata, getPageEntryBySlug } from './lib/seo/registry';

const ProjectCaseStudy = lazy(() => import('./features/projects/ProjectCaseStudy'));
// ABOUT-TRANSITION: feature flag, scrollState, and lazy imports (never imported when flag is false)
import { FEATURES } from './config/features';
import { scrollState } from './features/about/scrollState';

if (FEATURES.aboutTransition) {
  gsap.registerPlugin(ScrollTrigger);
}

const AboutSection = FEATURES.aboutTransition
  ? lazy(() => import('./features/about/AboutSection'))
  : null;

const PersistentBadge3D = FEATURES.aboutTransition
  ? lazy(() => import('./features/about/PersistentBadge3D'))
  : null;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function readInitialDark(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function updateThemeColorMeta(dark: boolean) {
  const color = dark ? '#0B0B10' : '#F5F5F7';
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  metas.forEach((meta) => {
    meta.setAttribute('content', color);
  });
}

export const App: React.FC = () => {
  const mainRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(readInitialDark);

  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  });

  useEffect(() => {
    const onPopState = () => {
      const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
      setActiveProjectSlug(match ? decodeURIComponent(match[1]) : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openProject = useCallback((slug: string) => {
    window.history.pushState({}, '', `/projects/${encodeURIComponent(slug)}`);
    setActiveProjectSlug(slug);
  }, []);

  const closeProject = useCallback(() => {
    window.history.pushState({}, '', '/');
    setActiveProjectSlug(null);
    requestAnimationFrame(() => {
      const el = document.getElementById('projects');
      if (el) el.scrollIntoView({ behavior: 'auto' });
    });
  }, []);

  useEffect(() => {
    applyPageMetadata(getPageEntryBySlug(activeProjectSlug));
  }, [activeProjectSlug]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleToggleTheme = useCallback(() => {
    const nextDark = !isDark;
    const nextTheme = nextDark ? 'dark' : 'light';
    switchTheme(() => {
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('theme', nextTheme);
      } catch {
        // Ignore storage errors in restricted environments
      }
      updateThemeColorMeta(nextDark);
      flushSync(() => setIsDark(nextDark));
    });
  }, [isDark]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    // ABOUT-TRANSITION: drive Lenis from gsap.ticker and sync ScrollTrigger
    if (FEATURES.aboutTransition) {
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  // ABOUT-TRANSITION: single ScrollTrigger on #hero driving scrollState.target (0 -> 1)
  useEffect(() => {
    if (!FEATURES.aboutTransition) return;
    const heroEl = document.getElementById('hero');
    if (!heroEl) return;

    const st = ScrollTrigger.create({
      trigger: heroEl,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        scrollState.target = self.progress;
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  // ABOUT-TRANSITION: scroll to #about on initial load if URL hash is #about (waits for lazy mount)
  useEffect(() => {
    if (!FEATURES.aboutTransition) return;
    if (window.location.hash !== '#about') return;

    let done = false;
    const tryScroll = () => {
      if (done) return false;
      const target = document.getElementById('about');
      if (!target) return false;
      done = true;
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.resize();
        lenisRef.current.scrollTo(target, { duration: 1.4, easing: easeInOutCubic });
      } else {
        target.scrollIntoView({ behavior: 'auto' });
      }
      return true;
    };

    if (tryScroll()) return;

    const observer = new MutationObserver(() => {
      if (tryScroll()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const handleScrollDown = useCallback(() => {
    // ABOUT-TRANSITION: scroll to #about when feature flag is enabled
    if (FEATURES.aboutTransition) {
      const target = document.getElementById('about');
      if (target) {
        if (lenisRef.current && !prefersReducedMotion) {
          lenisRef.current.scrollTo(target, { duration: 1.4, easing: easeInOutCubic });
        } else {
          target.scrollIntoView({ behavior: 'auto' });
        }
        return;
      }
    }

    const targetY = window.innerHeight;
    if (lenisRef.current && !prefersReducedMotion) {
      lenisRef.current.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }, [prefersReducedMotion]);

  const navigateToSection = useCallback(
    (id: string) => {
      if (activeProjectSlug) {
        window.history.pushState({}, '', '/');
        setActiveProjectSlug(null);
      }
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    },
    [activeProjectSlug, prefersReducedMotion]
  );

  if (activeProjectSlug && PROJECTS.some((p) => p.slug === activeProjectSlug)) {
    return (
      <div className="hero-bg min-h-screen w-full text-[var(--text-primary)]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-full focus:bg-[#6258B5] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F7F6FA] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F6FA]"
        >
          Skip to main content
        </a>
        <Navbar
          prefersReducedMotion={prefersReducedMotion}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          isCaseStudy
          onNavigateSection={navigateToSection}
        />
        <main id="main">
          <Suspense fallback={null}>
            <ProjectCaseStudy
              slug={activeProjectSlug}
              prefersReducedMotion={prefersReducedMotion}
              onBack={closeProject}
              onNavigateProject={openProject}
            />
          </Suspense>
        </main>
        <Footer prefersReducedMotion={prefersReducedMotion} onNavigateSection={navigateToSection} />
      </div>
    );
  }

  return (
    <div ref={mainRef as React.RefObject<HTMLDivElement>} className="hero-bg min-h-screen w-full text-[var(--text-primary)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-full focus:bg-[#6258B5] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F7F6FA] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F6FA]"
      >
        Skip to main content
      </a>
      <Navbar
        prefersReducedMotion={prefersReducedMotion}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onNavigateSection={navigateToSection}
      />

      <main id="main">
        {/* ABOUT-TRANSITION: single persistent root 3D Canvas + Hero + AboutSection */}
        {FEATURES.aboutTransition ? (
          <>
            {PersistentBadge3D && (
              <Suspense fallback={null}>
                <PersistentBadge3D
                  prefersReducedMotion={prefersReducedMotion}
                  isDark={isDark}
                  eventSource={mainRef}
                />
              </Suspense>
            )}
            <div id="hero" className="w-full">
              <Hero
                prefersReducedMotion={prefersReducedMotion}
                isDark={isDark}
                onToggleTheme={handleToggleTheme}
                onScrollDown={handleScrollDown}
                skipBadge
              />
            </div>
            {AboutSection && (
              <Suspense fallback={null}>
                <AboutSection prefersReducedMotion={prefersReducedMotion} isDark={isDark} />
              </Suspense>
            )}
          </>
        ) : (
          <Hero
            prefersReducedMotion={prefersReducedMotion}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onScrollDown={handleScrollDown}
          />
        )}

        {/* Local SEO Services Section */}
        <LocalSeoServices prefersReducedMotion={prefersReducedMotion} />

        {/* Currently Exploring Section */}
        <CurrentlyExploring prefersReducedMotion={prefersReducedMotion} />

        {/* Tools I Work With Section */}
        <ToolsIWorkWith />

        {/* Projects Section */}
        <ProjectsSection
          prefersReducedMotion={prefersReducedMotion}
          onSelectProject={openProject}
        />
      </main>

      {/* Contact CTA & Footer */}
      <Footer prefersReducedMotion={prefersReducedMotion} onNavigateSection={navigateToSection} />
    </div>
  );
};

export default App;
