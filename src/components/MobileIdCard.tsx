import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO } from '../config/portfolio';

interface MobileIdCardProps {
  prefersReducedMotion: boolean;
  isDark: boolean;
}

export const MobileIdCard: React.FC<MobileIdCardProps> = ({
  prefersReducedMotion,
  isDark,
}) => {
  const [flipped, setFlipped] = useState(false);

  const handleToggle = () => {
    setFlipped((prev) => !prev);
  };

  return (
    <div className="relative flex w-full flex-col items-center justify-center py-1 min-[900px]:hidden">
      {/* Subtle top strap tab + silver ring & clasp matching desktop 3D badge */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mb-2.5 flex flex-col items-center"
      >
        <div
          className="flex h-6 w-8 flex-col items-center justify-end rounded-[10px] border border-white/10 bg-[#141417] pb-1 shadow-sm"
        >
          <span className="h-[1.5px] w-5 rounded-full bg-[#52525E]" />
        </div>
        <svg
          width="24"
          height="22"
          viewBox="0 0 24 22"
          fill="none"
          className="-mt-1 drop-shadow-sm"
        >
          <rect
            x="6.5"
            y="1.5"
            width="11"
            height="8"
            rx="4"
            stroke="#C8CAD2"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="11.5" r="2" stroke="#C8CAD2" strokeWidth="1.5" />
          <path
            d="M12 13.5V19.5"
            stroke="#D8DAE0"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* 3D Flip Perspective Container — proportional to both width & height so it never crowds */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? 'ID card back showing contact details. Tap or press Enter to flip to front.'
            : 'ID card front showing portrait. Tap or press Enter to flip to back.'
        }
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
          }
        }}
        className="relative aspect-[1024/1450] cursor-pointer rounded-[18px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6258B5] focus-visible:ring-offset-4"
        style={{
          width: 'clamp(172px, min(52vw, 31dvh), 232px)',
          perspective: '1100px',
        }}
      >
        <div
          className={`relative h-full w-full ${prefersReducedMotion ? '' : 'mobile-card-float'}`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Dark-mode soft lavender aura */}
          {isDark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-[28px] bg-[#B3B2EE]/15 blur-2xl"
            />
          )}

          <div
            className="relative h-full w-full rounded-[18px]"
            style={{
              transformStyle: 'preserve-3d',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              transition: prefersReducedMotion
                ? 'none'
                : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
          {/* FRONT FACE */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border border-black/10 bg-white p-3.5 text-[#0A0A0A] shadow-[0_18px_40px_rgba(10,10,18,0.16)]"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            {/* Top hole + ID label */}
            <div className="relative flex items-center justify-between">
              <span className="text-[9px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                ID
              </span>
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full border border-[#C8C8D0] bg-[#E0E0E6]"
              />
              <span className="w-3" aria-hidden="true" />
            </div>

            {/* Rounded sky-blue avatar box */}
            <div className="my-2 aspect-square w-full overflow-hidden rounded-[12px] bg-[#DCEBFF]">
              <img
                src="/avatar.png"
                alt={`Portrait of ${PORTFOLIO.name}`}
                width={512}
                height={512}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>

            {/* Name + role + arrow button */}
            <div className="flex items-end justify-between gap-1.5 pt-0.5">
              <div className="min-w-0">
                <p className="truncate font-display text-[10.5px] font-bold leading-tight tracking-[-0.02em] text-[#0A0A0A] min-[375px]:text-[12px]">
                  {PORTFOLIO.name}
                </p>
                <p className="mt-0.5 truncate text-[9.5px] font-medium text-[#6E6E73]">
                  {PORTFOLIO.role} · {PORTFOLIO.city}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] text-white"
              >
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border border-black/10 bg-white p-3.5 text-[#0A0A0A] shadow-[0_18px_40px_rgba(10,10,18,0.16)]"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div>
              <div className="relative flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                  ID
                </span>
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-[#C8C8D0] bg-[#E0E0E6]"
                />
                <span className="w-3" aria-hidden="true" />
              </div>

              <p className="mt-2.5 truncate font-display text-[13px] font-bold leading-tight tracking-[-0.02em] text-[#0A0A0A]">
                {PORTFOLIO.name}
              </p>
              <p className="mt-0.5 text-[9.5px] font-medium text-[#6E6E73]">
                {PORTFOLIO.role} · {PORTFOLIO.city}
              </p>

              <div className="mt-3 space-y-2 border-t border-[#EBEBF0] pt-2">
                <div>
                  <p className="text-[7.5px] font-semibold uppercase tracking-[0.08em] text-[#8E8E93]">
                    ROLE
                  </p>
                  <p className="text-[10.5px] font-semibold text-[#0A0A0A]">{PORTFOLIO.role}</p>
                </div>
                <div className="border-t border-[#EBEBF0] pt-2">
                  <p className="text-[7.5px] font-semibold uppercase tracking-[0.08em] text-[#8E8E93]">
                    EMAIL
                  </p>
                  <a
                    href={PORTFOLIO.mailto}
                    onClick={(e) => e.stopPropagation()}
                    className="block truncate text-[10.5px] font-semibold text-[#0A0A0A] underline decoration-black/25 underline-offset-2 hover:text-[#6258B5]"
                  >
                    {PORTFOLIO.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom QR + Flip back button */}
            <div className="flex items-end justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                <img
                  src="/images/id-qr.png"
                  alt="QR code to connect"
                  width={120}
                  height={120}
                  loading="lazy"
                  className="h-11 w-11 shrink-0 rounded-[4px] object-contain"
                />
                <span className="text-[8.5px] font-medium leading-tight text-[#8E8E93]">
                  Scan to
                  <br />
                  connect
                </span>
              </div>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] text-white"
              >
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileIdCard;
