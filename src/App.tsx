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
import { BlogSection } from './features/blog/BlogSection';
import { CurrentlyExploring } from './components/CurrentlyExploring';
import { LocalSeoServices } from './components/LocalSeoServices';
import { ToolsIWorkWith } from './components/ToolsIWorkWith';
import { switchTheme } from './utils/ink-theme';
import {
  applyPageMetadata,
  applySanityPostMetadata,
  applySanityProjectMetadata,
  getPageEntryBySlug,
  restoreHomeMetadata,
} from './lib/seo/registry';
import { fetchPublishedProjects, type SanityProject } from './lib/sanity/projects';
import { fetchPublishedPosts, type SanityPost } from './lib/sanity/posts';

const ProjectCaseStudy = lazy(() => import('./features/projects/ProjectCaseStudy'));
const SanityProjectCaseStudy = lazy(() => import('./features/projects/SanityProjectCaseStudy'));
const SanityBlogPost = lazy(() => import('./features/blog/SanityBlogPost'));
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
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const [isDark, setIsDark] = useState<boolean>(readInitialDark);

  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.pathname.match(/^\/blog\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [sanityProjects, setSanityProjects] = useState<SanityProject[]>([]);
  const [sanityProjectsLoading, setSanityProjectsLoading] = useState(true);
  const [sanityProjectsError, setSanityProjectsError] = useState<string | null>(null);
  const [sanityPosts, setSanityPosts] = useState<SanityPost[]>([]);
  const [sanityPostsLoading, setSanityPostsLoading] = useState(true);
  const [sanityPostsError, setSanityPostsError] = useState<string | null>(null);

  const loadSanityContent = useCallback(async () => {
    setSanityProjectsLoading((prev) => prev || sanityProjects.length === 0);
    setSanityPostsLoading((prev) => prev || sanityPosts.length === 0);

    const [projectsRes, postsRes] = await Promise.allSettled([
      fetchPublishedProjects(),
      fetchPublishedPosts(),
    ]);

    if (projectsRes.status === 'fulfilled') {
      setSanityProjects(projectsRes.value);
      setSanityProjectsError(null);
    } else {
      setSanityProjectsError('Could not refresh live projects from CMS.');
    }
    setSanityProjectsLoading(false);

    if (postsRes.status === 'fulfilled') {
      setSanityPosts(postsRes.value);
      setSanityPostsError(null);
    } else {
      setSanityPostsError('Could not load articles from CMS.');
    }
    setSanityPostsLoading(false);
  }, [sanityPosts.length, sanityProjects.length]);

  // Fetch published Sanity projects & blog posts on mount and refresh on tab focus
  useEffect(() => {
    let lastFetch = 0;

    const trigger = (force = false) => {
      const now = Date.now();
      if (!force && now - lastFetch < 4000) return;
      lastFetch = now;
      void loadSanityContent();
    };

    trigger(true);

    const onFocus = () => trigger(false);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') trigger(false);
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadSanityContent]);

  useEffect(() => {
    const onPopState = () => {
      const projMatch = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
      const blogMatch = window.location.pathname.match(/^\/blog\/([^/]+)\/?$/);
      setActiveProjectSlug(projMatch ? decodeURIComponent(projMatch[1]) : null);
      setActiveBlogSlug(blogMatch ? decodeURIComponent(blogMatch[1]) : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openProject = useCallback((slug: string) => {
    window.history.pushState({}, '', `/projects/${encodeURIComponent(slug)}`);
    setActiveBlogSlug(null);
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

  const openBlogPost = useCallback((slug: string) => {
    window.history.pushState({}, '', `/blog/${encodeURIComponent(slug)}`);
    setActiveProjectSlug(null);
    setActiveBlogSlug(slug);
  }, []);

  const closeBlogPost = useCallback(() => {
    window.history.pushState({}, '', '/');
    setActiveBlogSlug(null);
    requestAnimationFrame(() => {
      const el = document.getElementById('blog');
      if (el) el.scrollIntoView({ behavior: 'auto' });
    });
  }, []);

  const activeSanityProject = activeProjectSlug
    ? sanityProjects.find((p) => p.slug === activeProjectSlug) ?? null
    : null;
  const activeStaticProject = activeProjectSlug
    ? PROJECTS.find((p) => p.slug === activeProjectSlug) ?? null
    : null;
  const activeSanityPost = activeBlogSlug
    ? sanityPosts.find((p) => p.slug === activeBlogSlug) ?? null
    : null;

  useEffect(() => {
    if (activeBlogSlug) {
      if (activeSanityPost) {
        applySanityPostMetadata(activeSanityPost);
      }
      return;
    }
    if (!activeProjectSlug) {
      restoreHomeMetadata();
      return;
    }
    if (activeSanityProject) {
      applySanityProjectMetadata(activeSanityProject);
      return;
    }
    applyPageMetadata(getPageEntryBySlug(activeProjectSlug));
  }, [activeBlogSlug, activeSanityPost, activeProjectSlug, activeSanityProject]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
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
    if (!FEATURES.aboutTransition || activeProjectSlug || activeBlogSlug) return;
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

    const ro = new ResizeObserver(() => {
      ScrollTrigger.refresh();
    });
    ro.observe(heroEl);

    return () => {
      ro.disconnect();
      st.kill();
    };
  }, [activeProjectSlug, activeBlogSlug, isDesktop]);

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
      if (activeProjectSlug || activeBlogSlug) {
        window.history.pushState({}, '', '/');
        setActiveProjectSlug(null);
        setActiveBlogSlug(null);
      }
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    },
    [activeProjectSlug, activeBlogSlug, prefersReducedMotion]
  );

  if (activeBlogSlug) {
    const currentIdx = sanityPosts.findIndex((p) => p.slug === activeBlogSlug);
    const nextPost =
      sanityPosts.length > 1 && currentIdx >= 0
        ? sanityPosts[(currentIdx + 1) % sanityPosts.length]
        : null;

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
          isBlogPost
          onNavigateSection={navigateToSection}
        />
        <main id="main">
          {activeSanityPost ? (
            <Suspense fallback={null}>
              <SanityBlogPost
                post={activeSanityPost}
                prefersReducedMotion={prefersReducedMotion}
                onBack={closeBlogPost}
                nextPost={nextPost ? { slug: nextPost.slug, title: nextPost.title } : null}
                onNavigatePost={openBlogPost}
              />
            </Suspense>
          ) : sanityPostsLoading ? (
            <div className="mx-auto max-w-[740px] px-5 pb-24 pt-[calc(var(--nav-h)+48px)] text-sm text-[var(--text-secondary)]">
              Loading article…
            </div>
          ) : sanityPostsError ? (
            <div className="mx-auto max-w-[740px] px-5 pb-24 pt-[calc(var(--nav-h)+48px)]">
              <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Unable to load article
              </h1>
              <p className="mt-3 text-base text-[var(--text-secondary)]">{sanityPostsError}</p>
              <button
                type="button"
                onClick={() => void loadSanityContent()}
                className="mt-5 rounded-full border border-[var(--hairline)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[#7167C9]"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-[740px] px-5 pb-24 pt-[calc(var(--nav-h)+48px)]">
              <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Article not found
              </h1>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                This article may have been unpublished or removed.
              </p>
              <a
                href="/#blog"
                onClick={(e) => {
                  e.preventDefault();
                  closeBlogPost();
                }}
                className="mt-6 inline-block text-sm font-medium text-[#7167C9] underline underline-offset-4"
              >
                ← Back to Blog
              </a>
            </div>
          )}
        </main>
        <Footer prefersReducedMotion={prefersReducedMotion} onNavigateSection={navigateToSection} />
      </div>
    );
  }

  if (activeProjectSlug) {
    const sanitySlugs = new Set(sanityProjects.map((p) => p.slug));
    const allNavigable = [
      ...sanityProjects.map((p) => ({ slug: p.slug, title: p.title })),
      ...PROJECTS.filter((p) => !sanitySlugs.has(p.slug)).map((p) => ({
        slug: p.slug,
        title: p.title,
      })),
    ];
    const currentIdx = allNavigable.findIndex((p) => p.slug === activeProjectSlug);
    const nextProject =
      allNavigable.length > 1 && currentIdx >= 0
        ? allNavigable[(currentIdx + 1) % allNavigable.length]
        : null;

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
          {activeSanityProject ? (
            <Suspense fallback={null}>
              <SanityProjectCaseStudy
                project={activeSanityProject}
                prefersReducedMotion={prefersReducedMotion}
                onBack={closeProject}
                nextProject={nextProject}
                onNavigateProject={openProject}
              />
            </Suspense>
          ) : activeStaticProject ? (
            <Suspense fallback={null}>
              <ProjectCaseStudy
                slug={activeStaticProject.slug}
                prefersReducedMotion={prefersReducedMotion}
                onBack={closeProject}
                onNavigateProject={openProject}
              />
            </Suspense>
          ) : sanityProjectsLoading ? (
            <div className="mx-auto max-w-[740px] px-5 pb-24 pt-[calc(var(--nav-h)+48px)] text-sm text-[var(--text-secondary)]">
              Loading case study…
            </div>
          ) : (
            <div className="mx-auto max-w-[740px] px-5 pb-24 pt-[calc(var(--nav-h)+48px)]">
              <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Case study not found
              </h1>
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                This project may have been unpublished or removed.
              </p>
              <a
                href="/#projects"
                onClick={(e) => {
                  e.preventDefault();
                  closeProject();
                }}
                className="mt-6 inline-block text-sm font-medium text-[#7167C9] underline underline-offset-4"
              >
                ← Back to Projects
              </a>
            </div>
          )}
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
        {/* ABOUT-TRANSITION: single persistent root 3D Canvas on desktop (>=900px) + Hero + AboutSection */}
        {FEATURES.aboutTransition ? (
          <>
            {isDesktop && PersistentBadge3D && (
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
          sanityProjects={sanityProjects}
          loading={sanityProjectsLoading}
          error={sanityProjectsError}
          onRetry={() => void loadSanityContent()}
        />

        {/* Blog Section */}
        <BlogSection
          prefersReducedMotion={prefersReducedMotion}
          posts={sanityPosts}
          loading={sanityPostsLoading}
          error={sanityPostsError}
          onRetry={() => void loadSanityContent()}
          onSelectPost={openBlogPost}
        />
      </main>

      {/* Contact CTA & Footer */}
      <Footer prefersReducedMotion={prefersReducedMotion} onNavigateSection={navigateToSection} />
    </div>
  );
};

export default App;
