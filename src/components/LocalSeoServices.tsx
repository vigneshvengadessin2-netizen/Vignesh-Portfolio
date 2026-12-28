import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  FileCode2,
  LineChart,
  type LucideIcon,
  MapPin,
  SearchCheck,
  Store,
} from 'lucide-react';

interface LocalSeoServicesProps {
  prefersReducedMotion: boolean;
}

interface ServiceItem {
  index: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Local SEO Audit',
    description:
      'Analyse website visibility, Google Business Profile and local search presence to identify technical issues, optimisation gaps and growth opportunities.',
    Icon: SearchCheck,
  },
  {
    index: '02',
    title: 'Local Keyword Research',
    description:
      'Identify location-based keywords, search intent and relevant search terms used by potential customers in your target area.',
    Icon: MapPin,
  },
  {
    index: '03',
    title: 'Google Business Profile Optimisation',
    description:
      'Optimise business information, primary and secondary categories, services, descriptions, photos and profile content to improve local search relevance.',
    Icon: Store,
  },
  {
    index: '04',
    title: 'On-Page Local SEO',
    description:
      'Optimise page titles, meta descriptions, headings, website content and internal links using relevant local keywords and search intent.',
    Icon: FileCode2,
  },
  {
    index: '05',
    title: 'Local Citations',
    description:
      'Build and maintain consistent business information across relevant local directories and platforms to strengthen local search presence.',
    Icon: Building2,
  },
  {
    index: '06',
    title: 'Local SEO Performance Tracking',
    description:
      'Monitor keyword rankings, Google Search Console performance and Google Business Profile insights to measure visibility and identify areas for improvement.',
    Icon: LineChart,
  },
];

export const LocalSeoServices: React.FC<LocalSeoServicesProps> = ({
  prefersReducedMotion,
}) => {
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
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const handleCardAction = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-title"
      className="hero-bg relative w-full scroll-mt-[var(--nav-h)] overflow-x-clip border-t border-[var(--hairline)] px-5 py-12 text-[var(--text-primary)] sm:px-8 lg:px-12 lg:py-[104px]"
    >
      <style>{`
        .service-card-spotlight {
          background: radial-gradient(
            320px circle at var(--mx, 50%) var(--my, 0%),
            rgba(113, 103, 201, 0.12),
            transparent 70%
          );
        }
        @media (prefers-reduced-motion: reduce) {
          .service-card-spotlight {
            display: none;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1200px]">
        {/* Section Header */}
        <div
          className="mb-10 max-w-[700px] sm:mb-14"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(14px)',
            transition: prefersReducedMotion
              ? 'none'
              : 'opacity 400ms ease-out, transform 400ms ease-out',
          }}
        >
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA]">
            Services
          </p>
          <h2
            id="services-title"
            className="font-display text-[clamp(28px,6.8vw,34px)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] lg:text-[clamp(30px,3.8vw,48px)] lg:leading-[1.08] lg:tracking-[-0.035em]"
          >
            Local SEO Services
          </h2>
          <p className="mt-4 max-w-[62ch] font-normal text-[clamp(16px,4vw,17px)] leading-[1.65] text-[var(--text-secondary)] lg:text-[18px]">
            Practical optimisation strategies to improve local search visibility and help
            businesses reach nearby customers.
          </p>
        </div>

        {/* 3-Column Service Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:auto-rows-fr lg:grid-cols-3">
          {SERVICES.map((service, idx) => {
            const Icon = service.Icon;
            return (
              <a
                key={service.title}
                href="/#contact"
                onClick={handleCardAction}
                onMouseMove={handlePointerMove}
                aria-label={service.title}
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] border border-[var(--hairline)] bg-white/70 p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#17171D]/30 hover:bg-white focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258B5] dark:bg-[#1E1E26] dark:hover:border-[#F7F6FA]/30 dark:hover:bg-[#23232D] motion-reduce:transform-none motion-reduce:transition-none sm:p-7"
                style={{
                  opacity: inView ? 1 : 0,
                  transform: inView ? undefined : 'translateY(16px)',
                  transition: prefersReducedMotion
                    ? 'none'
                    : `opacity 420ms ease-out ${idx * 55}ms, transform 420ms ease-out ${idx * 55}ms, border-color 220ms ease, background-color 220ms ease`,
                }}
              >
                {/* Cursor-following subtle spotlight */}
                <div
                  aria-hidden="true"
                  className="service-card-spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
                />

                {/* Subtle neutral expanding top accent line */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-[1.5px] w-10 bg-[#17171D]/20 transition-all duration-300 ease-out group-hover:w-full group-hover:bg-[#17171D]/70 dark:bg-[#F7F6FA]/20 dark:group-hover:bg-[#F7F6FA]/70 motion-reduce:transition-none"
                />

                <div className="relative z-10">
                  {/* Small icon beside heading + Description */}
                  <h3 className="flex items-start gap-2.5 pr-4 font-display text-[clamp(18px,4.5vw,20px)] font-bold leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[21px]">
                    <Icon
                      className="mt-[3px] h-[18px] w-[18px] shrink-0 text-[#6A6973] transition-colors duration-200 group-hover:text-[#17171D] dark:text-[#B8B6C6] dark:group-hover:text-[#F7F6FA]"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>{service.title}</span>
                  </h3>
                  <p className="mt-3 max-w-none text-[15px] font-normal leading-[1.65] text-[var(--text-secondary)] sm:max-w-[34ch]">
                    {service.description}
                  </p>
                </div>

                {/* Large editorial watermark number */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none relative z-10 mt-6 self-end font-display text-[44px] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-[#17171D]/[0.07] transition-colors duration-300 group-hover:text-[#17171D]/15 dark:text-[#F7F6FA]/[0.06] dark:group-hover:text-[#F7F6FA]/15"
                >
                  {service.index}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LocalSeoServices;
