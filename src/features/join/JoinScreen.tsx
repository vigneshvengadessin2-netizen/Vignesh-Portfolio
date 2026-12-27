import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { PixelCard } from '@/components/common/PixelCard';
import { PixelButton } from '@/components/common/PixelButton';
import { ArrowLeft, UserPlus } from 'lucide-react';

export const JoinScreen: React.FC = () => {
  const { code } = useParams<{ code?: string }>();

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full max-w-xl mx-auto py-6">
      <PixelCard borderColor="cyan" className="w-full space-y-6">
        <div className="flex items-center justify-between border-b-2 border-retro-border pb-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-retro-cyan hover:underline font-arcade text-xs">
            <ArrowLeft className="w-4 h-4" />
            BACK
          </Link>
          <div className="font-arcade text-xs text-retro-yellow">
            ROOM: {code ? code.toUpperCase() : 'ENTER CODE'}
          </div>
        </div>

        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-retro-card border-2 border-retro-cyan mb-2">
            <UserPlus className="w-8 h-8 text-retro-cyan" />
          </div>
          <h2 className="font-arcade text-lg sm:text-xl text-white">SELECT YOUR FIGHTER</h2>
          <p className="font-retro text-lg text-retro-muted">
            ENTER YOUR NAME AND CHOOSE YOUR RETRO CHARACTER TO JOIN ROOM {code ? code.toUpperCase() : ''}.
          </p>
        </div>

        <div className="bg-retro-bg p-4 border-2 border-retro-border text-center space-y-3">
          <p className="font-retro text-retro-yellow text-xl">
            [JOIN SCREEN SHELL INITIALIZED - PHASE 2 ACTIVATION READY]
          </p>
          <p className="font-retro text-retro-muted text-base">
            Name Input • 16 Original Pixel Characters • Draw Your Own Doodle • Fan Packs Switch
          </p>
        </div>

        <div className="pt-2">
          <Link to={`/room/${code || 'DEMO1'}`}>
            <PixelButton variant="cyan" size="lg" className="w-full" sound="coin">
              ENTER LOBBY ({code ? code.toUpperCase() : 'DEMO1'})
            </PixelButton>
          </Link>
        </div>
      </PixelCard>
    </div>
  );
};
