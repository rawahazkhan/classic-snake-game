import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Home, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { Backdrop } from "@/components/game/Backdrop";
import { SnakeGame, type FinishedRun } from "@/components/game/SnakeGame";
import { Button } from "@/components/ui/button";
import { difficultyById } from "@/game/difficulty";
import { formatDuration } from "@/game/stats";
import { useGameStore, type RunResult } from "@/game/store";

export const Route = createFileRoute("/play")({
  head: () => ({
    meta: [
      { title: "Play SNAKE.exe — Fast, Responsive Snake in Your Browser" },
      {
        name: "description",
        content:
          "Play a full run of SNAKE.exe with swipe and keyboard controls, bonus collectibles, combo multipliers and adaptive speed.",
      },
      { property: "og:title", content: "Play SNAKE.exe" },
      {
        property: "og:description",
        content: "Swipe, dodge, grow. Bonus pickups, combos and adaptive speed in every run.",
      },
    ],
  }),
  component: PlayPage,
});

function PlayPage() {
  const { data, hydrated, best, activeDifficulty, recordGame, sfx } = useGameStore();
  const navigate = useNavigate();
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);

  useEffect(() => {
    if (hydrated && !data.profile) void navigate({ to: "/" });
  }, [hydrated, data.profile, navigate]);

  if (!hydrated || !data.profile) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  const diff = difficultyById(activeDifficulty);

  const onFinish = (run: FinishedRun) => {
    setResult(recordGame(run));
  };

  const again = () => {
    sfx("click");
    setResult(null);
    setRunKey((k) => k + 1);
  };

  return (
    <div className="relative min-h-dvh">
      <Backdrop />
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-4 px-3 py-4 sm:px-6">
        <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <Button asChild variant="ghost" size="icon" aria-label="Back to home">
            <Link to="/">
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </Link>
          </Button>
          <div className="min-w-0 text-center">
            <p className="truncate font-display text-base font-black">{data.profile.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {diff.name} · best {best}
            </p>
          </div>
          <Button asChild variant="ghost" size="icon" aria-label="Leaderboard">
            <Link to="/leaderboard">
              <Trophy className="h-5 w-5" aria-hidden />
            </Link>
          </Button>
        </header>

        <SnakeGame difficulty={activeDifficulty} onFinish={onFinish} runKey={runKey} />
      </div>

      {result && <GameOver result={result} best={best} onAgain={again} />}
    </div>
  );
}

function GameOver({
  result,
  best,
  onAgain,
}: {
  result: RunResult;
  best: number;
  onAgain: () => void;
}) {
  const { data } = useGameStore();
  const { record, isPB, previousBest, commentary } = result;
  const delta = record.score - previousBest;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Run results"
      className="fixed inset-0 z-50 grid place-items-center bg-background/85 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md animate-pop-in rounded-3xl border border-border glass p-5 neon-ring sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {isPB ? "New personal best" : "Run over"}
        </p>
        <h2 className="mt-1 font-display text-3xl font-black tracking-tight">
          {data.profile?.name}
        </h2>

        <div className="mt-4 rounded-2xl border border-primary/50 bg-primary/10 p-4 text-center">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Final score
          </div>
          <div className="font-display text-5xl font-black text-primary neon-text tabular-nums">
            {record.score}
          </div>
          <div className="mt-1 text-xs font-medium">
            {isPB ? (
              <span className="text-primary">
                +{delta} over your old record of {previousBest}
              </span>
            ) : delta === 0 ? (
              <span className="text-muted-foreground">Exactly tied your best. Uncanny.</span>
            ) : (
              <span className="text-muted-foreground">
                {Math.abs(delta)} short of your best ({Math.max(best, previousBest)})
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <Cell label="Length" value={String(record.length)} />
          <Cell label="Survived" value={formatDuration(record.durationMs)} />
          <Cell label="Top speed" value={`${record.topSpeed}/10`} />
        </div>

        <p className="mt-4 rounded-xl border border-border bg-secondary/60 p-3 text-sm font-medium">
          {commentary}
        </p>

        <div className="mt-5 grid gap-2">
          <Button size="lg" className="h-12 text-base font-bold" onClick={onAgain}>
            <RotateCcw className="mr-2 h-4 w-4" aria-hidden /> Play again
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button asChild variant="secondary">
              <Link to="/leaderboard">
                <Trophy className="mr-1 h-4 w-4" aria-hidden /> Leaderboard
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/">
                <Home className="mr-1 h-4 w-4" aria-hidden /> Home
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card/60 p-2.5 text-center">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-display text-base font-black tabular-nums">{value}</div>
    </div>
  );
}
