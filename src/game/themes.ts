import type { ThemeId } from "./types";

export interface ThemeDef {
  id: ThemeId;
  name: string;
  blurb: string;
  swatch: [string, string, string];
}

export const THEMES: ThemeDef[] = [
  {
    id: "neon",
    name: "Neon Cyber",
    blurb: "Dark glass, electric cyan, blush magenta.",
    swatch: ["#0d1020", "#4ff0e0", "#ff5ec7"],
  },
  {
    id: "minimal",
    name: "Minimal",
    blurb: "Clean light surfaces, quiet ink blue.",
    swatch: ["#f7f8fa", "#2b4c8c", "#9fd4e3"],
  },
  {
    id: "dark",
    name: "Dark",
    blurb: "Pure focus mode. Grey on grey on grey.",
    swatch: ["#1b1c1f", "#d8d9dc", "#7aa2d8"],
  },
  {
    id: "y2k",
    name: "Y2K",
    blurb: "Bubblegum chrome, frosted early-2000s pop.",
    swatch: ["#f7e2f3", "#ff6fb5", "#6fd8e8"],
  },
  {
    id: "arcade",
    name: "Arcade",
    blurb: "Cabinet amber, sharp corners, coin-op energy.",
    swatch: ["#20213a", "#ffc247", "#f2603c"],
  },
  {
    id: "brainrot",
    name: "Brainrot",
    blurb: "Maximum saturation. Zero thoughts.",
    swatch: ["#2a1240", "#7dff5c", "#ff7a3d"],
  },
  {
    id: "cosmic",
    name: "Cosmic",
    blurb: "Deep space violet with starlight blue.",
    swatch: ["#141026", "#a98bf5", "#83d0ff"],
  },
  {
    id: "toxic",
    name: "Toxic",
    blurb: "Hazard green, radioactive lime.",
    swatch: ["#101f16", "#8dff4b", "#e6ff3d"],
  },
];

export function themeById(id: ThemeId): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
