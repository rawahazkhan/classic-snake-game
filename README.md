# Neon Serpent

Build a fully functional polished modern web game, not a mockup: a Gen Z / internet-culture reimagining of classic Snake. Make it responsive desktop/mobile, premium and mobile-first. Default visual direction: Neon Cyber with dark glass panels, vibrant neon accents, subtle animated background, but support complete switchable UI themes: Neon Cyber, Minimal, Dark, Y2K, Arcade, Brainrot, Cosmic, Toxic. 

Implement all working systems cohesively, using local persistence (localStorage is acceptable) so a returning player retains everything. Do not leave visible placeholder buttons or nonfunctional screens.

Core flow:
- First launch onboarding asks player name with validation, welcoming animations, save profile. User can change name in settings.
- Home dashboard: player profile/name, high score/current summary, adaptive difficulty recommendation with short explanatory roast, large Play CTA, navigation to skins/themes, leaderboard, stats, achievements, settings.
- Real playable Snake game: responsive square board, robust grid engine, smooth visual movement, food spawning, growth, self/wall collision, pause/resume/restart, score, high score, current speed, length, combo/multiplier if used. Keyboard arrow/WASD on desktop; swipe controls plus clear thumb-friendly directional controls on mobile. Prevent immediate reverse direction. Board should remain visual focus and scale correctly.
- Difficulty: Chill/Normal/Fast/Insane override plus intelligent recommended starting speed from persisted score history, survival duration, games count, high score/recent performance. Explain why recommendation was chosen. Progress speed fairly within runs.
- Collectibles: visually polished normal food and occasional clearly distinct bonus / multiplier / slow-down collectibles. Make their effects simple, functional, and clearly communicated. Use lightweight particles/pop score feedback.
- Cosmetics: working selectable snake skin cards/previews and in-game application. Include Classic Green, Neon, Fire, Ice, Galaxy, Cyberpunk, Toxic, Rainbow, Lava, Chrome, Pixel, Emoji/Meme, Glitch, Golden, Holographic. Effects must preserve game clarity.
- Themes apply consistently to menus, cards, board, controls, score, game-over and notifications.
- Game-over must be a strong, personalized result screen showing player, final score, high score, snake length, duration, comparison/new-PB treatment, immediately accessible Play Again, leaderboard. Use contextual variable Gen Z humor that remains playful/safe.
- Modular commentary engine with ample categorized phrases and anti-repetition: first game, early death, average, high score, personal best, huge improvement, long survival, high speed, losing streak, return. Mention player name appropriately. Do not use hateful, discriminatory, explicit, or harsh abusive language.
- Stats page with games, highest and average score, best survival, longest snake, top speed, food total, recent-score history, PB/high-score rate displayed in polished cards and a lightweight chart/history.
- Achievements, persisted and unlockable: First Bite, Touch Grass, Speed Demon, Snake Charmer, Personal Best, Unstoppable, No Thoughts Just Snake, Main Character (implement realistic unlock criteria; include visible locked/unlocked states and toast on unlock).
- Dedicated local-first leaderboard: Global/Friends(or Local)/Daily/Weekly/All-time tabs or appropriate local equivalents, generated seeded competitors combined with real player score persistence. Highlight user and show rank/reaction. Explain/hint local architecture can be connected to cloud backend later without cluttering UI.
- Settings all functional: sound/music toggles (implement simple WebAudio feedback only after interaction, no external audio required), haptics when supported, selected theme/skin, starting difficulty mode, controls preference, player name, reduced motion, reset stats with confirmation, reset customization/settings with confirmation, basic accessibility. Respect reduced motion.
- Add welcome-back/behavior reactions where appropriate, avoid repetitive commentary.
- Sound/microanimations should be tasteful and performant. Use icon library already available or suitable icons, no crude emojis as UI icons, except commentary/achievement copy where desired.
- Ensure focus states, color contrast, keyboard navigation, non-color indicators. 

Architecture should be clean and extensible, separating conceptual engine/game loop, collectibles, difficulty, profile/persistence, commentary, stats/achievements/leaderboard, audio, skins/themes, and UI.

Thoroughly test functionality before completion. Do not build a static concept. Ensure every navigation item, action, selected setting, play/replay control, skin/theme option, stats, leaderboard filter, and modal works. Prioritize game responsiveness and no visual glitches on resize/rapid inputs.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0168d9c6-9a95-4163-b491-af2f5469475c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
