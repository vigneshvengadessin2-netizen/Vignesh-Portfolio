import React from 'react';
import {
  Activity,
  BarChart3,
  Bug,
  GitBranch,
  Heart,
  Layers,
  Mail,
  Orbit,
  Search,
  Sparkles,
  SquareKanban,
  Terminal,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

interface ToolItem {
  name: string;
  renderIcon: () => React.ReactNode;
}

interface ToolGroup {
  title: string;
  tools: ToolItem[];
}

const ICON_CLS = 'h-5 w-5 text-[#6258B5] dark:text-[#F7F6FA]';

const TOOL_GROUPS: ToolGroup[] = [
  {
    title: 'SEO & Research',
    tools: [
      { name: 'SEMrush', renderIcon: () => <TrendingUp className={ICON_CLS} strokeWidth={1.75} /> },
      { name: 'Ubersuggest', renderIcon: () => <Search className={ICON_CLS} strokeWidth={1.75} /> },
      { name: 'Screaming Frog', renderIcon: () => <Bug className={ICON_CLS} strokeWidth={1.75} /> },
    ],
  },
  {
    title: 'Analytics & Tracking',
    tools: [
      {
        name: 'Google Analytics 4 (GA4)',
        renderIcon: () => <BarChart3 className={ICON_CLS} strokeWidth={1.75} />,
      },
      {
        name: 'Google Search Console',
        renderIcon: () => <Activity className={ICON_CLS} strokeWidth={1.75} />,
      },
    ],
  },
  {
    title: 'AI & Development',
    tools: [
      {
        name: 'Claude',
        renderIcon: () => (
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#6258B5] dark:text-[#F7F6FA]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" />
          </svg>
        ),
      },
      {
        name: 'Gemini',
        renderIcon: () => (
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#6258B5] dark:text-[#F7F6FA]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3c.6 5.2 3.8 8.4 9 9-5.2.6-8.4 3.8-9 9-.6-5.2-3.8-8.4-9-9 5.2-.6 8.4-3.8 9-9z" />
          </svg>
        ),
      },
      { name: 'Replit', renderIcon: () => <Terminal className={ICON_CLS} strokeWidth={1.75} /> },
      { name: 'Lovable', renderIcon: () => <Heart className={ICON_CLS} strokeWidth={1.75} /> },
      {
        name: 'Google Antigravity',
        renderIcon: () => <Orbit className={ICON_CLS} strokeWidth={1.75} />,
      },
    ],
  },
  {
    title: 'Zoho Ecosystem',
    tools: [
      { name: 'Zoho CRM', renderIcon: () => <Users className={ICON_CLS} strokeWidth={1.75} /> },
      {
        name: 'Zoho Campaigns',
        renderIcon: () => <Mail className={ICON_CLS} strokeWidth={1.75} />,
      },
      {
        name: 'Zoho Projects',
        renderIcon: () => <SquareKanban className={ICON_CLS} strokeWidth={1.75} />,
      },
      {
        name: 'Zoho Marketing Automation',
        renderIcon: () => <Zap className={ICON_CLS} strokeWidth={1.75} />,
      },
      {
        name: 'Zoho Workflows',
        renderIcon: () => <GitBranch className={ICON_CLS} strokeWidth={1.75} />,
      },
    ],
  },
];

export const ToolsIWorkWith: React.FC = () => {
  return (
    <section
      id="tools"
      aria-labelledby="tools-title"
      className="hero-bg relative w-full scroll-mt-[var(--nav-h)] border-t border-[var(--hairline)] px-5 py-12 text-[var(--text-primary)] sm:px-8 lg:px-12 lg:py-[104px]"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-9 max-w-[720px] sm:mb-12">
          <p className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.10em] text-[#6258B5] dark:text-[#F7F6FA]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Toolkit</span>
          </p>
          <h2
            id="tools-title"
            className="font-display text-[clamp(28px,6.8vw,34px)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] lg:text-[clamp(30px,3.8vw,48px)] lg:leading-[1.1] lg:tracking-[-0.035em]"
          >
            Tools I Work With
          </h2>
        </div>

        <div className="space-y-12">
          {TOOL_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mb-5 flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-secondary)]">
                <Sparkles className="h-3.5 w-3.5 text-[#7167C9]" aria-hidden="true" />
                <span>{group.title}</span>
              </h3>

              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {group.tools.map((tool) => (
                  <li
                    key={tool.name}
                    className="group flex min-h-[72px] items-center gap-3.5 rounded-[14px] border border-[var(--hairline)] bg-[var(--surface)] px-4 py-3 transition-colors duration-200 hover:border-[#7167C9]/60"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--tint)] transition-transform duration-200 group-hover:-translate-y-[1px]">
                      {tool.renderIcon()}
                    </span>
                    <span className="text-[14px] font-medium leading-[1.3] text-[var(--text-primary)]">
                      {tool.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToolsIWorkWith;
