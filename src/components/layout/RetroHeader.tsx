import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FlipGameLogo } from '@/components/common/FlipGameLogo';
import { ConnectionIndicator, ConnectionStatus } from '@/components/common/ConnectionIndicator';
import { soundManager } from '@/lib/sound';
import { toggleCrtEffect } from '@/components/common/CrtOverlay';
import { Volume2, VolumeX, Tv } from 'lucide-react';

export interface RetroHeaderProps {
  connectionStatus?: ConnectionStatus;
}

export const RetroHeader: React.FC<RetroHeaderProps> = ({
  connectionStatus = 'online',
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(soundManager.getMuted());
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        const savedCrt = window.localStorage.getItem('flipgame_crt_enabled');
        if (savedCrt !== null) {
          setCrtEnabled(savedCrt === 'true');
        }
      } catch {
        // Safe catch
      }
    }
  }, []);

  const handleToggleSound = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundManager.play('click');
    }
  };

  const handleToggleCrt = () => {
    const next = toggleCrtEffect();
    setCrtEnabled(next);
    soundManager.play('click');
  };

  return (
    <header className="w-full bg-retro-surface border-b-4 border-retro-border px-3 sm:px-6 py-2.5 flex items-center justify-between select-none z-30">
      <Link to="/" className="hover:opacity-90 transition-opacity">
        <FlipGameLogo size="sm" />
      </Link>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Connection status */}
        <ConnectionIndicator status={connectionStatus} />

        {/* CRT toggle */}
        <button
          type="button"
          onClick={handleToggleCrt}
          className={`
            p-1.5 border-2 border-retro-border hover:border-retro-cyan press-down
            ${crtEnabled ? 'bg-retro-card text-retro-cyan' : 'bg-retro-bg text-retro-muted opacity-60'}
          `}
          title={`CRT Effect: ${crtEnabled ? 'ON' : 'OFF'}`}
          aria-label="Toggle CRT Scanline Effect"
        >
          <Tv className="w-4 h-4" />
        </button>

        {/* Audio mute toggle */}
        <button
          type="button"
          onClick={handleToggleSound}
          className={`
            p-1.5 border-2 border-retro-border hover:border-retro-pink press-down
            ${!isMuted ? 'bg-retro-card text-retro-pink' : 'bg-retro-bg text-retro-muted opacity-60'}
          `}
          title={`Sound: ${isMuted ? 'MUTED' : 'UNMUTED'}`}
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
