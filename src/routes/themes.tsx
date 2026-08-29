import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/game/AppShell";
import { useGameStore } from "@/game/store";
import { THEMES } from "@/game/themes";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/themes")({
  head: () => ({
    meta: [
      { title: "Themes — Neon Cyber, Y2K, Arcade & More | SNAKE.exe" },
      {
        name: "description",
        content:
          "Switch the entire look of SNAKE.exe between eight themes: Neon Cyber, Minimal, Dark, Y2K, Arcade, Brainrot, Cosmic and Toxic.",
      },
      { property: "og:title", content: "Themes | SNAKE.exe" },
      {
        property: "og:description",
        content: "Eight complete UI themes applied across menus, board, controls and results.",
      },
    ],
  }),
  component: ThemesPage,
});

function ThemesPage() {
  const { data, updateSettings, sfx, buzz } = useGameStore();
  const selected = data.settings.theme;

  return (
    <AppShell
      title="Themes"
      subtitle="Applies everywhere: menus, board, controls, results and notifications."
    >
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {THEMES.map((theme) => {
          const active = theme.id === selected;
          return (
            <li key={theme.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  updateSettings({ theme: theme.id });
                  sfx("click");
                  buzz(14);
                  toast.success(`${theme.name} theme applied`);
                }}
                className={cn(
                  "w-full rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5",
                  active ? "border-primary bg-primary/10 neon-ring" : "border-border glass",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-lg font-black">{theme.name}</span>
                  {active && (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                      <Check className="h-3 w-3" aria-hidden /> Active
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{theme.blurb}</p>
                <div className="mt-3 flex gap-2" aria-hidden>
                  {theme.swatch.map((c) => (
                    <span
                      key={c}
                      className="h-9 flex-1 rounded-lg border border-border"
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
