import React, { useEffect, useRef, useState } from 'react';

interface AboutSectionProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
}

const ABOUT_PARAGRAPHS = [
  "I'm Vignesh, a former Business Intern at Zoho and currently an SEO Executive with 8 months of experience. I also work on freelance Local SEO projects, helping businesses improve their local search visibility and achieve results.",
  "I'm interested in organic search, website visibility and how people discover information online. I'm continuously improving my SEO knowledge and have recently started learning about Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO).",
  "Beyond SEO, I explore automation and vibe coding to solve business problems, simplify repetitive tasks and improve efficiency. I've also worked on solutions that reduce manual effort, save time and help businesses operate more efficiently.",
  'I hold a B.Com in Corporate Secretaryship from Loyola College, Chennai.',
];

export const AboutSection: React.FC<AboutSectionProps> = ({ prefersReducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setInView(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-title"
      className="hero-bg relative flex w-full scroll-mt-[var(--nav-h)] items-center overflow-x-clip border-t border-[var(--hairline)] px-5 py-12 sm:px-8 lg:min-h-[100svh] lg:px-12 lg:py-16 xl:py-24"
    >
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        {/* Left column: Story copy from content.md (full mobile/tablet width; capped cleanly on desktop to stay clear of the swinging 3D ID card) */}
        <div
          className="w-full max-w-none text-left lg:max-w-[440px] xl:max-w-[540px]"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(16px)',
            transition: prefersReducedMotion
              ? 'none'
              : 'opacity 400ms ease-out, transform 400ms ease-out',
          }}
        >
          <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA] lg:mb-3">
            Story
          </p>

          <h2
            id="about-title"
            className="mb-5 font-display text-[clamp(28px,6.8vw,34px)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] lg:mb-7 lg:text-[clamp(30px,3.8vw,48px)] lg:leading-[1.1] lg:tracking-[-0.035em]"
          >
            About Me
          </h2>

          <div className="w-full max-w-none space-y-4 text-left font-normal tracking-normal text-[clamp(16px,4vw,17px)] leading-[1.65] text-[var(--text-secondary)] lg:max-w-[70ch] lg:space-y-5 lg:text-[18px] lg:leading-[1.7]">
            {ABOUT_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-start sm:gap-4">
            <a
              href="/#projects"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('projects');
                if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
              }}
              className="inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center rounded-full bg-[#6258B5] px-6 text-[15px] font-semibold text-[#F7F6FA] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#51489E] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258B5] sm:w-auto sm:max-w-none"
            >
              View my projects
            </a>
            <a
              href="/#contact"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('contact');
                if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
              }}
              className="inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center rounded-full border border-[var(--hairline)] px-6 text-[15px] font-semibold text-[var(--text-primary)] transition-colors duration-200 hover:border-[#6258B5] hover:text-[#6258B5] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258B5] dark:hover:text-[#F7F6FA] sm:w-auto sm:max-w-none"
            >
              Get in touch
            </a>
          </div>
        </div>

        {/* Right column (~40%, desktop >=1024px only): Reserved space for the persistent 3D lanyard ID card */}
        <div aria-hidden="true" className="hidden w-full lg:block lg:h-[70svh]" />
      </div>
    </section>
  );
};

export default AboutSection;
