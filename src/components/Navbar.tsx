import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  isCaseStudy?: boolean;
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
  { id: 'contact', label: 'Contact' },
] as const;

export const Navbar: React.FC<NavbarProps> = ({
  prefersReducedMotion,
  isDark,
  onToggleTheme,
  isCaseStudy = false,
  onNavigateSection,
}) => {
  const [activeId, setActiveId] = useState<string>(isCaseStudy ? 'projects' : 'hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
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
  }, [isCaseStudy]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
        className="mx-auto grid h-full max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-x-6 px-[clamp(16px,4vw,40px)]"
      >
        {/* Left: Brand */}
        <a
          href="/#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          className="justify-self-start whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.02em] transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] max-[420px]:text-[15px]"
        >
          {BRAND_LABEL}
        </a>

        {/* Center: truly centered links */}
        <div className="hidden items-center gap-7 justify-self-center md:flex">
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

        {/* Right: Pill Theme Switch + Let's talk + Mobile Hamburger */}
        <div className="flex items-center gap-3 justify-self-end">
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
            className="hidden rounded-full bg-[#A99BE0] px-4 py-1.5 text-xs font-semibold text-[#0B0B10] transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] md:inline-flex"
          >
            Let&apos;s talk
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A99BE0] ${toggleHoverClass}`}
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile Full-Width Solid Panel */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className={`w-full border-b px-4 py-2 md:hidden ${navBgClass}`}
        >
          <div className="flex flex-col">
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
                  className={`flex h-12 w-full items-center px-2 text-left text-sm font-medium ${
                    isActive ? 'text-[#A99BE0] underline underline-offset-4' : inactiveLinkClass
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="/#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
              className="my-2 flex h-12 w-full items-center justify-center rounded-full bg-[#A99BE0] text-sm font-semibold text-[#0B0B10]"
            >
              Let&apos;s talk
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
