import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface FlipGameLogoProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export const FlipGameLogo: React.FC<FlipGameLogoProps> = ({
  size = 'md',
  animated = true,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isAnimated = animated && !shouldReduceMotion;

  const sizeConfig = {
    sm: {
      card: 'w-6 h-8 text-[10px]',
      text: 'text-sm sm:text-base',
      border: 'border-2',
    },
    md: {
      card: 'w-8 h-11 text-xs',
      text: 'text-lg sm:text-2xl',
      border: 'border-2 sm:border-4',
    },
    lg: {
      card: 'w-12 h-16 text-sm',
      text: 'text-2xl sm:text-4xl',
      border: 'border-4',
    },
  }[size];

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 select-none">
      {/* Flipping Pixel Card Icon */}
      <motion.div
        animate={
          isAnimated
            ? {
                rotateY: [0, 180, 360],
              }
            : undefined
        }
        transition={{
          repeat: Infinity,
          repeatDelay: 4,
          duration: 1.2,
          ease: 'easeInOut',
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`
          ${sizeConfig.card} ${sizeConfig.border}
          bg-retro-card border-retro-cyan shadow-retro-sm
          flex items-center justify-center relative overflow-hidden
        `}
      >
        <span className="text-retro-pink font-arcade font-bold">F</span>
        <div className="absolute top-0.5 right-0.5 w-1 h-1 bg-retro-yellow" />
        <div className="absolute bottom-0.5 left-0.5 w-1 h-1 bg-retro-lime" />
      </motion.div>

      {/* Wordmark */}
      <div className="flex flex-col">
        <span
          className={`
            font-arcade ${sizeConfig.text} tracking-tight font-black
            text-transparent bg-clip-text bg-gradient-to-r from-retro-cyan via-white to-retro-pink
            drop-shadow-[2px_2px_0px_#ff2e97]
          `}
        >
          FLIPGAME
        </span>
      </div>
    </div>
  );
};
