# 🐍 SNAKE.exe — Gen Z Snake, Rebuilt

## 🚀 Overview

SNAKE.exe is a fully playable, mobile-first reimagining of classic Snake built for the modern web. It is not a mockup or concept page — every system works end-to-end: a real canvas game loop, adaptive difficulty, collectible power-ups, 15 unlockable skins, 8 switchable UI themes, local persistence, achievements, stats, commentary, and a seeded local leaderboard.

Everything is stored in the browser via `localStorage`, so a returning player keeps their profile, high score, unlocked achievements, and history. No backend is required to play, but the architecture is clean enough to drop in a cloud backend later without rewriting the UI.

## 🎯 Why SNAKE.exe?

Most browser Snake demos:

- Are one-screen prototypes with no persistence
- Use a single fixed speed and no real difficulty curve
- Ship with placeholder buttons and nonfunctional menus
- Look identical on every device and ignore mobile controls
- Have no personality beyond "you died, try again"

SNAKE.exe solves this by treating Snake like a real game product:

- **Playable first** — responsive canvas board, robust grid engine, keyboard + swipe + d-pad controls
- **Personalized** — player profile, adaptive recommendations, contextual Gen Z commentary that uses the player's name
- **Persistent** — full save state in `localStorage`, versioned and merge-safe
- **Polished** — themes, skins, particles, haptics, sound effects, reduced-motion support, and glass-morphism UI

> "Snake is simple. Making it feel alive is the hard part."

## 🧠 Capabilities

### Core gameplay
- Real 21×21 canvas Snake with requestAnimationFrame interpolation
- Progressive speed within runs, wall/self collision, food spawning, growth
- Pause/resume/restart, visibility/blur auto-pause
- Score, high score, current speed, snake length, and run duration

### Controls
- Desktop: Arrow keys + WASD, prevent immediate reverse
- Mobile: swipe gestures + thumb-friendly on-screen d-pad
- Focus states and keyboard navigation throughout the app

### Difficulty
- Manual overrides: Chill / Normal / Fast / Insane
- Intelligent recommendation engine based on game count, recent average, high score, survival time, and performance trend
- Explains *why* it chose the recommendation and roasts you gently

### Collectibles
- Normal food, bonus food, multiplier, and slow-down items
- Clearly distinct visuals and particle feedback
- Effects are simple, functional, and communicated in the HUD

### Cosmetics
- 15 selectable snake skins: Classic Green, Neon, Fire, Ice, Galaxy, Cyberpunk, Toxic, Rainbow, Lava, Chrome, Pixel, Emoji/Meme, Glitch, Golden, Holographic
- 8 complete UI themes: Neon Cyber, Minimal, Dark, Y2K, Arcade, Brainrot, Cosmic, Toxic
- Themes apply to menus, cards, board, controls, score, game-over, and notifications

### Commentary engine
- Categorized, anti-repetitive phrases for: first game, early death, average run, high score, personal best, huge improvement, long survival, high speed, losing streak, returning player
- Mentions player name where appropriate
- Safe, playful Gen Z humor — no hateful, explicit, or abusive language

### Stats & achievements
- Stats page: games played, highest/average score, best survival, longest snake, top speed, total food, recent history, PB rate
- 8 persisted achievements with realistic unlock criteria and toast notifications
- Lightweight history chart

### Leaderboard
- Local-first seeded leaderboard with Global / Local / Daily / Weekly / All-time scopes
- Deterministic fake competitors merged with real player records
- Highlights the player, shows rank, and reacts to placement
- Cloud-backend migration seam is documented but not required

### Settings
- Sound and music toggles (WebAudio, no external assets)
- Haptics when supported
- Theme, skin, starting difficulty, control preference
- Player name editing with validation
- Reduced motion toggle
- Reset stats and reset customization with confirmation

## 🏗 System Architecture

```text
                         localStorage (the only data store)
                              ▲
                              │  versioned save blob
                   src/game/storage.ts
                              │  SaveData
                   src/game/store.tsx
                              │  React context + state
                              ▼
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   src/game/engine.ts   src/game/commentary.ts  src/game/achievements.ts
        │                     │                     │
        ▼                     ▼                     ▼
   Canvas game loop      Run categorization    Unlock evaluation
   (SnakeGame.tsx)       + phrase selection    + toast rewards
        │
        ▼
   src/game/difficulty.ts
   Adaptive recommendation
   + speed progression
```

