import type { GameRecord } from "./types";

export interface StatSummary {
  games: number;
  best: number;
  average: number;
  bestSurvivalMs: number;
  longestSnake: number;
  topSpeed: number;
  totalFood: number;
  pbRate: number;
  lastTen: GameRecord[];
}

export function summarize(history: GameRecord[]): StatSummary {
  if (!history.length) {
    return {
      games: 0,
      best: 0,
      average: 0,
      bestSurvivalMs: 0,
      longestSnake: 0,
      topSpeed: 0,
      totalFood: 0,
      pbRate: 0,
      lastTen: [],
    };
  }
  const scores = history.map((r) => r.score);
  return {
    games: history.length,
    best: Math.max(...scores),
    average: Math.round(scores.reduce((a, b) => a + b, 0) / history.length),
    bestSurvivalMs: Math.max(...history.map((r) => r.durationMs)),
    longestSnake: Math.max(...history.map((r) => r.length)),
    topSpeed: Math.max(...history.map((r) => r.topSpeed)),
    totalFood: history.reduce((a, r) => a + r.foodEaten, 0),
    pbRate: Math.round((history.filter((r) => r.isPB).length / history.length) * 100),
    lastTen: history.slice(-10),
  };
}

export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}
