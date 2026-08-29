import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  createGame,
  DIRS,
  GRID,
  queueDir,
  speedLevelOf,
  step,
  tickInterval,
  type DirName,
  type GameState,
  type Vec,
} from "@/game/engine";
import { difficultyById } from "@/game/difficulty";
import { skinById, skinColorAt } from "@/game/skins";
import { useGameStore } from "@/game/store";
import type { DifficultyId } from "@/game/types";
import { cn } from "@/lib/utils";

export interface FinishedRun {
  score: number;
  durationMs: number;
  length: number;
  foodEaten: number;
  topSpeed: number;
  difficulty: DifficultyId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

interface Popup {
  x: number;
  y: number;
  life: number;
  max: number;
  text: string;
  color: string;
}

interface Hud {
  score: number;
  length: number;
  speed: number;
  combo: number;
  mult: boolean;
  slow: boolean;
  seconds: number;
}

type Status = "ready" | "running" | "paused" | "over";

export function SnakeGame({
  difficulty,
  onFinish,
  runKey,
}: {
  difficulty: DifficultyId;
  onFinish: (run: FinishedRun) => void;
  runKey: number;
}) {
  const { data, sfx, buzz } = useGameStore();
  const skin = skinById(data.settings.skin);
  const diff = difficultyById(difficulty);
  const reduced = data.settings.reducedMotion;
  const showGrid = data.settings.showGrid;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<GameState>(createGame(Date.now()));
  const statusRef = useRef<Status>("ready");
  const particles = useRef<Particle[]>([]);
  const popups = useRef<Popup[]>([]);
  const colors = useRef<Record<string, string>>({});
  const pausedMs = useRef(0);
  const pauseStart = useRef(0);

  const [status, setStatusState] = useState<Status>("ready");
  const [hud, setHud] = useState<Hud>({
    score: 0,
    length: 3,
    speed: 1,
    combo: 0,
    mult: false,
    slow: false,
    seconds: 0,
  });

  const setStatus = useCallback((s: Status) => {
    statusRef.current = s;
    setStatusState(s);
  }, []);

  const readColors = useCallback(() => {
    const el = canvasRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    colors.current = {
      board: cs.getPropertyValue("--board").trim() || "#101018",
      grid: cs.getPropertyValue("--grid-line").trim() || "#2a2a3a",
      neon1: cs.getPropertyValue("--neon-1").trim() || "#4ff0e0",
      neon2: cs.getPropertyValue("--neon-2").trim() || "#ff5ec7",
      fg: cs.getPropertyValue("--foreground").trim() || "#ffffff",
      accent: cs.getPropertyValue("--accent").trim() || "#ffcc00",
    };
  }, []);

  /* ---------------- sizing ---------------- */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const size = Math.max(120, Math.floor(Math.min(rect.width, rect.height)));
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      readColors();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener("orientationchange", resize);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", resize);
    };
  }, [readColors]);

  useEffect(() => {
    readColors();
  }, [data.settings.theme, readColors]);

  /* ---------------- reset per run ---------------- */
  useEffect(() => {
    stateRef.current = createGame(Date.now());
    particles.current = [];
    popups.current = [];
    pausedMs.current = 0;
    setStatus("ready");
    setHud({ score: 0, length: 3, speed: 1, combo: 0, mult: false, slow: false, seconds: 0 });
  }, [runKey, setStatus]);

  /* ---------------- effects helpers ---------------- */
  const burst = useCallback(
    (pos: Vec, color: string, count: number) => {
      if (reduced) return;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 0.02 + Math.random() * 0.07;
        particles.current.push({
          x: pos.x + 0.5,
          y: pos.y + 0.5,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          max: 1,
          color,
          size: 0.06 + Math.random() * 0.09,
        });
      }
      if (particles.current.length > 260) particles.current.splice(0, particles.current.length - 260);
    },
    [reduced],
  );

  const popup = useCallback((pos: Vec, text: string, color: string) => {
    popups.current.push({ x: pos.x + 0.5, y: pos.y + 0.2, life: 1, max: 1, text, color });
    if (popups.current.length > 20) popups.current.shift();
  }, []);

  /* ---------------- main loop ---------------- */
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let hudAt = 0;

    const draw = (alpha: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const s = stateRef.current;
      const px = canvas.width;
      const cell = px / GRID;
      const c = colors.current;

      ctx.clearRect(0, 0, px, px);
      ctx.fillStyle = c.board;
      ctx.fillRect(0, 0, px, px);

      if (showGrid) {
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = Math.max(1, px / 900);
        ctx.beginPath();
        for (let i = 1; i < GRID; i++) {
          ctx.moveTo(i * cell, 0);
          ctx.lineTo(i * cell, px);
          ctx.moveTo(0, i * cell);
          ctx.lineTo(px, i * cell);
        }
        ctx.stroke();
      }

      const t = performance.now() / 1000;
      const pulse = reduced ? 1 : 0.85 + Math.sin(t * 4) * 0.15;

      // food
      const fx = (s.food.x + 0.5) * cell;
      const fy = (s.food.y + 0.5) * cell;
      ctx.save();
      ctx.shadowColor = c.neon2;
      ctx.shadowBlur = reduced ? 0 : cell * 0.7;
      ctx.fillStyle = c.neon2;
      ctx.beginPath();
      ctx.arc(fx, fy, cell * 0.3 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // special collectible
      if (s.special) {
        const sx = (s.special.pos.x + 0.5) * cell;
        const sy = (s.special.pos.y + 0.5) * cell;
        const color =
          s.special.kind === "bonus" ? c.accent : s.special.kind === "multi" ? c.neon2 : c.neon1;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.shadowColor = color;
        ctx.shadowBlur = reduced ? 0 : cell * 0.9;
        ctx.fillStyle = color;
        if (s.special.kind === "bonus") {
          star(ctx, cell * 0.42 * pulse, cell * 0.18);
        } else if (s.special.kind === "multi") {
          ctx.rotate(Math.PI / 4);
          const r = cell * 0.3 * pulse;
          ctx.fillRect(-r, -r, r * 2, r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, cell * 0.32 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.arc(0, 0, cell * 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }
        ctx.restore();

        // ttl ring (non-colour cue for expiry)
        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = Math.max(1.5, cell * 0.07);
        ctx.beginPath();
        ctx.arc(
          sx,
          sy,
          cell * 0.46,
          -Math.PI / 2,
          -Math.PI / 2 + (s.special.ttl / s.special.maxTtl) * Math.PI * 2,
        );
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = c.board;
        ctx.font = `600 ${cell * 0.34}px ui-sans-serif, system-ui`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          s.special.kind === "bonus" ? "+" : s.special.kind === "multi" ? "2" : "~",
          sx,
          sy + cell * 0.02,
        );
        ctx.restore();
      }

      // snake (interpolated)
      const n = s.snake.length;
      for (let i = n - 1; i >= 0; i--) {
        const cur = s.snake[i];
        const prev = s.prev[i] ?? s.prev[s.prev.length - 1] ?? cur;
        const a = s.over ? 1 : alpha;
        const x = (prev.x + (cur.x - prev.x) * a) * cell;
        const y = (prev.y + (cur.y - prev.y) * a) * cell;
        const ratio = n === 1 ? 0 : i / (n - 1);
        const isHead = i === 0;
        let color = isHead ? skin.head : skinColorAt(skin, ratio);
        if (skin.style === "glitch" && !reduced && Math.random() < 0.06) {
          color = i % 2 === 0 ? skin.colors[0] : skin.colors[1];
        }
        if (skin.id === "holo" && !reduced) {
          color = skinColorAt(skin, (ratio + (t * 0.25) % 1) % 1);
        }

        ctx.save();
        if (skin.glow && !reduced) {
          ctx.shadowColor = color;
          ctx.shadowBlur = skin.glow * (px / 700);
        }
        ctx.fillStyle = color;
        const inset = cell * (isHead ? 0.03 : 0.08);
        const r = skin.style === "pixel" ? 0 : cell * (isHead ? 0.34 : 0.3);
        roundRect(ctx, x + inset, y + inset, cell - inset * 2, cell - inset * 2, r);
        ctx.fill();
        if (skin.style === "metal") {
          const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
          g.addColorStop(0, "rgba(255,255,255,0.55)");
          g.addColorStop(0.5, "rgba(255,255,255,0.05)");
          g.addColorStop(1, "rgba(0,0,0,0.25)");
          ctx.fillStyle = g;
          roundRect(ctx, x + inset, y + inset, cell - inset * 2, cell - inset * 2, r);
          ctx.fill();
        }
        ctx.restore();

        if (isHead) {
          if (skin.style === "emoji" && skin.glyph) {
            ctx.save();
            ctx.font = `${cell * 0.8}px ui-sans-serif, system-ui`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(skin.glyph, x + cell / 2, y + cell / 2 + cell * 0.04);
            ctx.restore();
          } else {
            ctx.fillStyle = "rgba(12,12,20,0.85)";
            const ex = s.dir.x,
              ey = s.dir.y;
            const off = cell * 0.18;
            const e1x = x + cell / 2 + ex * off - ey * off;
            const e1y = y + cell / 2 + ey * off - ex * off;
            const e2x = x + cell / 2 + ex * off + ey * off;
            const e2y = y + cell / 2 + ey * off + ex * off;
            ctx.beginPath();
            ctx.arc(e1x, e1y, cell * 0.08, 0, Math.PI * 2);
            ctx.arc(e2x, e2y, cell * 0.08, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // particles
      for (const p of particles.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x * cell, p.y * cell, p.size * cell, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // score popups
      for (const p of popups.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.font = `800 ${cell * 0.62}px ui-sans-serif, system-ui`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.text, p.x * cell, (p.y - (1 - p.life) * 1.1) * cell);
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(200, now - last);
      last = now;
      const s = stateRef.current;

      if (statusRef.current === "running") {
        acc += dt;
        let interval = tickInterval(s, diff);
        let guard = 0;
        while (acc >= interval && !s.over && guard++ < 5) {
          acc -= interval;
          const events = step(s, diff, Date.now());
          for (const ev of events) {
            if (ev.type === "eat") {
              sfx("eat");
              buzz(8);
              burst(ev.pos, colors.current.neon2, 10);
              popup(ev.pos, `+${ev.points}`, colors.current.fg);
            } else if (ev.type === "special") {
              sfx(ev.kind === "slow" ? "slow" : "bonus");
              buzz(18);
              const col =
                ev.kind === "bonus"
                  ? colors.current.accent
                  : ev.kind === "multi"
                    ? colors.current.neon2
                    : colors.current.neon1;
              burst(ev.pos, col, 18);
              popup(
                ev.pos,
                ev.kind === "bonus" ? `+${ev.points}` : ev.kind === "multi" ? "x2!" : "SLOW",
                col,
              );
            } else if (ev.type === "die") {
              sfx("die");
              buzz(60);
              burst(ev.pos, colors.current.neon1, 26);
            }
          }
          interval = tickInterval(s, diff);
        }

        if (s.over && statusRef.current === "running") {
          setStatus("over");
          finishRef.current({
            score: s.score,
            durationMs: Math.max(0, (s.endedAt ?? Date.now()) - s.startedAt - pausedMs.current),
            length: s.snake.length,
            foodEaten: s.foodEaten,
            topSpeed: s.topSpeed,
            difficulty: diff.id,
          });
        }
      }

      // decay effects regardless of pause so overlays stay clean
      const decay = dt / 700;
      particles.current = particles.current.filter((p) => {
        p.life -= decay;
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);
        return p.life > 0;
      });
      popups.current = popups.current.filter((p) => {
        p.life -= dt / 900;
        return p.life > 0;
      });

      draw(Math.min(1, acc / Math.max(1, tickInterval(s, diff))));

      if (now - hudAt > 100) {
        hudAt = now;
        setHud({
          score: s.score,
          length: s.snake.length,
          speed: speedLevelOf(tickInterval(s, diff)),
          combo: s.combo,
          mult: s.multTicks > 0,
          slow: s.slowTicks > 0,
          seconds:
            (statusRef.current === "ready"
              ? 0
              : ((s.endedAt ?? Date.now()) - s.startedAt - pausedMs.current)) / 1000,
        });
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [burst, buzz, diff, popup, reduced, setStatus, sfx, showGrid, skin]);

  /* ---------------- controls ---------------- */
  const start = useCallback(() => {
    const s = stateRef.current;
    s.startedAt = Date.now();
    pausedMs.current = 0;
    sfx("start");
    setStatus("running");
  }, [setStatus, sfx]);

  const togglePause = useCallback(() => {
    if (statusRef.current === "running") {
      pauseStart.current = Date.now();
      setStatus("paused");
      sfx("click");
    } else if (statusRef.current === "paused") {
      pausedMs.current += Date.now() - pauseStart.current;
      setStatus("running");
      sfx("click");
    }
  }, [setStatus, sfx]);

  const turn = useCallback(
    (name: DirName) => {
      if (statusRef.current === "ready") start();
      if (statusRef.current !== "running" && statusRef.current !== "ready") return;
      queueDir(stateRef.current, DIRS[name]);
      buzz(6);
    },
    [buzz, start],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const map: Record<string, DirName> = {
        arrowup: "up",
        w: "up",
        arrowdown: "down",
        s: "down",
        arrowleft: "left",
        a: "left",
        arrowright: "right",
        d: "right",
      };
      if (map[k]) {
        e.preventDefault();
        turn(map[k]);
      } else if (k === " " || k === "p") {
        e.preventDefault();
        if (statusRef.current === "ready") start();
        else togglePause();
      }
    };
    window.addEventListener("keydown", onKey, { passive: false });
    return () => window.removeEventListener("keydown", onKey);
  }, [start, togglePause, turn]);

  useEffect(() => {
    const onHide = () => {
      if (statusRef.current === "running") {
        pauseStart.current = Date.now();
        setStatus("paused");
      }
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("blur", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("blur", onHide);
    };
  }, [setStatus]);

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swipeEnabled = data.settings.controls !== "buttons";
  const buttonsEnabled = data.settings.controls !== "swipe";

  const onTouchStart = (e: React.TouchEvent) => {
    if (!swipeEnabled) return;
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!swipeEnabled || !touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 22 && Math.abs(dy) < 22) {
      if (statusRef.current === "ready") start();
      return;
    }
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="grid w-full max-w-[min(78vh,42rem)] grid-cols-4 gap-2">
        <HudChip label="Score" value={hud.score.toLocaleString()} highlight />
        <HudChip label="Length" value={String(hud.length)} />
        <HudChip label="Speed" value={`${hud.speed}/10`} />
        <HudChip label="Time" value={`${hud.seconds.toFixed(0)}s`} />
      </div>

      <div className="flex min-h-6 flex-wrap items-center justify-center gap-2 text-xs">
        {hud.combo > 1 && (
          <span className="rounded-full border border-primary/60 bg-primary/15 px-2.5 py-1 font-semibold text-primary">
            Combo x{hud.combo} · +{Math.round(hud.combo * 10)}% points
          </span>
        )}
        {hud.mult && (
          <span className="rounded-full border border-accent/60 bg-accent/20 px-2.5 py-1 font-semibold">
            Double points active
          </span>
        )}
        {hud.slow && (
          <span className="rounded-full border border-border bg-secondary px-2.5 py-1 font-semibold">
            Slow-mo active
          </span>
        )}
      </div>

      <div
        ref={wrapRef}
        className="relative grid aspect-square w-full max-w-[min(78vh,42rem)] place-items-center overflow-hidden rounded-2xl border border-border neon-ring"
        style={{ touchAction: "none" }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <canvas
          ref={canvasRef}
          className="block rounded-2xl"
          role="img"
          aria-label={`Snake board. Score ${hud.score}, length ${hud.length}, speed ${hud.speed} of 10.`}
        />

        {status !== "running" && (
          <div className="absolute inset-0 grid place-items-center bg-background/70 p-6 backdrop-blur-sm">
            <div className="animate-pop-in text-center">
              {status === "ready" && (
                <>
                  <p className="font-display text-2xl font-black">Ready when you are</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Arrow keys / WASD on desktop · swipe or use the pad on mobile
                  </p>
                  <Button className="mt-4" size="lg" onClick={start}>
                    <Play className="mr-1 h-4 w-4" aria-hidden /> Start run
                  </Button>
                </>
              )}
              {status === "paused" && (
                <>
                  <p className="font-display text-2xl font-black">Paused</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The snake is waiting. Patiently. Mostly.
                  </p>
                  <Button className="mt-4" size="lg" onClick={togglePause}>
                    <Play className="mr-1 h-4 w-4" aria-hidden /> Resume
                  </Button>
                </>
              )}
              {status === "over" && (
                <p className="font-display text-2xl font-black">Run complete</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex w-full max-w-[min(78vh,42rem)] items-center justify-center gap-2">
        <Button
          variant="secondary"
          onClick={togglePause}
          disabled={status === "ready" || status === "over"}
        >
          {status === "paused" ? (
            <Play className="mr-1 h-4 w-4" aria-hidden />
          ) : (
            <Pause className="mr-1 h-4 w-4" aria-hidden />
          )}
          {status === "paused" ? "Resume" : "Pause"}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            stateRef.current = createGame(Date.now());
            particles.current = [];
            popups.current = [];
            pausedMs.current = 0;
            setStatus("ready");
            sfx("click");
          }}
        >
          <RotateCcw className="mr-1 h-4 w-4" aria-hidden /> Restart
        </Button>
      </div>

      {buttonsEnabled && (
        <div className="grid grid-cols-3 gap-2 sm:hidden" aria-label="Directional controls">
          <span />
          <PadButton label="Up" onPress={() => turn("up")} icon={ChevronUp} />
          <span />
          <PadButton label="Left" onPress={() => turn("left")} icon={ChevronLeft} />
          <PadButton label="Pause or resume" onPress={togglePause} icon={Pause} muted />
          <PadButton label="Right" onPress={() => turn("right")} icon={ChevronRight} />
          <span />
          <PadButton label="Down" onPress={() => turn("down")} icon={ChevronDown} />
          <span />
        </div>
      )}
    </div>
  );
}

function HudChip({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border glass px-2 py-2 text-center",
        highlight && "border-primary/50",
      )}
    >
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div
        className={cn(
          "font-display text-lg font-black tabular-nums sm:text-xl",
          highlight && "text-primary neon-text",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function PadButton({
  label,
  onPress,
  icon: Icon,
  muted,
}: {
  label: string;
  onPress: () => void;
  icon: typeof ChevronUp;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      onClick={(e) => e.preventDefault()}
      className={cn(
        "grid h-16 w-16 place-items-center rounded-2xl border border-border transition-transform active:scale-95",
        muted ? "bg-secondary text-secondary-foreground" : "glass text-foreground",
      )}
    >
      <Icon className="h-7 w-7" aria-hidden />
    </button>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function star(ctx: CanvasRenderingContext2D, outer: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}
