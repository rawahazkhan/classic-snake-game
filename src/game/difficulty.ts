import type { DifficultyId, DifficultySetting, GameRecord } from "./types";

export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  blurb: string;
  /** ms per tick at start */
  startInterval: number;
  /** fastest ms per tick reachable */
  minInterval: number;
  /** ms shaved per food eaten */
  ramp: number;
  scoreMultiplier: number;
}

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: "chill",
    name: "Chill",
    blurb: "Vibes only. Room to think between moves.",
    startInterval: 190,
    minInterval: 120,
    ramp: 1.6,
    scoreMultiplier: 0.8,
  },
  {
    id: "normal",
    name: "Normal",
    blurb: "The honest baseline experience.",
    startInterval: 150,
    minInterval: 90,
    ramp: 2.2,
    scoreMultiplier: 1,
  },
  {
    id: "fast",
    name: "Fast",
    blurb: "Reflex tax applies. Plan two moves ahead.",
    startInterval: 115,
    minInterval: 68,
    ramp: 2.6,
    scoreMultiplier: 1.35,
  },
  {
    id: "insane",
    name: "Insane",
    blurb: "No brakes on this thing. Good luck.",
    startInterval: 85,
    minInterval: 48,
    ramp: 3,
    scoreMultiplier: 1.8,
  },
];

export function difficultyById(id: DifficultyId): DifficultyDef {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[1];
}

export interface Recommendation {
  id: DifficultyId;
  reason: string;
  roast: string;
  confidence: "low" | "medium" | "high";
}

/** Speed level shown in the HUD: 1..10 derived from tick interval. */
export function speedLevel(interval: number): number {
  const clamped = Math.max(40, Math.min(200, interval));
  return Math.max(1, Math.min(10, Math.round(((200 - clamped) / 160) * 9) + 1));
}

export function recommendDifficulty(history: GameRecord[], name: string): Recommendation {
  const games = history.length;
  if (games === 0) {
    return {
      id: "normal",
      reason: "No history yet, so we start everyone at Normal.",
      roast: `Zero games on record, ${name}. The leaderboard has never heard of you.`,
      confidence: "low",
    };
  }

  const recent = history.slice(-5);
  const avgRecent = recent.reduce((a, r) => a + r.score, 0) / recent.length;
  const best = Math.max(...history.map((r) => r.score));
  const avgSurvival = recent.reduce((a, r) => a + r.durationMs, 0) / recent.length / 1000;
  const trend = recent.length >= 3 ? recent[recent.length - 1].score - recent[0].score : 0;

  let id: DifficultyId = "normal";
  if (avgRecent < 40 || avgSurvival < 18) id = "chill";
  else if (avgRecent >= 40 && avgRecent < 110) id = "normal";
  else if (avgRecent >= 110 && avgRecent < 220) id = "fast";
  else id = "insane";

  if (trend < -50 && id !== "chill") {
    const order: DifficultyId[] = ["chill", "normal", "fast", "insane"];
    id = order[Math.max(0, order.indexOf(id) - 1)];
  }

  const reason =
    `Based on ${games} game${games === 1 ? "" : "s"}: recent average ${Math.round(avgRecent)} pts, ` +
    `best ${best}, average survival ${avgSurvival.toFixed(0)}s` +
    (trend < -50 ? ", and a downward trend across your last runs." : ".");

  const roasts: Record<DifficultyId, string[]> = {
    chill: [
      `${name}, we're easing you in. This is a soft launch, not a demotion.`,
      `Chill pace for ${name} — the walls keep winning and we noticed.`,
    ],
    normal: [
      `${name} is solidly mid, and mid is where legends warm up.`,
      `You're consistent, ${name}. Consistently average, but consistent.`,
    ],
    fast: [
      `${name} has hands. Let's actually make you sweat.`,
      `You're outgrowing Normal, ${name}. Speeding things up before you get bored.`,
    ],
    insane: [
      `${name}, you've clearly been practicing instead of sleeping. Insane it is.`,
      `Normal players fear you, ${name}. Here's a difficulty that doesn't.`,
    ],
  };

  return {
    id,
    reason,
    roast: roasts[id][games % roasts[id].length],
    confidence: games >= 6 ? "high" : games >= 3 ? "medium" : "low",
  };
}

export function resolveDifficulty(
  setting: DifficultySetting,
  rec: Recommendation,
): DifficultyId {
  return setting === "auto" ? rec.id : setting;
}