```text
User → Onboarding → Home Dashboard → /play /skins /themes /stats /achievements /leaderboard /settings
                          │
                          ▼
              Theme/skin tokens via CSS variables (src/styles.css)
                          │
                          ▼
              AppShell + shared layout (src/components/game/AppShell.tsx)
```

Every route renders the same design-token-driven components, so adding a new theme or skin never forks the UI.

## ⚙ Project Structure

```text
SNAKE.exe/
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── game/
│   │   │   ├── AppShell.tsx        # shared layout + navigation
│   │   │   ├── Backdrop.tsx        # animated theme-aware background
│   │   │   ├── Onboarding.tsx      # name onboarding
│   │   │   └── SnakeGame.tsx       # canvas game component
│   │   └── ui/                     # shadcn/ui primitives
│   ├── game/                       # all game logic, no UI
│   │   ├── achievements.ts         # 8 achievement definitions + evaluator
│   │   ├── audio.ts                # WebAudio SFX/music + haptics
│   │   ├── commentary.ts           # categorized phrase engine
│   │   ├── difficulty.ts           # difficulty defs + adaptive recommender
│   │   ├── engine.ts               # grid snake engine + collectibles
│   │   ├── leaderboard.ts          # seeded local leaderboard
│   │   ├── skins.ts                # 15 skin definitions
│   │   ├── stats.ts                # summary calculations
│   │   ├── storage.ts              # localStorage persistence
│   │   ├── store.tsx               # React game store
│   │   ├── themes.ts               # 8 theme definitions
│   │   └── types.ts                # shared TypeScript schema
│   ├── routes/                     # TanStack Router file-based routes
│   │   ├── __root.tsx              # root layout, providers, meta
│   │   ├── index.tsx               # home dashboard
│   │   ├── play.tsx                # gameplay + game-over screen
│   │   ├── skins.tsx               # skin selection
│   │   ├── themes.tsx              # theme selection
│   │   ├── stats.tsx               # stats page
│   │   ├── achievements.tsx        # achievements page
│   │   ├── leaderboard.tsx         # leaderboard page
│   │   └── settings.tsx            # settings page
│   ├── router.tsx                  # TanStack Router instance
│   ├── start.ts                    # TanStack Start entry
│   ├── server.ts                   # server entry
│   ├── styles.css                  # theme tokens + glass/neon utilities
│   └── lib/                        # utilities + error reporting
├── package.json
├── tsconfig.json
├── vite.config.ts
├── components.json                 # shadcn/ui config
└── README.md                       # you are here
```

## 🛠 How It Works

### 1️⃣ Persistence layer (`src/game/storage.ts`)
- Stores a versioned `snakegz.save.v1` blob in `localStorage`
- Merges defaults on load so new fields do not corrupt old saves
- Tolerates storage failures and quota errors gracefully
- `clearSave()` / `emptySave()` / `loadSave()` / `persistSave()` are the only touchpoints

### 2️⃣ Game engine (`src/game/engine.ts`)
- 21×21 grid; snake is a queue of grid cells
- Queued direction changes prevent rapid reverse inputs
- Food and special items spawn on empty cells with weighted probabilities
- Progressive speed increases as the snake grows
- Special items expire after a short window so the board stays dynamic

### 3️⃣ Canvas renderer (`src/components/game/SnakeGame.tsx`)
- `requestAnimationFrame`-driven interpolation between grid ticks
- Theme-aware colors pulled from CSS variables
- Skin rendering uses palette interpolation + glow/style traits
- Particles and floating score popups on collection
- Keyboard, swipe, and d-pad event handlers

### 4️⃣ Difficulty recommendation (`src/game/difficulty.ts`)
- Analyzes history: games count, recent average, best score, longest survival, trend
- Picks a starting difficulty and explains the reasoning
- Manual override is respected; auto mode updates the recommendation after every run

### 5️⃣ Commentary engine (`src/game/commentary.ts`)
- Categorizes each run based on score, PB, survival, improvement, streak, etc.
- Picks a phrase from the matching category while avoiding recently used phrases
- Personalizes output with the player's name

