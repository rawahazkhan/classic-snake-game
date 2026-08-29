import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/game/AppShell";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DIFFICULTIES } from "@/game/difficulty";
import { useGameStore, validateName } from "@/game/store";
import type { ControlsPref, DifficultySetting } from "@/game/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Sound, Controls, Difficulty & Name | SNAKE.exe" },
      {
        name: "description",
        content:
          "Configure SNAKE.exe: player name, starting difficulty, control style, sound and music, haptics, reduced motion and data resets.",
      },
      { property: "og:title", content: "Settings | SNAKE.exe" },
      {
        property: "og:description",
        content: "Every toggle works: audio, haptics, controls, difficulty, motion and resets.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const {
    data,
    hydrated,
    updateSettings,
    setProfileName,
    resetStats,
    resetCustomization,
    hardReset,
    recommendation,
    sfx,
  } = useGameStore();
  const [name, setName] = useState(data.profile?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const s = data.settings;

  if (!hydrated) {
    return (
      <AppShell title="Settings">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateName(name);
    if (!res.ok) {
      setError(res.error ?? "Try another name.");
      return;
    }
    setError(null);
    setProfileName(res.value);
    sfx("click");
    toast.success(`Name updated to ${res.value}`);
  };

  return (
    <AppShell title="Settings" subtitle="Everything here saves instantly to this device.">
      <div className="space-y-4">
        <Section title="Profile">
          <form onSubmit={saveName} className="space-y-2" noValidate>
            <Label htmlFor="name">Player name</Label>
            <div className="flex gap-2">
              <Input
                id="name"
                value={name}
                maxLength={20}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={!!error}
                aria-describedby={error ? "name-err" : undefined}
              />
              <Button type="submit">Save</Button>
            </div>
            {error && (
              <p id="name-err" role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
          </form>
        </Section>

        <Section title="Starting difficulty" desc={recommendation.reason}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {(
              [
                { id: "auto" as DifficultySetting, name: "Auto", blurb: "Recommended for you" },
                ...DIFFICULTIES.map((d) => ({
                  id: d.id as DifficultySetting,
                  name: d.name,
                  blurb: d.blurb,
                })),
              ] as { id: DifficultySetting; name: string; blurb: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={s.difficulty === opt.id}
                onClick={() => {
                  updateSettings({ difficulty: opt.id });
                  sfx("click");
                }}
                className={cn(
                  "rounded-xl border p-3 text-left text-sm transition-colors",
                  s.difficulty === opt.id
                    ? "border-primary bg-primary/15 font-bold"
                    : "border-border bg-card/60 hover:bg-secondary",
                )}
              >
                <span className="block">{opt.name}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {opt.blurb}
                </span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Controls">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "both", label: "Swipe + pad" },
                { id: "swipe", label: "Swipe only" },
                { id: "buttons", label: "Pad only" },
              ] as { id: ControlsPref; label: string }[]
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={s.controls === c.id}
                onClick={() => {
                  updateSettings({ controls: c.id });
                  sfx("click");
                }}
                className={cn(
                  "rounded-xl border p-3 text-sm transition-colors",
                  s.controls === c.id
                    ? "border-primary bg-primary/15 font-bold"
                    : "border-border bg-card/60 hover:bg-secondary",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Keyboard arrows and WASD always work on desktop. Space pauses.
          </p>
        </Section>

        <Section title="Feedback & accessibility">
          <Toggle
            id="sound"
            label="Sound effects"
            desc="Short WebAudio blips for eating, bonuses and crashes."
            checked={s.sound}
            onChange={(v) => {
              updateSettings({ sound: v });
              if (v) sfx("eat");
            }}
          />
          <Toggle
            id="music"
            label="Background music"
            desc="A simple looping arpeggio. Starts after your first interaction."
            checked={s.music}
            onChange={(v) => updateSettings({ music: v })}
          />
          <Toggle
            id="haptics"
            label="Haptics"
            desc="Vibration feedback on supported devices."
            checked={s.haptics}
            onChange={(v) => updateSettings({ haptics: v })}
          />
          <Toggle
            id="motion"
            label="Reduced motion"
            desc="Disables particles, glow pulses and background drift."
            checked={s.reducedMotion}
            onChange={(v) => updateSettings({ reducedMotion: v })}
          />
          <Toggle
            id="grid"
            label="Show board grid"
            desc="Grid lines make judging distance easier."
            checked={s.showGrid}
            onChange={(v) => updateSettings({ showGrid: v })}
          />
        </Section>

        <Section title="Data" desc="Everything is stored locally in this browser.">
          <div className="grid gap-2 sm:grid-cols-3">
            <Confirm
              trigger={<Button variant="outline">Reset stats</Button>}
              title="Reset stats and achievements?"
              body="This deletes every run, record and unlocked achievement. Your name and appearance stay."
              action="Delete stats"
              onConfirm={resetStats}
            />
            <Confirm
              trigger={<Button variant="outline">Reset appearance</Button>}
              title="Reset themes, skins and settings?"
              body="Puts theme, skin, difficulty, audio and accessibility options back to defaults."
              action="Reset settings"
              onConfirm={resetCustomization}
            />
            <Confirm
              trigger={<Button variant="destructive">Delete everything</Button>}
              title="Delete your entire profile?"
              body="Removes your name, stats, achievements and settings from this device. This cannot be undone."
              action="Delete everything"
              onConfirm={hardReset}
            />
          </div>
        </Section>
      </div>
    </AppShell>
  );
}

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border glass p-5">
      <h2 className="font-display text-lg font-black">{title}</h2>
      {desc && <p className="mb-3 mt-0.5 text-xs text-muted-foreground">{desc}</p>}
      <div className={desc ? "" : "mt-3"}>{children}</div>
    </section>
  );
}

function Toggle({
  id,
  label,
  desc,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3 last:border-b-0">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-semibold">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function Confirm({
  trigger,
  title,
  body,
  action,
  onConfirm,
}: {
  trigger: React.ReactNode;
  title: string;
  body: string;
  action: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
