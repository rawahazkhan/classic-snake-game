import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/game/AppShell";
import { SKINS, skinColorAt, type SkinDef } from "@/game/skins";
import { useGameStore } from "@/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/skins")({
  head: () => ({
    meta: [
      { title: "Snake Skins — 15 Looks for Your Snake | SNAKE.exe" },
      {
        name: "description",
        content:
          "Equip one of 15 snake skins in SNAKE.exe: Classic Green, Neon, Fire, Ice, Galaxy, Cyberpunk, Toxic, Rainbow, Lava, Chrome, Pixel, Meme, Glitch, Golden and Holographic.",
      },
      { property: "og:title", content: "Snake Skins | SNAKE.exe" },
      {
        property: "og:description",
        content: "15 selectable snake skins, previewed live and applied instantly in game.",
      },
    ],
  }),
  component: SkinsPage,
});

function SkinsPage() {
  const { data, updateSettings, sfx, buzz } = useGameStore();
  const selected = data.settings.skin;

  return (
    <AppShell title="Skins" subtitle="Pick a look. It applies to your snake immediately.">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SKINS.map((skin) => {
          const active = skin.id === selected;
          return (
            <li key={skin.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  updateSettings({ skin: skin.id });
                  sfx("click");
                  buzz(14);
                  toast.success(`${skin.name} equipped`);
                }}
                className={cn(
                  "w-full rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5",
                  active ? "border-primary bg-primary/10 neon-ring" : "border-border glass",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-display text-lg font-black">
                        {skin.name}
                      </span>
                      {active && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                          <Check className="h-3 w-3" aria-hidden /> Equipped
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{skin.blurb}</p>
                  </div>
                </div>
                <SkinPreview skin={skin} />
              </button>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}

function SkinPreview({ skin }: { skin: SkinDef }) {
  const segments = 8;
  return (
    <div
      className="mt-3 flex items-center gap-1.5 rounded-xl border border-border p-3"
      style={{ background: "var(--board)" }}
      aria-hidden
    >
      {Array.from({ length: segments }).map((_, i) => {
        const t = i / (segments - 1);
        const color = i === 0 ? skin.head : skinColorAt(skin, t);
        return (
          <span
            key={i}
            className="h-6 w-6 shrink-0"
            style={{
              background: color,
              borderRadius: skin.style === "pixel" ? 2 : 8,
              boxShadow: skin.glow ? `0 0 ${skin.glow}px ${color}` : undefined,
              opacity: 1 - t * 0.15,
            }}
          />
        );
      })}
      <span
        className="ml-auto h-4 w-4 shrink-0 rounded-full"
        style={{ background: "var(--neon-2)", boxShadow: "0 0 12px var(--neon-2)" }}
      />
    </div>
  );
}
