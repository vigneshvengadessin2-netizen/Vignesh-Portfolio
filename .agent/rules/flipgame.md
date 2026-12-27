# Permanent Project Rules: FlipGame

## 1. Tech Stack & Architecture (Do Not Deviate)
- **Frontend**: Vite + React 18 + Strict TypeScript (`noImplicitAny`, strict mode, zero `any`).
- **Styling**: Tailwind CSS + custom retro CSS (`src/styles/retro.css`). No arbitrary unstyled components.
- **State Management**: Zustand for client-side state.
- **Animations**: Framer Motion for UI micro-interactions and transitions; respect `prefers-reduced-motion`.
- **Database & Auth**: Supabase Anonymous Auth, Postgres, Realtime (Broadcast + Presence + Postgres Changes), Row Level Security (RLS), Edge Functions (Deno).
- **Game Engines**: `chess.js` for chess. Pure game engines in `/shared/games/` imported identically by client and Edge Functions.
- **Routing**: `react-router-dom`.
- **Testing**: Vitest for pure logic & component unit tests; Playwright for multi-viewport responsive and e2e multiplayer tests.
- **Image Processing**: `sharp` (dev dependency) for the `npm run characters:pixelate` script.
- **Deploy Target**: Netlify (SPA with `/* -> /index.html 200` rewrite in `netlify.toml`) + Supabase.

## 2. Security & Integrity Rules
- **No Secrets in Client Code**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ENABLE_FAN_PACKS`. Never expose the Supabase service role key in frontend code or repository files.
- **All Randomness on Server**: Game seeds, shuffles, dice rolls, secret words, trivia answers, and variant selections MUST happen on the server / Edge Functions. Clients never roll dice or generate random outcomes that affect gameplay.
- **Strict Row Level Security (RLS)**:
  - Users can read a room only if they are members.
  - Users can read ONLY their own `private_state` row (e.g. UNO hands, Liar's Dice, Battleship placements, hidden words).
  - No client direct updates to `rooms.state` or `private_state`. All authoritative mutations go through Edge Functions (`play-move`, `start-game`, `join-room`).
- **Input Sanitization**: Nicknames, guesses, and chat strings must be trimmed, length-bounded (e.g. 2-16 chars for nicknames), and sanitized against HTML/XSS injection.

## 3. Retro Design & Aesthetic Rules
- **Typography**:
  - Headings, buttons, badges, short arcade labels: `Press Start 2P`.
  - Paragraphs, long text, chat bubbles, instructions: `VT323`.
- **Styling Norms**:
  - Chunky 4px solid borders (`border-4`).
  - Hard drop-shadows with 0 blur (`box-shadow: 4px 4px 0px ...` / `shadow-retro`).
  - No rounded corners (`rounded-none`).
  - Neon palette: Deep Navy `#1a1033`, Deep Void `#0d0722`, Neon Pink `#ff2e97`, Neon Cyan `#00f0ff`, Neon Yellow `#ffe600`, Neon Lime `#7cff4f`, Neon Orange `#ff7700`.
- **Visual Micro-interactions**:
  - CRT scanline overlay with togglable flicker (disabled automatically when `prefers-reduced-motion` is active).
  - Tactile button press-down effect (`active:translate-y-1 active:shadow-none`).
  - Blinking retro indicators ("PRESS START", "INSERT COIN", turn indicator arrows).
  - Web Audio API chiptunes for clicks, moves, pings, wins, losses, coin chimes.

## 4. Responsive Design & Accessibility
- **Mobile-First Breakpoints**:
  - Phone: `360x640` and `390x844` (single-column, bottom navigation, sticky thumb-reach actions, 3-column character picker).
  - Tablet: `768x1024` and `820x1180` (two-column split, 4-5 column character picker, portrait/landscape fluidity).
  - Laptop / Desktop: `1280x720`, `1440x900`, `1920x1080` (three-zone layout: players left, board center, chat/reactions right).
- **Sizing & Viewports**:
  - Always use `100dvh` instead of `100vh` to avoid mobile browser address bar jumps.
  - Game boards must scale to `min(100vw, 100dvh)` using CSS grid with `aspect-ratio: 1 / 1`.
  - Minimum tap target: `44x44px`.
  - Zero horizontal scroll (`overflow-x: hidden`).
  - Set `viewport-fit=cover` and handle safe-area insets (`env(safe-area-inset-*)`).
  - Use `touch-action: manipulation` or `touch-action: none` on game canvases to prevent accidental pull-to-refresh or double-tap zoom.
- **Accessibility & Colorblind Safety**:
  - WCAG AA color contrast.
  - Every player color has an accompanying pattern or distinct geometric shape (e.g., triangle, diamond, cross) so games do not rely solely on color.
  - Full keyboard accessibility with focus rings (`focus-visible:ring-2`).

## 5. Reliability & Code Quality
- Strict TypeScript: no `any`, no `ts-ignore` without extraordinary justification.
- Pure game logic in `/shared/games/` with 100% test coverage using Vitest.
- Playwright responsive tests at Phone, Tablet, and Desktop resolutions on every phase.
- Optimistic updates with automatic rollback on server version mismatches.
- Friendly error boundaries: never crash to a white screen; always show a retro arcade retry screen.
