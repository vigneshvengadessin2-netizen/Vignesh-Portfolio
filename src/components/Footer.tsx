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
  { id: 'blog', label: 'Blog' },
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
        className="relative w-full scroll-mt-[var(--nav-h)] bg-[#17171D] px-5 py-12 text-[#F7F6FA] sm:px-8 lg:px-12 lg:py-[104px]"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.10em] text-[#F7F6FA]">
            Contact
          </p>

          <h2
            id="contact-title"
            className="font-display text-[clamp(28px,7.2vw,40px)] font-bold leading-[1.08] tracking-[-0.035em] text-[#F7F6FA] lg:text-[clamp(32px,5vw,56px)] lg:leading-[1.06] lg:tracking-[-0.04em]"
          >
            Let&apos;s connect.
          </h2>

          <p className="mt-4 max-w-[54ch] font-normal text-[clamp(16px,4vw,17px)] leading-[1.65] text-[#F7F6FA]/85 lg:text-[18px]">
            Have a question, an idea or an interesting problem to work on? Reach out by email or
            connect with me on LinkedIn.
          </p>

          <div className="mt-7 flex w-full flex-col items-center gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-start sm:gap-4">
            <a
              href={EMAIL_MAILTO}
              onClick={handleEmailClick}
              className="inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center gap-2 rounded-full bg-[#6258B5] px-6 text-[15px] font-semibold text-[#F7F6FA] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#51489E] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F6FA] sm:w-auto sm:max-w-none"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Email me</span>
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center gap-2 rounded-full border border-[#F7F6FA]/30 px-6 text-[15px] font-semibold text-[#F7F6FA] transition-colors duration-200 hover:border-[#F7F6FA] hover:bg-[#F7F6FA]/10 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F6FA] sm:w-auto sm:max-w-none"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              <span>Connect on LinkedIn</span>
            </a>
          </div>
        </div>
      </section>

      {/* 4-column structured dark footer (compact 2-column grid on mobile, exact 4-column on md+) */}
      <footer className="w-full border-t border-[#F7F6FA]/10 bg-[#17171D] px-5 pb-8 pt-10 text-[#F7F6FA] sm:px-8 md:pb-10 md:pt-16 lg:px-12">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-[1.2fr_0.9fr_1fr_1.2fr] md:gap-0">
          {/* Column 1: Bespoke Geometric VV Monogram + Editorial Wordmark */}
          <div className="col-span-2 flex items-center gap-3.5 border-b border-[#F7F6FA]/10 pb-6 md:col-span-1 md:gap-4 md:border-b-0 md:pb-0 md:pr-8">
            <svg
              width="42"
              height="42"
              viewBox="0 0 44 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0 md:h-[44px] md:w-[44px]"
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
          <div className="min-w-0 md:border-l md:border-[#F7F6FA]/12 md:px-8">
            <h3 className="mb-3 font-display text-[14px] font-semibold text-[#F7F6FA] md:mb-4 md:text-[15px]">
              Quick Links
            </h3>
            <ul className="space-y-2 text-[13.5px] md:space-y-2.5 md:text-[14px]">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(link.id);
                    }}
                    className="inline-block py-0.5 text-[#F7F6FA]/75 transition-colors hover:text-[#F7F6FA] focus:outline-none focus-visible:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Focus */}
          <div className="min-w-0 border-l border-[#F7F6FA]/10 pl-4 md:border-[#F7F6FA]/12 md:px-8">
            <h3 className="mb-3 font-display text-[14px] font-semibold text-[#F7F6FA] md:mb-4 md:text-[15px]">
              Focus
            </h3>
            <ul className="space-y-2 text-[13.5px] leading-[1.45] text-[#F7F6FA]/75 md:space-y-2.5 md:text-[14px]">
              {FOCUS_AREAS.map((area) => (
                <li key={area} className="py-0.5">
                  {area}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="col-span-2 border-t border-[#F7F6FA]/10 pt-6 md:col-span-1 md:border-l md:border-t-0 md:border-[#F7F6FA]/12 md:pl-8 md:pt-0">
            <h3 className="mb-3.5 font-display text-[14px] font-semibold text-[#F7F6FA] md:mb-4 md:text-[15px]">
              Contact
            </h3>
            <ul className="space-y-3 text-[14px] text-[#F7F6FA]/85">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#A99BE0]" aria-hidden="true" />
                <a
                  href={EMAIL_MAILTO}
                  onClick={handleEmailClick}
                  className="break-all transition-colors hover:text-[#F7F6FA]"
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
        <div className="mx-auto mt-8 flex w-full max-w-[1200px] items-center justify-between gap-4 border-t border-[#F7F6FA]/10 pt-5 text-[12.5px] text-[#F7F6FA]/60 md:mt-14 md:pt-6 md:text-[13px]">
          <span>© {year} Vignesh Vengadessin. All rights reserved.</span>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F7F6FA]/20 text-[#F7F6FA]/85 transition-colors hover:border-[#A99BE0] hover:text-[#F7F6FA] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BE0] sm:h-9 sm:w-9"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </>
  );
};

export default Footer;
