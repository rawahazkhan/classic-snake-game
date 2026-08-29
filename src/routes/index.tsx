import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart3,
  Gauge,
  Medal,
  Palette,
  Play,
  Settings as SettingsIcon,
  Shirt,
  Trophy,
} from "lucide-react";

import { AppShell } from "@/components/game/AppShell";
import { Onboarding } from "@/components/game/Onboarding";
import { Button } from "@/components/ui/button";
import { difficultyById } from "@/game/difficulty";
import { skinById } from "@/game/skins";
import { summarize } from "@/game/stats";
import { useGameStore } from "@/game/store";
import { themeById } from "@/game/themes";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SNAKE.exe — Gen Z Snake Game with Skins, Stats & Roasts" },
      {
        name: "description",
        content:
          "Play SNAKE.exe: a modern, mobile-first take on classic Snake with 15 skins, 8 themes, adaptive difficulty, achievements, leaderboards and unhinged commentary.",
      },
      { property: "og:title", content: "SNAKE.exe — Gen Z Snake Game" },
      {
        property: "og:description",
        content:
          "Classic Snake, rebuilt: neon skins, switchable themes, adaptive difficulty and a commentary engine that roasts every run.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { data, hydrated, best, recommendation, activeDifficulty, welcomeBack, dismissWelcome } =
    useGameStore();

  if (!hydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background">
        <p className="text-sm text-muted-foreground">Loading your save…</p>
      </div>
    );
  }

  if (!data.profile) return <Onboarding />;

  const stats = summarize(data.history);
  const diff = difficultyById(activeDifficulty);
  const skin = skinById(data.settings.skin);
  const theme = themeById(data.settings.theme);

  return (
    <AppShell>
      <div className="space-y-5">
        {welcomeBack && (
          <div className="flex animate-pop-in items-start justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4">
            <p className="text-sm font-medium">{welcomeBack}</p>
            <button
              onClick={dismissWelcome}
              className="rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Dismiss
            </button>
          </div>
        )}

        <section className="rounded-3xl border border-border glass p-5 neon-ring sm:p-7">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Player
              </p>
              <h1 className="truncate font-display text-3xl font-black tracking-tight sm:text-5xl">
                {data.profile.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.games} game{stats.games === 1 ? "" : "s"} · {theme.name} theme ·{" "}
                {skin.name} skin
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-primary/50 bg-primary/10 px-4 py-3 text-center">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                High score
              </div>
              <div className="font-display text-3xl font-black text-primary neon-text tabular-nums">
                {best}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            <Mini label="Avg score" value={String(stats.average)} />
            <Mini label="Longest snake" value={String(stats.longestSnake)} />
            <Mini label="Food eaten" value={String(stats.totalFood)} />
          </div>

          <Button asChild size="lg" className="mt-6 h-14 w-full text-base font-bold">
            <Link to="/play">
              <Play className="mr-2 h-5 w-5" aria-hidden />
              Play now
            </Link>
          </Button>
        </section>

        <section className="rounded-3xl border border-border glass p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
            <Gauge className="h-4 w-4" aria-hidden />
            Recommended difficulty
          </div>
          <p className="mt-2 font-display text-2xl font-black">
            {diff.name}
            <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {data.settings.difficulty === "auto"
                ? `auto · ${recommendation.confidence} confidence`
                : "manual override"}
            </span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{recommendation.reason}</p>
          <p className="mt-2 rounded-xl border border-border bg-secondary/60 p-3 text-sm font-medium">
            {recommendation.roast}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{diff.blurb}</p>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NavCard to="/skins" icon={Shirt} title="Skins" desc={`${skin.name} equipped`} />
          <NavCard to="/themes" icon={Palette} title="Themes" desc={`${theme.name} active`} />
          <NavCard to="/leaderboard" icon={Trophy} title="Leaderboard" desc="Where you rank" />
          <NavCard to="/stats" icon={BarChart3} title="Stats" desc="The receipts" />
          <NavCard to="/achievements" icon={Medal} title="Achievements" desc="8 to unlock" />
          <NavCard to="/settings" icon={SettingsIcon} title="Settings" desc="Make it yours" />
        </section>
      </div>
    </AppShell>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card/60 p-3 text-center">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-display text-xl font-black tabular-nums">{value}</div>
    </div>
  );
}

function NavCard({
  to,
  icon: Icon,
  title,
  desc,
}: {
  to: string;
  icon: typeof Trophy;
  title: string;
  desc: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-border glass p-4 transition-transform hover:-translate-y-0.5"
    >
      <Icon className="h-5 w-5 text-primary" aria-hidden />
      <div className="mt-2 font-display text-base font-bold">{title}</div>
      <div className="truncate text-xs text-muted-foreground">{desc}</div>
    </Link>
  );
}
