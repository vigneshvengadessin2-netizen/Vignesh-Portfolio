import React from 'react';

export interface PixelCardProps {
  title?: string;
  badge?: string;
  borderColor?: 'cyan' | 'pink' | 'yellow' | 'lime' | 'purple' | 'default';
  children: React.ReactNode;
  className?: string;
}

export const PixelCard: React.FC<PixelCardProps> = ({
  title,
  badge,
  borderColor = 'default',
  children,
  className = '',
}) => {
  const borderStyles = {
    default: 'border-retro-border',
    cyan: 'border-retro-cyan',
    pink: 'border-retro-pink',
    yellow: 'border-retro-yellow',
    lime: 'border-retro-lime',
    purple: 'border-retro-purple',
  }[borderColor];

  return (
    <div
      className={`
        bg-retro-surface border-4 rounded-none shadow-retro p-4 sm:p-5
        ${borderStyles}
        ${className}
      `}
    >
      {(title || badge) && (
        <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-retro-border">
          {title && <h3 className="font-arcade text-xs sm:text-sm text-retro-cyan tracking-wider">{title}</h3>}
          {badge && (
            <span className="font-arcade text-[10px] bg-retro-card text-retro-yellow px-2 py-0.5 border border-retro-yellow">
              {badge}
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
