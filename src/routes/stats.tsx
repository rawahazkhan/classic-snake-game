import { createFileRoute, Link } from "@tanstack/react-router";
import { Apple, Clock, Flame, Gauge, Ruler, Target, TrendingUp, Trophy } from "lucide-react";

import { AppShell } from "@/components/game/AppShell";
import { Button } from "@/components/ui/button";
import { formatDuration, summarize } from "@/game/stats";
import { useGameStore } from "@/game/store";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Your Snake Stats — Scores, Survival & Records | SNAKE.exe" },
      {
        name: "description",
        content:
          "Track SNAKE.exe performance: games played, highest and average score, best survival time, longest snake, top speed and recent score history.",
      },
      { property: "og:title", content: "Your Stats | SNAKE.exe" },
      {
        property: "og:description",
        content: "Highest score, averages, survival records and a chart of your recent runs.",
      },
    ],
  }),
  component: StatsPage,
});

function StatsPage() {
  const { data, hydrated } = useGameStore();
  const s = summarize(data.history);

  if (!hydrated) {
    return (
      <AppShell title="Stats">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  if (!s.games) {
    return (
      <AppShell title="Stats" subtitle="Nothing to analyse yet.">
        <div className="rounded-2xl border border-border glass p-8 text-center">
          <p className="font-display text-xl font-black">No runs on record</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Play one game and this page fills up with receipts.
          </p>
          <Button asChild className="mt-4">
            <Link to="/play">Play your first run</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  const max = Math.max(...s.lastTen.map((r) => r.score), 1);

  return (
    <AppShell title="Stats" subtitle={`${s.games} runs analysed. No hiding from the numbers.`}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={Trophy} label="Highest score" value={String(s.best)} accent />
        <Stat icon={TrendingUp} label="Average score" value={String(s.average)} />
        <Stat icon={Clock} label="Best survival" value={formatDuration(s.bestSurvivalMs)} />
        <Stat icon={Ruler} label="Longest snake" value={String(s.longestSnake)} />
        <Stat icon={Gauge} label="Top speed" value={`${s.topSpeed}/10`} />
        <Stat icon={Apple} label="Food eaten" value={String(s.totalFood)} />
        <Stat icon={Flame} label="Games played" value={String(s.games)} />
        <Stat icon={Target} label="PB rate" value={`${s.pbRate}%`} />
      </div>

      <section className="mt-5 rounded-2xl border border-border glass p-5">
        <h2 className="font-display text-lg font-black">Last {s.lastTen.length} runs</h2>
        <p className="text-xs text-muted-foreground">
          Bars are relative to your best score in this window ({max}).
        </p>
        <div className="mt-4 flex h-40 items-end gap-2">
          {s.lastTen.map((r, i) => (
            <div key={r.at + "-" + i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
                {r.score}
              </span>
              <div
                className="w-full rounded-t-md"
                style={{
                  height: `${Math.max(4, (r.score / max) * 100)}%`,
                  background: r.isPB
                    ? "linear-gradient(180deg, var(--neon-1), var(--neon-2))"
                    : "var(--secondary)",
                  border: "1px solid var(--border)",
                }}
                title={`${r.score} points · ${formatDuration(r.durationMs)}`}
              />
              <span className="text-[10px] text-muted-foreground">{i + 1}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Gradient bars mark runs that set a personal best.
        </p>
      </section>

      <section className="mt-5 rounded-2xl border border-border glass p-5">
        <h2 className="font-display text-lg font-black">Recent history</h2>
        <ul className="mt-3 divide-y divide-border">
          {[...data.history]
            .slice(-12)
            .reverse()
            .map((r, i) => (
              <li
                key={r.at + "-" + i}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {r.score} pts{" "}
                    {r.isPB && (
                      <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                        PB
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {new Date(r.at).toLocaleDateString()} · {formatDuration(r.durationMs)} ·
                    length {r.length} · {r.difficulty}
                  </p>
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">
                  speed {r.topSpeed}/10
                </span>
              </li>
            ))}
        </ul>
      </section>
    </AppShell>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${accent ? "border-primary/50 bg-primary/10" : "border-border glass"}`}
    >
      <Icon className="h-4 w-4 text-primary" aria-hidden />
      <div className="mt-2 font-display text-2xl font-black tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
