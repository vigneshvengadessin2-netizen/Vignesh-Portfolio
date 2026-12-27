import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PixelCard } from '@/components/common/PixelCard';
import { PixelButton } from '@/components/common/PixelButton';
import { Copy, Check, ArrowLeft, Users, Gamepad2, Share2 } from 'lucide-react';
import { soundManager } from '@/lib/sound';

export const RoomScreen: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [copied, setCopied] = useState<boolean>(false);

  const roomCode = (code || 'ABCDE').toUpperCase();
  const roomUrl = `${window.location.origin}/join/${roomCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(roomUrl).then(() => {
      setCopied(true);
      soundManager.play('click');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join my FlipGame Room!',
        text: `Play retro games with me in FlipGame! Room code: ${roomCode}`,
        url: roomUrl,
      }).catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="flex flex-col items-center flex-1 w-full max-w-4xl mx-auto py-4 space-y-6">
      {/* Room Header Controls */}
      <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-retro-surface p-4 border-4 border-retro-border">
        <div className="flex items-center gap-3">
          <Link to="/" className="p-2 border-2 border-retro-border hover:border-retro-cyan press-down">
            <ArrowLeft className="w-4 h-4 text-retro-cyan" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-arcade text-xs text-retro-muted">ROOM CODE:</span>
              <span className="font-arcade text-lg sm:text-2xl text-retro-yellow tracking-widest">{roomCode}</span>
            </div>
            <p className="font-retro text-retro-muted text-base">Share with friends to play together</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <PixelButton
            variant="cyan"
            size="sm"
            onClick={handleCopyLink}
            sound="click"
            className="flex-1 sm:flex-none flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-retro-bg" /> : <Copy className="w-4 h-4" />}
            {copied ? 'COPIED!' : 'COPY LINK'}
          </PixelButton>

          <PixelButton
            variant="pink"
            size="sm"
            onClick={handleNativeShare}
            sound="click"
            className="flex-1 sm:flex-none flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            SHARE
          </PixelButton>
        </div>
      </div>

      {/* Lobby Preview Shell */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        {/* Players Column */}
        <PixelCard title="PLAYERS (1/4)" borderColor="cyan" className="md:col-span-1 space-y-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 p-2 bg-retro-card border-2 border-retro-cyan">
              <div className="w-8 h-8 bg-retro-pink border border-white flex items-center justify-center font-arcade text-xs text-white">
                P1
              </div>
              <div className="flex-1">
                <p className="font-arcade text-xs text-white">YOU (HOST)</p>
                <p className="font-retro text-retro-lime text-base">READY</p>
              </div>
            </div>

            <div className="p-3 border-2 border-dashed border-retro-border text-center text-retro-muted font-retro text-lg">
              WAITING FOR PLAYERS...
            </div>
          </div>
        </PixelCard>

        {/* Game Stage Column */}
        <PixelCard title="GAME ARENA" borderColor="pink" className="md:col-span-2 flex flex-col justify-between min-h-[300px]">
          <div className="flex flex-col items-center justify-center flex-1 text-center p-6 space-y-3">
            <Gamepad2 className="w-12 h-12 text-retro-pink animate-pulse" />
            <h3 className="font-arcade text-lg text-white">LOBBY STAGED</h3>
            <p className="font-retro text-xl text-retro-muted max-w-md">
              THE HOST CAN CONFIGURE GAME VARIATIONS OR START THE SURPRISE ME ENGINE ONCE EVERYONE IS READY.
            </p>
          </div>

          <div className="border-t-2 border-retro-border pt-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <span className="font-arcade text-xs text-retro-yellow flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              MIN PLAYERS: 2
            </span>
            <PixelButton variant="yellow" size="md" disabled sound="coin">
              WAITING FOR PLAYERS
            </PixelButton>
          </div>
        </PixelCard>
      </div>
    </div>
  );
};
