import React from 'react';

export type ConnectionStatus = 'online' | 'connecting' | 'offline';

export interface ConnectionIndicatorProps {
  status?: ConnectionStatus;
  className?: string;
}

export const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({
  status = 'online',
  className = '',
}) => {
  const config = {
    online: {
      color: 'bg-retro-lime',
      text: 'ONLINE',
      border: 'border-retro-lime',
      textColor: 'text-retro-lime',
      blink: false,
    },
    connecting: {
      color: 'bg-retro-yellow',
      text: 'SYNC',
      border: 'border-retro-yellow',
      textColor: 'text-retro-yellow',
      blink: true,
    },
    offline: {
      color: 'bg-retro-red',
      text: 'OFFLINE',
      border: 'border-retro-red',
      textColor: 'text-retro-red',
      blink: true,
    },
  }[status];

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 bg-retro-bg border-2 ${config.border} select-none ${className}`}
      title={`Connection: ${config.text}`}
      role="status"
      aria-label={`Connection status: ${config.text}`}
    >
      <span
        className={`w-2 h-2 ${config.color} ${config.blink ? 'animate-retro-blink' : ''}`}
      />
      <span className={`font-arcade text-[10px] ${config.textColor} tracking-tight`}>
        {config.text}
      </span>
    </div>
  );
};
