import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { ACHIEVEMENTS, evaluateAchievements } from "./achievements";
import { haptic, playSfx, setMusic, unlockAudio } from "./audio";
import { categorizeRun, contextFor, pickCommentary } from "./commentary";
import { recommendDifficulty, resolveDifficulty, type Recommendation } from "./difficulty";
import { clearSave, emptySave, loadSave, persistSave } from "./storage";
import {
  DEFAULT_SETTINGS,
  type DifficultyId,
  type GameRecord,
  type SaveData,
  type Settings,
} from "./types";

export interface RunResult {
  record: GameRecord;
  commentary: string;
  previousBest: number;
  isPB: boolean;
  unlocked: string[];
}

interface StoreValue {
  data: SaveData;
  hydrated: boolean;
  best: number;
  totalFood: number;
  recommendation: Recommendation;
  activeDifficulty: DifficultyId;
  setProfileName: (name: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  recordGame: (r: Omit<GameRecord, "isPB" | "at">) => RunResult;
  resetStats: () => void;
  resetCustomization: () => void;
  hardReset: () => void;
  sfx: (n: Parameters<typeof playSfx>[0]) => void;
  buzz: (ms?: number) => void;
  welcomeBack: string | null;
  dismissWelcome: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

export function validateName(raw: string): { ok: boolean; error?: string; value: string } {
  const value = raw.trim().replace(/\s+/g, " ");
  if (value.length < 2) return { ok: false, error: "At least 2 characters.", value };
  if (value.length > 16) return { ok: false, error: "Keep it under 17 characters.", value };
  if (!/^[\p{L}\p{N} _.'-]+$/u.test(value))
    return { ok: false, error: "Letters, numbers, spaces and - _ . ' only.", value };
  return { ok: true, value };
}

export function GameStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SaveData>(() => emptySave());
  const [hydrated, setHydrated] = useState(false);
  const [welcomeBack, setWelcomeBack] = useState<string | null>(null);
  const usedRef = useRef<string[]>([]);

  useEffect(() => {
    const loaded = loadSave();
    setData(loaded);
    usedRef.current = loaded.usedPhrases;
    setHydrated(true);
    if (loaded.profile && loaded.history.length > 0) {
      const best = Math.max(...loaded.history.map((r) => r.score));
      const { text } = pickCommentary(
        "returning",
        loaded.profile.name,
        {
          score: 0,
          best,
          length: 0,
          seconds: 0,
          games: loaded.history.length,
          delta: 0,
        },
        loaded.usedPhrases,
      );
      setWelcomeBack(text);
    }
  }, []);

  useEffect(() => {
    if (hydrated) persistSave(data);
  }, [data, hydrated]);

  // Theme + motion applied at the document level so every surface follows.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.documentElement;
    el.dataset.theme = data.settings.theme;
    el.dataset.reducedMotion = String(data.settings.reducedMotion);
  }, [data.settings.theme, data.settings.reducedMotion]);

  useEffect(() => {
    if (!hydrated) return;
    setMusic(data.settings.music);
    return () => setMusic(false);
  }, [data.settings.music, hydrated]);

  const best = useMemo(
    () => (data.history.length ? Math.max(...data.history.map((r) => r.score)) : 0),
    [data.history],
  );
  const totalFood = useMemo(
    () => data.history.reduce((a, r) => a + r.foodEaten, 0),
    [data.history],
  );

  const recommendation = useMemo(
    () => recommendDifficulty(data.history, data.profile?.name ?? "player"),
    [data.history, data.profile?.name],
  );
  const activeDifficulty = resolveDifficulty(data.settings.difficulty, recommendation);

  const sfx = useCallback(
    (n: Parameters<typeof playSfx>[0]) => {
      unlockAudio();
      playSfx(n, data.settings.sound);
    },
    [data.settings.sound],
  );

  const buzz = useCallback(
    (ms = 12) => haptic(data.settings.haptics, ms),
    [data.settings.haptics],
  );

  const setProfileName = useCallback((name: string) => {
    setData((d) => ({
      ...d,
      profile: d.profile
        ? { ...d.profile, name }
        : { name, createdAt: Date.now(), lastPlayed: null },
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const recordGame = useCallback<StoreValue["recordGame"]>(
    (partial) => {
      const previousBest = best;
      const record: GameRecord = {
        ...partial,
        at: Date.now(),
        isPB: partial.score > previousBest,
      };
      const history = [...data.history, record].slice(-300);
      const category = categorizeRun({ record, previousBest, history });
      const ctx = contextFor(
        record,
        previousBest,
        history.length,
        history.length > 1 ? history[history.length - 2].score : 0,
      );
      const name = data.profile?.name ?? "player";
      const { text, key } = pickCommentary(category, name, ctx, usedRef.current);
      usedRef.current = [...usedRef.current, key].slice(-24);

      const newTotalFood = history.reduce((a, r) => a + r.foodEaten, 0);
      const newBest = Math.max(previousBest, record.score);
      const newly = evaluateAchievements(
        { history, latest: record, totalFood: newTotalFood, best: newBest },
        data.achievements,
      );
      const achievements = { ...data.achievements };
      for (const a of newly) achievements[a.id] = Date.now();

      setData((d) => ({
        ...d,
        history,
        achievements,
        usedPhrases: usedRef.current,
        profile: d.profile ? { ...d.profile, lastPlayed: Date.now() } : d.profile,
      }));

      if (newly.length) {
        newly.forEach((a, i) => {
          setTimeout(() => {
            playSfx("unlock", data.settings.sound);
            toast.success(`Achievement unlocked — ${a.def.name}`, {
              description: a.def.description,
            });
          }, 400 + i * 700);
        });
      }

      return {
        record,
        commentary: text,
        previousBest,
        isPB: record.isPB,
        unlocked: newly.map((n) => n.id),
      };
    },
    [best, data.achievements, data.history, data.profile, data.settings.sound],
  );

  const resetStats = useCallback(() => {
    setData((d) => ({ ...d, history: [], achievements: {} }));
    toast.success("Stats and achievements cleared", {
      description: "Fresh start. No witnesses.",
    });
  }, []);

  const resetCustomization = useCallback(() => {
    setData((d) => ({ ...d, settings: { ...DEFAULT_SETTINGS } }));
    toast.success("Appearance and settings reset to defaults");
  }, []);

  const hardReset = useCallback(() => {
    clearSave();
    const fresh = emptySave();
    usedRef.current = [];
    setData(fresh);
    toast.success("Everything wiped", { description: "Profile deleted. Who were you again?" });
  }, []);

  const value: StoreValue = {
    data,
    hydrated,
    best,
    totalFood,
    recommendation,
    activeDifficulty,
    setProfileName,
    updateSettings,
    recordGame,
    resetStats,
    resetCustomization,
    hardReset,
    sfx,
    buzz,
    welcomeBack,
    dismissWelcome: () => setWelcomeBack(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGameStore(): StoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useGameStore must be used inside GameStoreProvider");
  return v;
}

export function useAchievementState() {
  const { data, totalFood, best } = useGameStore();
  return ACHIEVEMENTS.map((def) => ({
    def,
    unlockedAt: data.achievements[def.id] ?? null,
    progressCtx: { history: data.history, latest: null, totalFood, best },
  }));
}
