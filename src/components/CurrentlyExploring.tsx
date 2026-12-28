import React, { useEffect, useRef, useState } from 'react';

interface CurrentlyExploringProps {
  prefersReducedMotion: boolean;
}

const TOPICS = [
  {
    status: 'Learning',
    title: 'Answer Engine Optimization (AEO)',
    description:
      'Learning how answer engines find, understand and present information, and how content can be structured to support that discovery.',
  },
  {
    status: 'Exploring',
    title: 'Generative Engine Optimization (GEO)',
    description:
      'Exploring how generative AI is changing search and how brands and information appear in AI-generated responses.',
  },
  {
    status: 'Learning',
    title: 'Automation',
    description:
      'Learning to connect tools and create workflows that reduce repetitive tasks and make business processes simpler.',
  },
  {
    status: 'Experimenting',
    title: 'Vibe Coding',
    description:
      'Experimenting with AI-assisted coding and learning to turn ideas into simple, useful digital tools.',
  },
] as const;

export const CurrentlyExploring: React.FC<CurrentlyExploringProps> = ({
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
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="exploring"
      aria-labelledby="exploring-title"
      className="hero-bg relative w-full scroll-mt-[var(--nav-h)] border-t border-[var(--hairline)] px-5 py-12 text-[var(--text-primary)] sm:px-8 lg:px-12 lg:py-[104px]"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-10 max-w-[720px] sm:mb-12">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA]">
            Learning
          </p>
          <h2
            id="exploring-title"
            className="font-display text-[clamp(28px,6.8vw,34px)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] lg:text-[clamp(30px,3.8vw,48px)] lg:leading-[1.1] lg:tracking-[-0.035em]"
          >
            Currently Exploring
          </h2>
          <p className="mt-4 font-normal text-[clamp(16px,4vw,17px)] leading-[1.65] text-[var(--text-secondary)] lg:text-[18px]">
            I&apos;m building my knowledge beyond the SEO work I do today. These are areas I&apos;m
            learning about and experimenting with.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TOPICS.map((topic, idx) => (
            <article
              key={topic.title}
              className="rounded-[18px] border border-[var(--hairline)] bg-[var(--surface)] p-6 transition-colors duration-200 hover:border-[#7167C9]/60"
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(14px)',
                transition: prefersReducedMotion
                  ? 'none'
                  : `opacity 380ms ease-out ${idx * 60}ms, transform 380ms ease-out ${idx * 60}ms`,
              }}
            >
              <h3 className="font-display text-[clamp(18px,4.8vw,22px)] font-bold leading-[1.22] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[24px] sm:leading-[1.2]">
                {topic.title}
              </h3>
              <p className="mt-3 font-normal text-[clamp(15px,3.8vw,16px)] leading-[1.65] text-[var(--text-secondary)] sm:text-[16px]">
                {topic.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CurrentlyExploring;
