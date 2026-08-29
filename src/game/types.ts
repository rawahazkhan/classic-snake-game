export type ThemeId =
  | "neon"
  | "minimal"
  | "dark"
  | "y2k"
  | "arcade"
  | "brainrot"
  | "cosmic"
  | "toxic";

export type SkinId =
  | "classic"
  | "neon"
  | "fire"
  | "ice"
  | "galaxy"
  | "cyberpunk"
  | "toxic"
  | "rainbow"
  | "lava"
  | "chrome"
  | "pixel"
  | "meme"
  | "glitch"
  | "golden"
  | "holo";

export type DifficultyId = "chill" | "normal" | "fast" | "insane";
export type DifficultySetting = DifficultyId | "auto";
export type ControlsPref = "both" | "swipe" | "buttons";

export interface Profile {
  name: string;
  createdAt: number;
  lastPlayed: number | null;
}

export interface Settings {
  theme: ThemeId;
  skin: SkinId;
  difficulty: DifficultySetting;
  sound: boolean;
  music: boolean;
  haptics: boolean;
  reducedMotion: boolean;
  controls: ControlsPref;
  showGrid: boolean;
}

export interface GameRecord {
  at: number;
  score: number;
  durationMs: number;
  length: number;
  foodEaten: number;
  topSpeed: number;
  difficulty: DifficultyId;
  isPB: boolean;
}

export interface SaveData {
  version: number;
  profile: Profile | null;
  settings: Settings;
  history: GameRecord[];
  achievements: Record<string, number>;
  usedPhrases: string[];
  sessionSeed: number;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "neon",
  skin: "classic",
  difficulty: "auto",
  sound: true,
  music: false,
  haptics: true,
  reducedMotion: false,
  controls: "both",
  showGrid: true,
};
