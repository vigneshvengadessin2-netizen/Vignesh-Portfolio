import React from 'react';
import { RetroHeader } from '@/components/layout/RetroHeader';
import { CrtOverlay } from '@/components/common/CrtOverlay';
import { ConnectionStatus } from '@/components/common/ConnectionIndicator';

export interface RetroShellProps {
  children: React.ReactNode;
  connectionStatus?: ConnectionStatus;
}

export const RetroShell: React.FC<RetroShellProps> = ({
  children,
  connectionStatus = 'online',
}) => {
  return (
    <div className="flex flex-col min-h-[100dvh] bg-retro-bg text-white relative overflow-x-hidden">
      {/* CRT Scanline & Flicker overlay */}
      <CrtOverlay />

      {/* Retro Navigation Header */}
      <RetroHeader connectionStatus={connectionStatus} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col w-full max-w-7xl mx-auto p-3 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {children}
      </main>

      {/* Minimal Arcade Footer */}
      <footer className="w-full bg-retro-surface border-t-2 border-retro-border py-2 px-4 text-center select-none text-xs text-retro-muted flex flex-col sm:flex-row items-center justify-between gap-1">
        <span className="font-arcade text-[10px] text-retro-cyan">
          FLIPGAME © 2026 • RETRO MULTIPLAYER LOBBY
        </span>
        <span className="text-retro-muted font-retro text-sm">
          SHARE A ROOM CODE TO PLAY WITH FRIENDS
        </span>
      </footer>
    </div>
  );
};
