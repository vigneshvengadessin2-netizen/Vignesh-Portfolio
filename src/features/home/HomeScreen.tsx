import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PixelButton } from '@/components/common/PixelButton';
import { PixelCard } from '@/components/common/PixelCard';
import { FlipGameLogo } from '@/components/common/FlipGameLogo';
import { soundManager } from '@/lib/sound';
import { Sparkles, Users, ArrowRight, Dices, Gamepad2, Trophy } from 'lucide-react';

interface GamePreview {
  id: string;
  name: string;
  category: 'board' | 'card-dice' | 'party-word';
  players: string;
  badge?: string;
  description: string;
  accent: 'cyan' | 'pink' | 'yellow' | 'lime' | 'purple';
}

const PREVIEW_GAMES: GamePreview[] = [
  {
    id: 'memory',
    name: 'Memory Match',
    category: 'board',
    players: '2-4P',
    badge: 'FLAGSHIP',
    description: 'Flip retro pixel cards. Matches score points and grant bonus turns with 8 twists.',
    accent: 'pink',
  },
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    category: 'board',
    players: '2P',
    description: 'Classic 3x3 to 5x5 grid, Ultimate mode, and Misere twists.',
    accent: 'cyan',
  },
  {
    id: 'connectfour',
    name: 'Connect Four',
    category: 'board',
    players: '2P',
    description: 'Falling discs with obstacle tiles and power disc drops.',
    accent: 'yellow',
  },
  {
    id: 'chess',
    name: 'Chess',
    category: 'board',
    players: '2P',
    description: 'Legal-move highlights, Chess960, and optional retro chess clocks.',
    accent: 'lime',
  },
  {
    id: 'dotsandboxes',
    name: 'Dots & Boxes',
    category: 'board',
    players: '2-4P',
    description: 'Territory capturing with neon fill animations and bonus boxes.',
    accent: 'purple',
  },
  {
    id: 'battleship',
    name: 'Battleship',
    category: 'board',
    players: '2P',
    description: 'Secret radar pings and pixel explosions on an 8x8 or 10x10 ocean.',
    accent: 'cyan',
  },
  {
    id: 'uno',
    name: 'UNO',
    category: 'card-dice',
    players: '2-4P',
    description: 'Wilds, stacking draw cards, 7-0 swaps, and colorblind-safe suits.',
    accent: 'pink',
  },
  {
    id: 'ludo',
    name: 'Ludo',
    category: 'card-dice',
    players: '2-4P',
    description: '4-token race with server-verified dice and character portrait tokens.',
    accent: 'yellow',
  },
  {
    id: 'liarsdice',
    name: "Liar's Dice",
    category: 'card-dice',
    players: '2-4P',
    description: 'Secret dice cups, escalating bids, and high-stakes bluffing.',
    accent: 'lime',
  },
  {
    id: 'drawing',
    name: 'Guess the Drawing',
    category: 'party-word',
    players: '2-4P',
    description: 'Real-time pixel sketching with secret words and live stroke broadcasts.',
    accent: 'purple',
  },
  {
    id: 'trivia',
    name: 'Trivia Showdown',
    category: 'party-word',
    players: '2-4P',
    description: '500+ curated retro questions with speed bonuses and 50/50 power-ups.',
    accent: 'cyan',
  },
  {
    id: 'wordle',
    name: 'Wordle Battle',
    category: 'party-word',
    players: '2-4P',
    description: 'Simultaneous word solving with live opponent colored tile progress.',
    accent: 'lime',
  },
];

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'board' | 'card-dice' | 'party-word'>('all');
  const [joinError, setJoinError] = useState<string>('');

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length !== 5) {
      setJoinError('Room code must be 5 characters');
      soundManager.play('wrong');
      return;
    }
    setJoinError('');
    soundManager.play('coin');
    navigate(`/join/${cleanCode}`);
  };

  const handleCreateRoom = (gameId: string = 'memory') => {
    soundManager.play('coin');
    // Generates 5-character room code excluding confusing characters (O, 0, I, 1)
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    navigate(`/room/${code}?create=true&game=${gameId}`);
  };

  const filteredGames = selectedCategory === 'all'
    ? PREVIEW_GAMES
    : PREVIEW_GAMES.filter((g) => g.category === selectedCategory);

  return (
    <div className="flex flex-col gap-6 sm:gap-8 items-center w-full">
      {/* Hero Arcade Banner */}
      <div className="flex flex-col items-center text-center max-w-2xl px-2 pt-2 sm:pt-4">
        <FlipGameLogo size="lg" />
        <p className="font-retro text-xl sm:text-2xl text-retro-muted mt-3 max-w-xl">
          RETRO ONLINE MULTIPLAYER ARCADE. NO SIGNUP REQUIRED.
          PICK A CHARACTER, SHARE A 5-LETTER CODE, AND PLAY!
        </p>
      </div>

      {/* Main Action Modules: Join & Quick Play */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full max-w-4xl">
        {/* Join by Code Card */}
        <PixelCard title="JOIN A GAME" borderColor="cyan" className="flex flex-col justify-between">
          <form onSubmit={handleJoinByCode} className="space-y-4">
            <p className="text-retro-muted font-retro text-lg">
              Have a 5-letter code from a friend? Enter it below:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={5}
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  setJoinError('');
                }}
                placeholder="ABCDE"
                className="w-full bg-retro-bg border-4 border-retro-border focus:border-retro-cyan px-3 py-2 font-arcade text-center tracking-widest text-lg sm:text-xl uppercase text-white outline-none"
              />
              <PixelButton
                type="submit"
                variant="cyan"
                size="md"
                className="shrink-0"
              >
                JOIN
              </PixelButton>
            </div>
            {joinError && (
              <p className="font-retro text-retro-red text-base">{joinError}</p>
            )}
          </form>
        </PixelCard>

        {/* Create Room Quick Action Card */}
        <PixelCard title="START NEW LOBBY" borderColor="pink" className="flex flex-col justify-between">
          <div className="space-y-2">
            <p className="text-retro-muted font-retro text-lg">
              Host a new room instantly with seeded variety mode:
            </p>
            <div className="flex items-center gap-2 text-retro-yellow font-arcade text-xs">
              <Sparkles className="w-4 h-4 text-retro-yellow" />
              <span>SURPRISE ME VARIETY ENGINE READY</span>
            </div>
          </div>

          <div className="pt-4">
            <PixelButton
              variant="pink"
              size="lg"
              onClick={() => handleCreateRoom('memory')}
              sound="coin"
              blinking={true}
              className="w-full"
            >
              CREATE ROOM
            </PixelButton>
          </div>
        </PixelCard>
      </div>

      {/* Arcade Game Picker Section */}
      <section className="w-full max-w-6xl mt-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b-4 border-retro-border pb-3">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-retro-cyan" />
            <h2 className="font-arcade text-base sm:text-xl text-white">ARCADE GAMES</h2>
            <span className="text-xs bg-retro-card text-retro-cyan px-2 py-0.5 border border-retro-cyan font-arcade">
              15 GAMES
            </span>
          </div>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {(['all', 'board', 'card-dice', 'party-word'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  soundManager.play('click');
                }}
                className={`
                  px-2.5 py-1 text-xs font-arcade border-2 press-down
                  ${
                    selectedCategory === cat
                      ? 'bg-retro-cyan text-retro-bg border-white shadow-retro-sm'
                      : 'bg-retro-surface text-retro-muted border-retro-border hover:border-retro-cyan'
                  }
                `}
              >
                {cat === 'all' ? 'ALL' : cat === 'board' ? 'BOARD' : cat === 'card-dice' ? 'CARD & DICE' : 'PARTY'}
              </button>
            ))}
          </div>
        </div>

        {/* Game Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGames.map((game) => (
            <PixelCard
              key={game.id}
              borderColor={game.accent}
              title={game.name}
              badge={game.badge}
              className="flex flex-col justify-between hover:border-white transition-colors"
            >
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-3 text-xs text-retro-muted font-arcade">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-retro-cyan" />
                    {game.players}
                  </span>
                  <span className="flex items-center gap-1 text-retro-yellow">
                    <Dices className="w-3.5 h-3.5" />
                    SEEDED
                  </span>
                </div>
                <p className="text-retro-muted font-retro text-lg line-clamp-2">
                  {game.description}
                </p>
              </div>

              <div className="pt-2 border-t-2 border-retro-border flex items-center justify-between">
                <span className="font-arcade text-[10px] text-retro-lime flex items-center gap-1">
                  <Trophy className="w-3 h-3" />
                  RANKED & CASUAL
                </span>
                <PixelButton
                  variant={game.accent}
                  size="sm"
                  onClick={() => handleCreateRoom(game.id)}
                  sound="coin"
                  className="flex items-center gap-1 text-[10px]"
                >
                  PLAY
                  <ArrowRight className="w-3 h-3" />
                </PixelButton>
              </div>
            </PixelCard>
          ))}
        </div>
      </section>
    </div>
  );
};
