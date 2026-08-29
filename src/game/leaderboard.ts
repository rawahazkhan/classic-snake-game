import type { GameRecord } from "./types";

/**
 * Local-first leaderboard. Competitor rows are deterministically generated
 * from a seed so they are stable between sessions, and the player's real
 * persisted scores are merged in. Swapping `buildBoard` for a network fetch
 * is the only change needed to move this to a cloud backend later.
 */

export type BoardScope = "global" | "local" | "daily" | "weekly" | "alltime";

export interface BoardRow {
  id: string;
  name: string;
  score: number;
  isPlayer: boolean;
  at: number;
}

const NAMES = [
  "pixelgremlin",
  "snakebait",
  "no_thoughts",
  "mainchar_99",
  "tapwater",
  "gooncave_dev",
  "lowbattery",
  "sigma_slither",
  "delulu_dev",
  "wallhugger",
  "npc_energy",
  "touchgrass404",
  "byteme",
  "certified_mid",
  "afk_forever",
  "vibecheck",
  "hexeater",
  "sleepdeprived",
  "rizzptile",
  "cachemoney",
  "glitchwitch",
  "boba_boss",
  "midnight_snak",
  "loopdeloop",
  "final_form",
];

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scopeSeed(scope: BoardScope, base: number): number {
  const now = new Date();
  const day = Math.floor(now.getTime() / 86_400_000);
  const week = Math.floor(day / 7);
  const salt =
    scope === "daily" ? day * 977 : scope === "weekly" ? week * 613 : scope === "local" ? 31 : 7;
  return (base + salt) >>> 0;
}

function ceilingFor(scope: BoardScope, playerBest: number): number {
  const floorBase = 120;
  const boost =
    scope === "alltime" || scope === "global" ? 1.6 : scope === "weekly" ? 1.25 : 1.05;
  return Math.max(floorBase, Math.round(playerBest * boost) + 60);
}

function playerScoresFor(scope: BoardScope, history: GameRecord[]): GameRecord[] {
  const now = Date.now();
  if (scope === "daily") return history.filter((r) => now - r.at <= 86_400_000);
  if (scope === "weekly") return history.filter((r) => now - r.at <= 7 * 86_400_000);
  return history;
}

export function buildBoard(args: {
  scope: BoardScope;
  history: GameRecord[];
  playerName: string;
  seed: number;
}): { rows: BoardRow[]; playerRank: number | null; total: number } {
  const { scope, history, playerName, seed } = args;
  const relevant = playerScoresFor(scope, history);
  const playerBest = relevant.length ? Math.max(...relevant.map((r) => r.score)) : 0;

  const rng = mulberry(scopeSeed(scope, seed));
  const size = scope === "local" ? 8 : scope === "daily" ? 12 : 20;
  const ceiling = ceilingFor(scope, playerBest);

  const rows: BoardRow[] = [];
  const pool = [...NAMES];
  for (let i = 0; i < size; i++) {
    const idx = Math.floor(rng() * pool.length);
    const name = pool.splice(idx, 1)[0] ?? `player_${i}`;
    const decay = Math.pow(1 - i / (size + 4), 1.5);
    const score = Math.max(12, Math.round(ceiling * decay * (0.75 + rng() * 0.4)));
    rows.push({
      id: `cpu-${scope}-${i}`,
      name,
      score,
      isPlayer: false,
      at: Date.now() - Math.floor(rng() * 5 * 86_400_000),
    });
  }

  if (relevant.length) {
    const best = relevant.reduce((a, b) => (b.score > a.score ? b : a));
    rows.push({
      id: "player",
      name: playerName,
      score: best.score,
      isPlayer: true,
      at: best.at,
    });
  }

  rows.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const rank = rows.findIndex((r) => r.isPlayer);
  return { rows, playerRank: rank >= 0 ? rank + 1 : null, total: rows.length };
}

export function rankReaction(rank: number | null, total: number, name: string): string {
  if (rank === null) return `No score on this board yet, ${name}. Go claim a slot.`;
  const pct = rank / total;
  if (rank === 1) return `Number one. ${name} is running the whole board.`;
  if (pct <= 0.15) return `Top ${Math.ceil(pct * 100)}%. ${name}, that's genuinely elite.`;
  if (pct <= 0.4) return `Comfortably above average, ${name}. The podium is visible from here.`;
  if (pct <= 0.75) return `Mid-table, ${name}. Respectable, but the top half is right there.`;
  return `Bottom of the board, ${name}. Nowhere to go but up, statistically speaking.`;
}
