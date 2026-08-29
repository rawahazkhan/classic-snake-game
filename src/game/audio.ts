/**
 * Tiny WebAudio feedback layer. Nothing is created until the first user
 * gesture calls `unlock()`, so no autoplay warnings and no external assets.
 */

type Sfx = "eat" | "bonus" | "slow" | "die" | "click" | "unlock" | "start";

let ctx: AudioContext | null = null;
let musicGain: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ac();
}

function tone(freq: number, dur: number, type: OscillatorType, gain = 0.06, delay = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSfx(name: Sfx, enabled: boolean) {
  if (!enabled) return;
  switch (name) {
    case "eat":
      tone(660, 0.09, "triangle");
      break;
    case "bonus":
      tone(760, 0.09, "square", 0.05);
      tone(1140, 0.12, "square", 0.04, 0.07);
      break;
    case "slow":
      tone(420, 0.16, "sine", 0.06);
      tone(280, 0.2, "sine", 0.05, 0.08);
      break;
    case "die":
      tone(220, 0.22, "sawtooth", 0.05);
      tone(120, 0.35, "sawtooth", 0.05, 0.12);
      break;
    case "click":
      tone(520, 0.045, "sine", 0.035);
      break;
    case "unlock":
      tone(660, 0.1, "triangle", 0.05);
      tone(880, 0.1, "triangle", 0.05, 0.09);
      tone(1320, 0.16, "triangle", 0.045, 0.18);
      break;
    case "start":
      tone(440, 0.08, "triangle", 0.05);
      tone(660, 0.12, "triangle", 0.045, 0.08);
      break;
  }
}

const MUSIC_NOTES = [196, 262, 294, 330, 262, 349, 330, 294];

export function setMusic(on: boolean) {
  const a = ac();
  if (!a) return;
  if (!on) {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    if (musicGain) {
      musicGain.gain.setTargetAtTime(0, a.currentTime, 0.1);
      musicGain = null;
    }
    return;
  }
  if (musicTimer) return;
  musicGain = a.createGain();
  musicGain.gain.value = 0.025;
  musicGain.connect(a.destination);
  let i = 0;
  const play = () => {
    const g = musicGain;
    const cur = ac();
    if (!g || !cur) return;
    const osc = cur.createOscillator();
    const eg = cur.createGain();
    osc.type = "sine";
    osc.frequency.value = MUSIC_NOTES[i % MUSIC_NOTES.length];
    eg.gain.setValueAtTime(0.0001, cur.currentTime);
    eg.gain.exponentialRampToValueAtTime(1, cur.currentTime + 0.05);
    eg.gain.exponentialRampToValueAtTime(0.0001, cur.currentTime + 0.5);
    osc.connect(eg).connect(g);
    osc.start();
    osc.stop(cur.currentTime + 0.55);
    i++;
  };
  play();
  musicTimer = setInterval(play, 620);
}

export function haptic(enabled: boolean, ms = 12) {
  if (!enabled || typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* unsupported */
  }
}