### 6️⃣ Achievements (`src/game/achievements.ts`)
- Each achievement defines a predicate over `{ history, latest, totalFood, best }`
- Unlocks are persisted and announced with sonner toasts + unlock sound

### 7️⃣ Leaderboard (`src/game/leaderboard.ts`)
- Generates deterministic seeded competitors for each scope
- Merges real player records from local history
- Highlights the player and computes rank reactions

## 🎮 Example Experience

- First launch → animated onboarding asks for your name
- Home → profile card, high score, adaptive difficulty roast, big Play button
- Play → responsive canvas, HUD, collectibles, pause, game-over screen
- Game over → final score, PB celebration, length, duration, commentary, Play Again
- Skins → 15 cards with live preview, click to equip
- Themes → 8 cards, click to switch the entire app
- Stats → cards + recent history chart
- Achievements → locked/unlocked grid with hints
- Leaderboard → tabs with seeded rankings, you highlighted
- Settings → name, difficulty, controls, sound, music, haptics, reduced motion, reset

## 🧰 Tech Stack

- **Framework:** TanStack Start v1 + React 19 + TypeScript
- **Router:** TanStack Router (file-based)
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **State:** React Context + `useState` + `useCallback`/`useMemo`
- **Persistence:** `localStorage`
- **Audio:** WebAudio API (no external assets)
- **Haptics:** `navigator.vibrate`
- **Icons:** Lucide React
- **Toasts:** Sonner
- **Build:** Vite 7

## ▶ How to Run Locally

```sh
# 1. Install dependencies
bun install
# or: npm install

# 2. Start the dev server
bun run dev
# or: npm run dev

# 3. Open the app
open http://localhost:8080
```

No API keys, no database setup, no data ingestion. The game is fully self-contained in the browser.

## 🧪 Running the Type Check

```sh
bunx tsgo --noEmit -p tsconfig.json
# or: npx tsc --noEmit
```

## ✅ Shipped

🐍 Fully playable Snake with canvas rendering, progressive speed, and collision detection  
🎨 15 skins + 8 complete UI themes, all functional and persistent  
📱 Mobile-first responsive design with swipe + d-pad controls  
🧠 Adaptive difficulty recommendation with explanatory roast  
💬 Modular commentary engine with anti-repetition and player-name personalization  
🏆 8 persisted achievements with unlock toasts  
📊 Stats page with history chart and PB tracking  
🏅 Local-first seeded leaderboard with scope tabs  
🔊 WebAudio sound effects + optional music and haptics  
♿ Reduced motion, focus states, keyboard navigation, and non-color indicators  
🗑️ Reset stats / reset customization with confirmation dialogs  

## ⚠ Current Limitations

- **Local-only persistence** — saves live in the browser's `localStorage`. Clearing site data resets everything. A cloud backend can be wired in later via the existing store seam.
- **Leaderboard is simulated** — competitors are deterministic seeds blended with the local player. Real multiplayer/cloud leaderboards are a future backend integration.
- **Audio requires interaction** — browsers block audio until the first user gesture; this is handled by unlocking audio on first tap/click.
- **Haptics are device-dependent** — only work on devices that expose `navigator.vibrate`.

## 🔮 Planned Improvements (v2)

🔁 Cloud save + real leaderboard backend  
🧠 Multi-turn run history and trend analytics  
🌍 Shareable score cards / screenshots  
🎵 More music themes and SFX packs  
📈 More achievements and daily challenges  
🌐 PWA offline support  

## 🧠 What This Project Demonstrates

- Building a polished, responsive browser game with modern React patterns
- Separating game engine, state, persistence, cosmetics, and UI concerns
- Designing a token-driven theming system that scales across every screen
- Implementing adaptive difficulty and contextual commentary without a backend
- Persisting complex state locally in a versioned, migration-safe format
- Writing accessible, mobile-first UI with reduced-motion and keyboard support

## 📌 Project Name

**SNAKE.exe** — Classic Snake, Gen Z attitude, modern web polish.

## 🏁 Acknowledgements

- The classic Snake game lineage that made this idea timeless
- TanStack Start / TanStack Router for the modern full-stack React foundation
- Tailwind CSS and shadcn/ui for the design system primitives
- Lucide for the icon set
- Sonner for the toast experience

SNAKE.exe — No thoughts, just snake. 🐍
