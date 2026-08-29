import { DEFAULT_SETTINGS, type SaveData } from "./types";

const KEY = "snakegz.save.v1";

export function emptySave(): SaveData {
  return {
    version: 1,
    profile: null,
    settings: { ...DEFAULT_SETTINGS },
    history: [],
    achievements: {},
    usedPhrases: [],
    sessionSeed: Math.floor(Math.random() * 1e9),
  };
}

export function loadSave(): SaveData {
  if (typeof window === "undefined") return emptySave();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = emptySave();
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      history: Array.isArray(parsed.history) ? parsed.history : [],
      achievements: parsed.achievements ?? {},
      usedPhrases: Array.isArray(parsed.usedPhrases) ? parsed.usedPhrases.slice(-40) : [],
    };
  } catch {
    return emptySave();
  }
}

export function persistSave(data: SaveData) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked — game still runs in-memory */
  }
}

export function clearSave() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
