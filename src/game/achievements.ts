import type { GameRecord } from "./types";

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  hint: string;
  check: (ctx: AchievementCtx) => boolean;
}

export interface AchievementCtx {
  history: GameRecord[];
  latest: GameRecord | null;
  totalFood: number;
  best: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first_bite",
    name: "First Bite",
    description: "Eat your very first piece of food.",
    hint: "Just chomp once.",
    check: (c) => c.totalFood >= 1,
  },
  {
    id: "touch_grass",
    name: "Touch Grass",
    description: "Finish 10 games. Then go outside, allegedly.",
    hint: "Play 10 games total.",
    check: (c) => c.history.length >= 10,
  },
  {
    id: "speed_demon",
    name: "Speed Demon",
    description: "Reach speed level 9 or higher in a single run.",
    hint: "Keep eating without dying — speed ramps up.",
    check: (c) => c.history.some((r) => r.topSpeed >= 9),
  },
  {
    id: "snake_charmer",
    name: "Snake Charmer",
    description: "Grow the snake to 25 segments.",
    hint: "Length 25 in one run.",
    check: (c) => c.history.some((r) => r.length >= 25),
  },
  {
    id: "personal_best",
    name: "Personal Best",
    description: "Beat your own high score.",
    hint: "Score higher than a previous run.",
    check: (c) => c.history.filter((r) => r.isPB).length >= 2,
  },
  {
    id: "unstoppable",
    name: "Unstoppable",
    description: "Survive 2 minutes in one run.",
    hint: "120 seconds alive.",
    check: (c) => c.history.some((r) => r.durationMs >= 120_000),
  },
  {
    id: "no_thoughts",
    name: "No Thoughts Just Snake",
    description: "Play 5 games within a single day.",
    hint: "5 games in 24 hours.",
    check: (c) => {
      const day = 24 * 60 * 60 * 1000;
      return c.history.some((r, i) => {
        const window = c.history.slice(i).filter((x) => x.at - r.at <= day);
        return window.length >= 5;
      });
    },
  },
  {
    id: "main_character",
    name: "Main Character",
    description: "Score 200+ points in a single run.",
    hint: "One big run. 200 points.",
    check: (c) => c.best >= 200,
  },
];

export function evaluateAchievements(
  ctx: AchievementCtx,
  unlocked: Record<string, number>,
): { id: string; def: AchievementDef }[] {
  const newly: { id: string; def: AchievementDef }[] = [];
  for (const def of ACHIEVEMENTS) {
    if (!unlocked[def.id] && def.check(ctx)) newly.push({ id: def.id, def });
  }
  return newly;
}
