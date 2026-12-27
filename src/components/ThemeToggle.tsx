import React, { useId } from 'react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: (buttonEl: HTMLButtonElement) => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, onToggle }) => {
  const maskId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={(e) => onToggle(e.currentTarget)}
      className="group pointer-events-auto relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full p-[7px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-lavender)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
    >
      <span className="sr-only">Toggle dark mode</span>

      {/* 56x30px pill track */}
      <span
        aria-hidden="true"
        className="relative flex h-[30px] w-[56px] items-center rounded-full border border-[var(--hairline)] bg-[var(--toggle-bg)] p-[2px] transition-colors duration-300"
      >
        {/* Sliding circular knob */}
        <span
          className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[var(--toggle-knob)] text-[var(--toggle-icon)] shadow-sm transition-transform duration-[450ms] group-hover:scale-[1.08] group-active:scale-[0.96]"
          style={{
            transform: isDark ? 'translateX(26px)' : 'translateX(0px)',
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          {/* Inline SVG Sun <-> Moon morph */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            <mask id={maskId}>
              <rect x="0" y="0" width="24" height="24" fill="white" />
              <circle
                cx="17"
                cy="7"
                r="6.5"
                fill="black"
                style={{
                  transform: isDark ? 'translate(0px, 0px)' : 'translate(10px, -10px)',
                  transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              />
            </mask>

            {/* Core sun/moon disc */}
            <circle
              cx="12"
              cy="12"
              r={isDark ? 7.5 : 4.8}
              fill="currentColor"
              mask={`url(#${maskId})`}
              style={{
                transition: 'r 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            />

            {/* Sun rays (scale out when switching to dark moon) */}
            <g
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              style={{
                transformOrigin: '12px 12px',
                transform: isDark ? 'scale(0) rotate(45deg)' : 'scale(1) rotate(0deg)',
                opacity: isDark ? 0 : 1,
                transition: 'transform 0.35s ease, opacity 0.25s ease',
              }}
            >
              <line x1="12" y1="2" x2="12" y2="4.2" />
              <line x1="12" y1="19.8" x2="12" y2="22" />
              <line x1="4.93" y1="4.93" x2="6.49" y2="6.49" />
              <line x1="17.51" y1="17.51" x2="19.07" y2="19.07" />
              <line x1="2" y1="12" x2="4.2" y2="12" />
              <line x1="19.8" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="19.07" x2="6.49" y2="17.51" />
              <line x1="17.51" y1="6.49" x2="19.07" y2="4.93" />
            </g>
          </svg>
        </span>
      </span>
    </button>
  );
};
