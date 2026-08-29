import { createFileRoute } from "@tanstack/react-router";
import { Cloud, Crown } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/game/AppShell";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildBoard, rankReaction, type BoardScope } from "@/game/leaderboard";
import { useGameStore } from "@/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — Daily, Weekly & All-Time Ranks | SNAKE.exe" },
      {
        name: "description",
        content:
          "See where your SNAKE.exe high score lands across global, local, daily, weekly and all-time leaderboards.",
      },
      { property: "og:title", content: "Leaderboard | SNAKE.exe" },
      {
        property: "og:description",
        content: "Daily, weekly and all-time snake rankings with your best score highlighted.",
      },
    ],
  }),
  component: LeaderboardPage,
});

const SCOPES: { id: BoardScope; label: string }[] = [
  { id: "global", label: "Global" },
  { id: "local", label: "Local" },
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "alltime", label: "All-time" },
];

function LeaderboardPage() {
  const { data, hydrated, sfx } = useGameStore();
  const [scope, setScope] = useState<BoardScope>("global");
  const name = data.profile?.name ?? "player";

  const board = useMemo(
    () => buildBoard({ scope, history: data.history, playerName: name, seed: data.sessionSeed }),
    [scope, data.history, name, data.sessionSeed],
  );

  if (!hydrated) {
    return (
      <AppShell title="Leaderboard">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Leaderboard" subtitle="Your real scores, ranked against the regulars.">
      <Tabs
        value={scope}
        onValueChange={(v) => {
          setScope(v as BoardScope);
          sfx("click");
        }}
      >
        <TabsList className="grid w-full grid-cols-5">
          {SCOPES.map((s) => (
            <TabsTrigger key={s.id} value={s.id} className="text-xs sm:text-sm">
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-4 rounded-2xl border border-primary/40 bg-primary/10 p-4">
        <p className="text-sm font-medium">
          {board.playerRank
            ? `Rank #${board.playerRank} of ${board.total}. `
            : "Unranked on this board. "}
          {rankReaction(board.playerRank, board.total, name)}
        </p>
      </div>

      <ol className="mt-4 space-y-2">
        {board.rows.map((row, i) => (
          <li
            key={row.id}
            className={cn(
              "grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3",
              row.isPlayer ? "border-primary bg-primary/15 neon-ring" : "border-border glass",
            )}
          >
            <span className="font-display text-base font-black tabular-nums text-muted-foreground">
              {i === 0 ? <Crown className="h-5 w-5 text-primary" aria-label="First place" /> : `#${i + 1}`}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{row.name}</span>
              {row.isPlayer && (
                <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  That's you
                </span>
              )}
            </span>
            <span className="font-display text-lg font-black tabular-nums">{row.score}</span>
          </li>
        ))}
      </ol>

      <p className="mt-5 flex items-start gap-2 rounded-xl border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
        <Cloud className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Scores are stored on this device. The board reads from a single data source, so it can be
        pointed at a cloud backend later without changing this screen.
      </p>
    </AppShell>
  );
}
