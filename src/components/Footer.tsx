import React from 'react';
import { ArrowUp, Linkedin, Mail, MapPin } from 'lucide-react';
import {
  EMAIL_ADDRESS,
  EMAIL_MAILTO,
  LINKEDIN_URL,
  handleEmailClick,
} from '../utils/contactLinks';

interface FooterProps {
  prefersReducedMotion: boolean;
  onNavigateSection?: (id: string) => void;
}

const QUICK_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'exploring', label: 'Exploring' },
  { id: 'tools', label: 'Tools' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const;

const FOCUS_AREAS = [
  'SEO & Organic Search',
  'AEO & GEO Learning',
  'Automation Experiments',
  'Vibe Coding',
] as const;

export const Footer: React.FC<FooterProps> = ({ prefersReducedMotion, onNavigateSection }) => {
  const year = new Date().getFullYear();

  const handleNav = (id: string) => {
    if (onNavigateSection) {
      onNavigateSection(id);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <>
      {/* Full-width Charcoal Contact CTA section */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="relative w-full scroll-mt-[var(--nav-h)] bg-[#17171D] px-5 py-20 text-[#F7F6FA] sm:px-8 lg:px-12 lg:py-[104px]"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.10em] text-[#F7F6FA]">
            Contact
          </p>

          <h2
            id="contact-title"
            className="font-display font-bold leading-[1.06] tracking-[-0.04em] text-[#F7F6FA]"
            style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}
          >
            Let&apos;s connect.
          </h2>

          <p className="mt-4 max-w-[54ch] text-[16px] leading-[1.65] text-[#F7F6FA]/85 sm:text-[18px]">
            Have a question, an idea or an interesting problem to work on? Reach out by email or
            connect with me on LinkedIn.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={EMAIL_MAILTO}
              onClick={handleEmailClick}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#6258B5] px-6 text-[15px] font-semibold text-[#F7F6FA] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#51489E] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F6FA]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Email me</span>
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F7F6FA]/30 px-6 text-[15px] font-semibold text-[#F7F6FA] transition-colors duration-200 hover:border-[#F7F6FA] hover:bg-[#F7F6FA]/10 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F6FA]"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              <span>Connect on LinkedIn</span>
            </a>
          </div>
        </div>
      </section>

      {/* 4-column structured dark footer matching reference */}
      <footer className="w-full border-t border-[#F7F6FA]/10 bg-[#17171D] px-5 pb-10 pt-16 text-[#F7F6FA] sm:px-8 lg:px-12">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 md:grid-cols-[1.2fr_0.9fr_1fr_1.2fr] md:gap-0">
          {/* Column 1: Bespoke Geometric VV Monogram + Editorial Wordmark */}
          <div className="flex items-center gap-4 md:pr-8">
            <svg
              width="44"
              height="44"
              viewBox="0 0 44 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              {/* Crisp interlocking geometric VV mark (Modern Lavender + Soft White) */}
              <path
                d="M5 10L16.5 34L22.5 21.5L17 10H5Z"
                fill="#7167C9"
              />
              <path
                d="M20.5 10L27.5 34L39 10H31.5L27.5 22.5L23.5 10H20.5Z"
                fill="#F7F6FA"
              />
              <path
                d="M23.5 10L27.5 22.5L22.5 21.5L17 10H23.5Z"
                fill="#6258B5"
                opacity="0.9"
              />
            </svg>
            <div>
              <p className="font-display text-[17px] font-bold leading-[1.15] tracking-[-0.025em] text-[#F7F6FA]">
                Vignesh
                <br />
                Vengadessin
              </p>
              <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F7F6FA]/60">
                SEO Executive
              </p>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="md:border-l md:border-[#F7F6FA]/12 md:px-8">
            <h3 className="mb-4 font-display text-[15px] font-semibold text-[#F7F6FA]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-[14px]">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(link.id);
                    }}
                    className="text-[#F7F6FA]/75 transition-colors hover:text-[#F7F6FA] focus:outline-none focus-visible:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Focus */}
          <div className="md:border-l md:border-[#F7F6FA]/12 md:px-8">
            <h3 className="mb-4 font-display text-[15px] font-semibold text-[#F7F6FA]">Focus</h3>
            <ul className="space-y-2.5 text-[14px] text-[#F7F6FA]/75">
              {FOCUS_AREAS.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="md:border-l md:border-[#F7F6FA]/12 md:pl-8">
            <h3 className="mb-4 font-display text-[15px] font-semibold text-[#F7F6FA]">Contact</h3>
            <ul className="space-y-3 text-[14px] text-[#F7F6FA]/85">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#A99BE0]" aria-hidden="true" />
                <a
                  href={EMAIL_MAILTO}
                  onClick={handleEmailClick}
                  className="transition-colors hover:text-[#F7F6FA]"
                >
                  {EMAIL_ADDRESS}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Linkedin className="h-4 w-4 shrink-0 text-[#A99BE0]" aria-hidden="true" />
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#F7F6FA]"
                >
                  LinkedIn
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#A99BE0]" aria-hidden="true" />
                <span>Chennai, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mx-auto mt-14 flex w-full max-w-[1200px] items-center justify-between gap-4 border-t border-[#F7F6FA]/10 pt-6 text-[13px] text-[#F7F6FA]/60">
          <span>© {year} Vignesh Vengadessin. All rights reserved.</span>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F6FA]/20 text-[#F7F6FA]/85 transition-colors hover:border-[#A99BE0] hover:text-[#F7F6FA] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BE0]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </>
  );
};

export default Footer;
