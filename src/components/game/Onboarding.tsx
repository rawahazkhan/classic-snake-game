import { ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Backdrop } from "./Backdrop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGameStore, validateName } from "@/game/store";

export function Onboarding() {
  const { setProfileName, sfx, buzz } = useGameStore();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [greeting, setGreeting] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateName(value);
    if (!res.ok) {
      setError(res.error ?? "Try another name.");
      sfx("click");
      return;
    }
    setError(null);
    setGreeting(res.value);
    sfx("unlock");
    buzz(30);
    setTimeout(() => {
      setProfileName(res.value);
      toast.success(`Welcome, ${res.value}`, {
        description: "Profile saved locally. You can rename yourself in Settings.",
      });
    }, 1200);
  };

  return (
    <div className="relative grid min-h-dvh place-items-center px-4 py-10">
      <Backdrop />
      <div className="w-full max-w-md animate-pop-in rounded-3xl border border-border glass p-6 neon-ring sm:p-8">
        {greeting ? (
          <div className="text-center">
            <div className="mx-auto grid h-16 w-16 animate-pop-in place-items-center rounded-2xl grad-neon text-2xl font-black text-background">
              🐍
            </div>
            <h1 className="mt-5 font-display text-3xl font-black neon-text">
              Welcome, {greeting}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Loading your profile, your stats and a concerning amount of commentary…
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <Sparkles className="h-4 w-4" aria-hidden />
              First launch
            </div>
            <h1 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl">
              SNAKE<span className="text-primary">.exe</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Classic snake, rebuilt for people who are extremely online. Pick a name — it shows
              up on the leaderboard and in every roast you're about to receive.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-3" noValidate>
              <Label htmlFor="player-name" className="text-sm font-semibold">
                Player name
              </Label>
              <Input
                id="player-name"
                value={value}
                autoFocus
                autoComplete="nickname"
                maxLength={20}
                placeholder="e.g. pixelgremlin"
                aria-invalid={!!error}
                aria-describedby={error ? "name-error" : "name-hint"}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(null);
                }}
              />
              {error ? (
                <p id="name-error" role="alert" className="text-sm font-medium text-destructive">
                  {error}
                </p>
              ) : (
                <p id="name-hint" className="text-xs text-muted-foreground">
                  2–16 characters. Letters, numbers, spaces and - _ . ' are fine.
                </p>
              )}
              <Button type="submit" size="lg" className="w-full">
                Enter the arena
                <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
