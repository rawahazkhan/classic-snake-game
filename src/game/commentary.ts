import type { GameRecord } from "./types";

export type CommentaryCategory =
  | "firstGame"
  | "earlyDeath"
  | "average"
  | "highScore"
  | "personalBest"
  | "hugeImprovement"
  | "longSurvival"
  | "highSpeed"
  | "losingStreak"
  | "returning"
  | "welcome";

type Phrase = (name: string, r: Ctx) => string;

interface Ctx {
  score: number;
  best: number;
  length: number;
  seconds: number;
  games: number;
  delta: number;
}

const PHRASES: Record<CommentaryCategory, Phrase[]> = {
  firstGame: [
    (n) => `First run in the books, ${n}. Everyone starts somewhere, usually a wall.`,
    (n, c) => `${n} scored ${c.score} on debut. Baseline officially set.`,
    (n) => `Welcome to the snake pit, ${n}. That was your tutorial, we won't count it emotionally.`,
    (n, c) => `${c.score} points on attempt one. ${n}, that's a whole personality forming.`,
  ],
  earlyDeath: [
    (n, c) => `${c.seconds.toFixed(0)} seconds, ${n}. The snake barely finished loading.`,
    (n) => `Speedrun to the game over screen. Impressive commitment, ${n}.`,
    (n) => `${n}, the wall didn't even move and it still won.`,
    (n) => `That was less of a run and more of a stumble, ${n}. Rematch?`,
    (n, c) => `${c.score} points. Somewhere a leaderboard just laughed politely, ${n}.`,
  ],
  average: [
    (n, c) => `${c.score} points. Perfectly balanced, ${n} — as all mid things should be.`,
    (n) => `Respectable, ${n}. Not framed on a wall, but respectable.`,
    (n, c) => `${n} landed ${c.score}. Solid run, zero drama, no notes.`,
    (n) => `You did the thing, ${n}. You did the medium version of the thing.`,
    (n, c) => `Only ${c.best - c.score} points off your best, ${n}. So close it stings a bit.`,
  ],
  highScore: [
    (n, c) => `${c.score} points, ${n}. That's genuinely serious snake handling.`,
    (n) => `Certified high-tier run, ${n}. The board is nervous.`,
    (n, c) => `${n} is cooking. ${c.length} segments and still in control.`,
  ],
  personalBest: [
    (n, c) => `NEW PERSONAL BEST. ${n} just set the bar at ${c.score}.`,
    (n, c) => `${n} beat their own record by ${c.delta}. Peaking in real time.`,
    (n) => `Personal best unlocked, ${n}. Screenshot it before the doubt returns.`,
    (n, c) => `${c.score} points and a fresh PB. ${n}, this is your era.`,
  ],
  hugeImprovement: [
    (n, c) => `${n} jumped ${c.delta} points over the last run. Character development.`,
    (n) => `Something clicked, ${n}. Whatever you ate before this, do it again.`,
    (n) => `That's a glow-up, ${n}. Previous you would not have survived that.`,
  ],
  longSurvival: [
    (n, c) => `${Math.round(c.seconds)} seconds alive. ${n} has the patience of a monk.`,
    (n) => `You outlasted most attention spans, ${n}. Genuinely.`,
    (n, c) => `${c.length} segments long and still weaving. Beautiful work, ${n}.`,
  ],
  highSpeed: [
    (n) => `At that speed, ${n}, reaction time is basically a suggestion.`,
    (n) => `Full throttle the entire run. ${n}, your thumbs earned overtime.`,
    (n) => `Max velocity gremlin behaviour from ${n}. Approved.`,
  ],
  losingStreak: [
    (n) => `Three rough runs in a row, ${n}. Hydrate, stretch, come back meaner.`,
    (n) => `The snake is going through something, ${n}. So are you. Run it back.`,
    (n) => `Rough patch detected. It happens to everyone, ${n} — even the good ones.`,
  ],
  returning: [
    (n) => `Look who's back. ${n} could not stay away.`,
    (n, c) => `Welcome back, ${n}. Your record of ${c.best} is still sitting there, waiting.`,
    (n) => `The snake missed you, ${n}. It said so, quietly.`,
  ],
  welcome: [
    (n) => `Profile created. Good luck out there, ${n}.`,
    (n) => `${n} has entered the arena. Try not to eat yourself.`,
    (n) => `Nice name, ${n}. Let's see if the score matches the confidence.`,
  ],
};

export function pickCommentary(
  category: CommentaryCategory,
  name: string,
  ctx: Ctx,
  used: string[],
): { text: string; key: string } {
  const list = PHRASES[category];
  const candidates = list.map((fn, i) => ({ key: `${category}:${i}`, fn }));
  const fresh = candidates.filter((c) => !used.includes(c.key));
  const pool = fresh.length ? fresh : candidates;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { text: pick.fn(name, ctx), key: pick.key };
}

export function categorizeRun(args: {
  record: GameRecord;
  previousBest: number;
  history: GameRecord[];
}): CommentaryCategory {
  const { record, previousBest, history } = args;
  const seconds = record.durationMs / 1000;
  const prior = history.slice(0, -1);

  if (prior.length === 0) return "firstGame";
  if (record.score > previousBest) return "personalBest";

  const last = prior[prior.length - 1];
  if (last && record.score - last.score >= 50) return "hugeImprovement";
  if (seconds >= 120) return "longSurvival";
  if (record.topSpeed >= 9) return "highSpeed";
  if (seconds < 12 || record.score < 15) return "earlyDeath";

  const lastThree = prior.slice(-3);
  if (
    lastThree.length === 3 &&
    lastThree.every((r) => r.score < previousBest * 0.4) &&
    record.score < previousBest * 0.4
  )
    return "losingStreak";

  if (record.score >= previousBest * 0.8) return "highScore";
  return "average";
}

export function contextFor(record: GameRecord, best: number, games: number, prev: number): Ctx {
  return {
    score: record.score,
    best: Math.max(best, record.score),
    length: record.length,
    seconds: record.durationMs / 1000,
    games,
    delta: Math.max(0, record.score - prev),
  };
}
