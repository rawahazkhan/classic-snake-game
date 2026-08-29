import type { DifficultyDef } from "./difficulty";

export const GRID = 21;

export interface Vec {
  x: number;
  y: number;
}

export type SpecialKind = "bonus" | "multi" | "slow";

export interface Special {
  kind: SpecialKind;
  pos: Vec;
  ttl: number; // ticks remaining
  maxTtl: number;
}

export interface GameState {
  snake: Vec[];
  prev: Vec[];
  dir: Vec;
  queue: Vec[];
  food: Vec;
  special: Special | null;
  score: number;
  foodEaten: number;
  ticks: number;
  grow: number;
  over: boolean;
  multTicks: number;
  slowTicks: number;
  combo: number;
  ticksSinceFood: number;
  topSpeed: number;
  startedAt: number;
  endedAt: number | null;
  deathReason: "wall" | "self" | null;
}

export type GameEvent =
  | { type: "eat"; pos: Vec; points: number; combo: number }
  | { type: "special"; kind: SpecialKind; pos: Vec; points: number }
  | { type: "die"; reason: "wall" | "self"; pos: Vec };

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const;

export type DirName = keyof typeof DIRS;

const eq = (a: Vec, b: Vec) => a.x === b.x && a.y === b.y;

function randomEmpty(occupied: Vec[]): Vec {
  const free: Vec[] = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!occupied.some((o) => o.x === x && o.y === y)) free.push({ x, y });
    }
  }
  if (!free.length) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export function createGame(now: number): GameState {
  const mid = Math.floor(GRID / 2);
  const snake: Vec[] = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];
  return {
    snake,
    prev: snake.map((s) => ({ ...s })),
    dir: DIRS.right,
    queue: [],
    food: randomEmpty(snake),
    special: null,
    score: 0,
    foodEaten: 0,
    ticks: 0,
    grow: 0,
    over: false,
    multTicks: 0,
    slowTicks: 0,
    combo: 0,
    ticksSinceFood: 0,
    topSpeed: 1,
    startedAt: now,
    endedAt: null,
    deathReason: null,
  };
}

/** Queue a turn; ignores instant reversals and duplicate presses. */
export function queueDir(s: GameState, d: Vec) {
  const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
  if (last.x === -d.x && last.y === -d.y) return;
  if (eq(last, d)) return;
  if (s.queue.length >= 2) return;
  s.queue.push(d);
}

export function tickInterval(s: GameState, diff: DifficultyDef): number {
  const base = Math.max(diff.minInterval, diff.startInterval - diff.ramp * s.foodEaten);
  return s.slowTicks > 0 ? base * 1.55 : base;
}

const SPECIAL_TTL = 40;

export function step(s: GameState, diff: DifficultyDef, now: number): GameEvent[] {
  if (s.over) return [];
  const events: GameEvent[] = [];

  s.prev = s.snake.map((p) => ({ ...p }));
  if (s.queue.length) s.dir = s.queue.shift()!;

  const head = s.snake[0];
  const next: Vec = { x: head.x + s.dir.x, y: head.y + s.dir.y };

  if (next.x < 0 || next.y < 0 || next.x >= GRID || next.y >= GRID) {
    s.over = true;
    s.endedAt = now;
    s.deathReason = "wall";
    events.push({ type: "die", reason: "wall", pos: head });
    return events;
  }

  const willGrow = s.grow > 0;
  const body = willGrow ? s.snake : s.snake.slice(0, -1);
  if (body.some((p) => eq(p, next))) {
    s.over = true;
    s.endedAt = now;
    s.deathReason = "self";
    events.push({ type: "die", reason: "self", pos: head });
    return events;
  }

  s.snake.unshift(next);
  if (willGrow) s.grow--;
  else s.snake.pop();

  s.ticks++;
  s.ticksSinceFood++;
  if (s.multTicks > 0) s.multTicks--;
  if (s.slowTicks > 0) s.slowTicks--;
  if (s.combo > 0 && s.ticksSinceFood > 26) s.combo = 0;

  if (s.special) {
    s.special.ttl--;
    if (s.special.ttl <= 0) s.special = null;
  }

  if (eq(next, s.food)) {
    s.combo = Math.min(9, s.combo + 1);
    s.ticksSinceFood = 0;
    s.foodEaten++;
    s.grow += 1;
    const points = scoreFor(10, s, diff);
    s.score += points;
    s.food = randomEmpty([...s.snake, ...(s.special ? [s.special.pos] : [])]);
    events.push({ type: "eat", pos: next, points, combo: s.combo });

    if (!s.special && s.foodEaten >= 3 && Math.random() < 0.28) {
      const roll = Math.random();
      const kind: SpecialKind = roll < 0.45 ? "bonus" : roll < 0.78 ? "multi" : "slow";
      s.special = {
        kind,
        pos: randomEmpty([...s.snake, s.food]),
        ttl: SPECIAL_TTL,
        maxTtl: SPECIAL_TTL,
      };
    }
  }

  if (s.special && eq(next, s.special.pos)) {
    const kind = s.special.kind;
    let points = 0;
    if (kind === "bonus") {
      points = scoreFor(50, s, diff);
      s.score += points;
      s.grow += 2;
    } else if (kind === "multi") {
      s.multTicks = 60;
    } else {
      s.slowTicks = 55;
    }
    s.special = null;
    events.push({ type: "special", kind, pos: next, points });
  }

  const lvl = speedLevelOf(tickInterval(s, diff));
  if (lvl > s.topSpeed) s.topSpeed = lvl;

  return events;
}

function scoreFor(base: number, s: GameState, diff: DifficultyDef): number {
  const comboMult = 1 + Math.min(9, s.combo) * 0.1;
  const powerMult = s.multTicks > 0 ? 2 : 1;
  return Math.round(base * diff.scoreMultiplier * comboMult * powerMult);
}

export function speedLevelOf(interval: number): number {
  const clamped = Math.max(40, Math.min(200, interval));
  return Math.max(1, Math.min(10, Math.round(((200 - clamped) / 160) * 9) + 1));
}
