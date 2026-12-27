-- FlipGame Initial Schema & Row Level Security (RLS) Migrations

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL CHECK (char_length(nickname) >= 2 AND char_length(nickname) <= 16),
  avatar_type TEXT NOT NULL CHECK (avatar_type IN ('character', 'doodle')),
  character_id TEXT NULL,
  doodle_avatar TEXT NULL,
  accent TEXT NOT NULL DEFAULT '#00f0ff',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Rooms Table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (char_length(code) = 5),
  host_id UUID NOT NULL,
  game_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'playing', 'finished')),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  seed TEXT NOT NULL DEFAULT '',
  state JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Room Players Table
CREATE TABLE IF NOT EXISTS public.room_players (
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  seat INT NOT NULL DEFAULT 0,
  nickname TEXT NOT NULL CHECK (char_length(nickname) >= 2 AND char_length(nickname) <= 16),
  avatar_type TEXT NOT NULL CHECK (avatar_type IN ('character', 'doodle')),
  character_id TEXT NULL,
  doodle_avatar TEXT NULL,
  accent TEXT NOT NULL DEFAULT '#00f0ff',
  is_ready BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (room_id, user_id)
);

-- Atomic Character Reservation: Unique partial index per room
CREATE UNIQUE INDEX IF NOT EXISTS idx_room_players_unique_character
  ON public.room_players(room_id, character_id)
  WHERE character_id IS NOT NULL;

-- Unique Case-Insensitive Nickname per room
CREATE UNIQUE INDEX IF NOT EXISTS idx_room_players_unique_nickname
  ON public.room_players(room_id, lower(nickname));

-- 4. Private State Table (UNO hands, Liar's Dice, Battleship layouts, Secret words)
CREATE TABLE IF NOT EXISTS public.private_state (
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (room_id, user_id)
);

-- 5. Game Events Table (Move log, chat, reactions)
CREATE TABLE IF NOT EXISTS public.game_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  seq BIGINT NOT NULL,
  user_id UUID NOT NULL,
  type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_game_events_room_seq ON public.game_events(room_id, seq);

-- 6. Content Used Table (Tracks non-repeating trivia/words/prompts per room)
CREATE TABLE IF NOT EXISTS public.content_used (
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  pack TEXT NOT NULL,
  item_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (room_id, pack, item_id)
);

-- 7. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.private_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_used ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies

-- Profiles Policies
CREATE POLICY "Users can read any profile"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Rooms Policies
-- Anyone can read room metadata in lobby mode or if member of the room
CREATE POLICY "Players can read rooms they participate in or join"
  ON public.rooms FOR SELECT
  USING (
    status = 'lobby' OR
    EXISTS (
      SELECT 1 FROM public.room_players rp
      WHERE rp.room_id = id AND rp.user_id = auth.uid()
    )
  );

-- No client direct UPDATE/DELETE to rooms (must use Edge Functions / Service Role)

-- Room Players Policies
CREATE POLICY "Players can read all members of their room"
  ON public.room_players FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.room_players rp
      WHERE rp.room_id = room_players.room_id AND rp.user_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM public.rooms r
      WHERE r.id = room_players.room_id AND r.status = 'lobby'
    )
  );

-- Private State Policies: STRICT PRIVACY! Only the owner can select their own private state
CREATE POLICY "Users can only read their own private state"
  ON public.private_state FOR SELECT
  USING (auth.uid() = user_id);

-- Game Events Policies
CREATE POLICY "Room members can read events"
  ON public.game_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.room_players rp
      WHERE rp.room_id = game_events.room_id AND rp.user_id = auth.uid()
    )
  );

-- Content Used Policies
CREATE POLICY "Room members can read content used"
  ON public.content_used FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.room_players rp
      WHERE rp.room_id = content_used.room_id AND rp.user_id = auth.uid()
    )
  );

-- 9. Enable Realtime Publications
ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_players;
