import type { SkinId } from "./types";

export interface SkinDef {
  id: SkinId;
  name: string;
  blurb: string;
  /** Ordered gradient stops used head -> tail. */
  colors: string[];
  head: string;
  glow: number;
  /** Optional rendering trait for the canvas renderer. */
  style?: "pixel" | "emoji" | "glitch" | "metal";
  glyph?: string;
}

export const SKINS: SkinDef[] = [
  {
    id: "classic",
    name: "Classic Green",
    blurb: "The original. Respectfully undefeated.",
    colors: ["#5fd85f", "#2f9e44"],
    head: "#8ef58e",
    glow: 6,
  },
  {
    id: "neon",
    name: "Neon",
    blurb: "Runs on electricity and bad decisions.",
    colors: ["#4ff0e0", "#3d7bff"],
    head: "#b6fff7",
    glow: 18,
  },
  {
    id: "fire",
    name: "Fire",
    blurb: "Hot streak, literally.",
    colors: ["#ffd84d", "#ff5722"],
    head: "#fff3b0",
    glow: 16,
  },
  {
    id: "ice",
    name: "Ice",
    blurb: "Cold blooded gameplay.",
    colors: ["#dff6ff", "#5cc8ff"],
    head: "#ffffff",
    glow: 14,
  },
  {
    id: "galaxy",
    name: "Galaxy",
    blurb: "Made of stardust and ambition.",
    colors: ["#c08bff", "#3a2a9c"],
    head: "#f0dcff",
    glow: 18,
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    blurb: "Chrome spine, magenta soul.",
    colors: ["#ff4fd8", "#00e5ff"],
    head: "#ffe3fb",
    glow: 20,
  },
  {
    id: "toxic",
    name: "Toxic",
    blurb: "Handle with gloves.",
    colors: ["#b6ff3d", "#3f8f16"],
    head: "#eaffb0",
    glow: 16,
  },
  {
    id: "rainbow",
    name: "Rainbow",
    blurb: "Every segment a different mood.",
    colors: ["#ff5f6d", "#ffc371", "#4ff0e0", "#7a5cff"],
    head: "#ffffff",
    glow: 12,
  },
  {
    id: "lava",
    name: "Lava",
    blurb: "Molten core, cracked crust.",
    colors: ["#ff9d00", "#8a1200"],
    head: "#ffe08a",
    glow: 18,
  },
  {
    id: "chrome",
    name: "Chrome",
    blurb: "Reflective. Expensive. Slippery.",
    colors: ["#f2f5f8", "#7d8a99"],
    head: "#ffffff",
    glow: 10,
    style: "metal",
  },
  {
    id: "pixel",
    name: "Pixel",
    blurb: "8-bit crunch, no anti-aliasing allowed.",
    colors: ["#7ee081", "#2d6a34"],
    head: "#d6ffd6",
    glow: 0,
    style: "pixel",
  },
  {
    id: "meme",
    name: "Emoji / Meme",
    blurb: "It's giving reptile influencer.",
    colors: ["#8bd450", "#3f8f16"],
    head: "#d9ff9e",
    glow: 8,
    style: "emoji",
    glyph: "🐍",
  },
  {
    id: "glitch",
    name: "Glitch",
    blurb: "Corrupted save file aesthetic.",
    colors: ["#00ffc8", "#ff008c"],
    head: "#e9fffb",
    glow: 14,
    style: "glitch",
  },
  {
    id: "golden",
    name: "Golden",
    blurb: "For players with main-character money.",
    colors: ["#ffe57a", "#b8860b"],
    head: "#fff8d6",
    glow: 16,
    style: "metal",
  },
  {
    id: "holo",
    name: "Holographic",
    blurb: "Shifts colour as you slither.",
    colors: ["#a0f0ff", "#ffb3f0", "#c9ffa0"],
    head: "#ffffff",
    glow: 16,
  },
];

export function skinById(id: SkinId): SkinDef {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}

/** Interpolate a skin's palette at t in [0,1] (0 = head, 1 = tail). */
export function skinColorAt(skin: SkinDef, t: number): string {
  const c = skin.colors;
  if (c.length === 1) return c[0];
  const x = Math.max(0, Math.min(0.999, t)) * (c.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  return mix(c[i], c[i + 1], f);
}

function mix(a: string, b: string, t: number): string {
  const pa = hex(a);
  const pb = hex(b);
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hex(h: string): [number, number, number] {
  const s = h.replace("#", "");
  const full =
    s.length === 3
      ? s
          .split("")
          .map((c) => c + c)
          .join("")
      : s;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}
