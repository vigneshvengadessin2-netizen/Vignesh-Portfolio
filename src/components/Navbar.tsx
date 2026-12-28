import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  isCaseStudy?: boolean;
  isBlogPost?: boolean;
  onNavigateSection?: (id: string) => void;
}

const BRAND_LABEL = 'Vignesh Vengadessin';

const NAV_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'exploring', label: 'Exploring' },
  { id: 'tools', label: 'Tools' },
  { id: 'projects', label: 'Projects' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contact' },
] as const;

export const Navbar: React.FC<NavbarProps> = ({
  prefersReducedMotion,
  isDark,
  onToggleTheme,
  isCaseStudy = false,
  isBlogPost = false,
  onNavigateSection,
}) => {
  const [activeId, setActiveId] = useState<string>(
    isBlogPost ? 'blog' : isCaseStudy ? 'projects' : 'hero'
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isBlogPost) {
      setActiveId('blog');
      return;
    }
    if (isCaseStudy) {
      setActiveId('projects');
      return;
    }

    const ids = NAV_LINKS.map((l) => l.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isCaseStudy, isBlogPost]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (onNavigateSection) {
      onNavigateSection(id);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const navBgClass = isDark
    ? 'bg-[#0B0B10] border-white/10 text-[#F2F2F5]'
    : 'bg-[#F5F5F7] border-black/10 text-[#0A0A0A]';

  const inactiveLinkClass = isDark
    ? 'text-[#B4B4C0] hover:text-[#A99BE0]'
    : 'text-[#4A4A55] hover:text-[#A99BE0]';

  const toggleHoverClass = isDark ? 'hover:bg-white/10' : 'hover:bg-black/5';

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-[1000] h-[var(--nav-h)] border-b ${navBgClass}`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto grid h-full max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-x-3 px-4 sm:gap-x-6 sm:px-[clamp(16px,4vw,40px)]"
      >
        {/* Mobile/Tablet Left: Hamburger menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`col-start-1 row-start-1 inline-flex h-11 w-11 shrink-0 items-center justify-center justify-self-start rounded-[8px] lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] ${toggleHoverClass}`}
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>

        {/* Brand: centered on mobile, left on desktop */}
        <a
          href="/#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          className="col-start-2 row-start-1 justify-self-center whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.02em] transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] max-[420px]:text-[15.5px] max-[350px]:text-[14.5px] lg:col-start-1 lg:justify-self-start"
        >
          {BRAND_LABEL}
        </a>

        {/* Center: truly centered links (desktop >= 1024px so 768px never clips) */}
        <div className="hidden items-center gap-7 justify-self-center lg:col-start-2 lg:row-start-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`/#${link.id}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className={`border-b-2 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] ${
                  isActive ? 'border-[#A99BE0]' : `border-transparent ${inactiveLinkClass}`
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Right: Pill Theme Switch + Let's talk */}
        <div className="col-start-3 row-start-1 flex items-center gap-2 justify-self-end sm:gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Dark mode"
            data-theme-toggle=""
            onClick={onToggleTheme}
            className={`theme-switch__track relative inline-flex h-[28px] w-[52px] shrink-0 cursor-pointer items-center rounded-full border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] ${
              isDark
                ? 'border-white/20 bg-[#1C1C26] hover:border-white/35'
                : 'border-black/15 bg-[#E6E6EB] hover:border-black/30'
            }`}
            style={{
              transition: prefersReducedMotion
                ? 'none'
                : 'background-color 300ms ease, border-color 300ms ease',
            }}
          >
            <span
              className={`theme-switch__knob pointer-events-none absolute left-[2px] top-[2px] flex h-[22px] w-[22px] items-center justify-center rounded-full ${
                isDark ? 'bg-[#F2F2F5] text-[#0B0B10]' : 'bg-[#0A0A0A] text-[#FFFFFF]'
              }`}
              style={{
                transform: isDark ? 'translateX(24px)' : 'translateX(0)',
                transition: prefersReducedMotion
                  ? 'none'
                  : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), background-color 300ms ease',
              }}
            >
              {/* Sun icon (active in light mode) */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="theme-switch__icon absolute"
                style={{
                  opacity: isDark ? 0 : 1,
                  transform: isDark ? 'rotate(-90deg) scale(0.5)' : 'rotate(0deg) scale(1)',
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>

              {/* Moon icon (active in dark mode) */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="theme-switch__icon absolute"
                style={{
                  opacity: isDark ? 1 : 0,
                  transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.5)',
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </span>
          </button>

          <a
            href="/#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            className="hidden rounded-full bg-[#A99BE0] px-4 py-1.5 text-xs font-semibold text-[#0B0B10] transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] lg:inline-flex"
          >
            Let&apos;s talk
          </a>
        </div>
      </nav>

      {/* Mobile & Tablet (<1024px) Backdrop + Animated Panel */}
      <div
        aria-hidden={!mobileOpen}
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-[var(--nav-h)] z-[998] bg-black/35 lg:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{
          transition: prefersReducedMotion ? 'none' : 'opacity 220ms ease',
        }}
      />

      <div
        id="mobile-menu"
        aria-hidden={!mobileOpen}
        onClick={(e) => e.stopPropagation()}
        className={`fixed inset-x-0 top-[var(--nav-h)] z-[999] max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto border-b px-5 py-3 shadow-lg lg:hidden ${navBgClass} ${
          mobileOpen ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'
        }`}
        style={{
          transform: mobileOpen ? 'translateY(0)' : 'translateY(-10px)',
          transition: prefersReducedMotion
            ? 'none'
            : 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1), visibility 220ms',
        }}
      >
        <div className="flex flex-col divide-y divide-[var(--hairline)]/40">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`/#${link.id}`}
                tabIndex={mobileOpen ? 0 : -1}
                aria-current={isActive ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className={`flex min-h-[48px] w-full items-center justify-between px-1 text-left text-[15px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] ${
                  isActive ? 'font-semibold text-[#7167C9]' : inactiveLinkClass
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#7167C9]" />
                )}
              </a>
            );
          })}
        </div>
        <div className="pt-3 pb-1">
          <a
            href="/#contact"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#A99BE0] text-[15px] font-semibold text-[#0B0B10] transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0]"
          >
            Let&apos;s talk
          </a>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
