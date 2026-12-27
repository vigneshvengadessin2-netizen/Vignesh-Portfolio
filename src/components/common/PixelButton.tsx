import React from 'react';
import { soundManager, SoundEffect } from '@/lib/sound';

export interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'pink' | 'cyan' | 'yellow' | 'lime' | 'dark' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  sound?: SoundEffect | null;
  blinking?: boolean;
  children: React.ReactNode;
}

export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = 'cyan',
  size = 'md',
  sound = 'click',
  blinking = false,
  className = '',
  disabled = false,
  onClick,
  children,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (sound) {
      soundManager.play(sound);
    }
    onClick?.(e);
  };

  const variantStyles = {
    pink: 'bg-retro-pink text-white border-white hover:bg-pink-600 shadow-retro-sm',
    cyan: 'bg-retro-cyan text-retro-bg border-white hover:bg-cyan-300 shadow-retro-sm',
    yellow: 'bg-retro-yellow text-retro-bg border-white hover:bg-yellow-300 shadow-retro-sm',
    lime: 'bg-retro-lime text-retro-bg border-white hover:bg-lime-300 shadow-retro-sm',
    purple: 'bg-retro-purple text-white border-white hover:bg-purple-600 shadow-retro-sm',
    dark: 'bg-retro-surface text-white border-retro-border hover:border-retro-cyan shadow-retro-sm',
  }[variant];

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs font-arcade min-h-[36px]',
    md: 'px-4 py-2.5 text-sm font-arcade min-h-[44px]',
    lg: 'px-6 py-3.5 text-base font-arcade min-h-[52px]',
  }[size];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`
        relative inline-flex items-center justify-center
        border-4 border-solid rounded-none select-none
        press-down focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retro-cyan
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none
        ${variantStyles}
        ${sizeStyles}
        ${blinking ? 'animate-retro-blink' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};
