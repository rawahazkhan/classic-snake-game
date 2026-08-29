import { createFileRoute } from "@tanstack/react-router";
import { Lock, Medal } from "lucide-react";

import { AppShell } from "@/components/game/AppShell";
import { ACHIEVEMENTS } from "@/game/achievements";
import { useGameStore } from "@/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/achievements")({
  head: () => ({
    meta: [
      { title: "Achievements — Unlockable Snake Challenges | SNAKE.exe" },
      {
        name: "description",
        content:
          "Unlock SNAKE.exe achievements like First Bite, Touch Grass, Speed Demon, Snake Charmer, Unstoppable and Main Character.",
      },
      { property: "og:title", content: "Achievements | SNAKE.exe" },
      {
        property: "og:description",
        content: "Eight persistent achievements with real unlock criteria and progress states.",
      },
    ],
  }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const { data, hydrated } = useGameStore();
  const unlockedCount = ACHIEVEMENTS.filter((a) => data.achievements[a.id]).length;

  return (
    <AppShell
      title="Achievements"
      subtitle={
        hydrated
          ? `${unlockedCount} of ${ACHIEVEMENTS.length} unlocked. Saved on this device.`
          : "Loading…"
      }
    >
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACHIEVEMENTS.map((a) => {
          const at = data.achievements[a.id];
          const unlocked = Boolean(at);
          return (
            <li
              key={a.id}
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-2xl border p-4",
                unlocked ? "border-primary/60 bg-primary/10" : "border-border glass opacity-80",
              )}
            >
              <span
                className={cn(
                  "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                  unlocked ? "grad-neon text-background" : "bg-secondary text-muted-foreground",
                )}
              >
                {unlocked ? (
                  <Medal className="h-5 w-5" aria-hidden />
                ) : (
                  <Lock className="h-5 w-5" aria-hidden />
                )}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-black">{a.name}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      unlocked
                        ? "bg-primary text-primary-foreground"
                        : "border border-border text-muted-foreground",
                    )}
                  >
                    {unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {unlocked && at
                    ? `Unlocked ${new Date(at).toLocaleDateString()}`
                    : `How: ${a.hint}`}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
