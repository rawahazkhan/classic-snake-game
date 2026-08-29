import { useGameStore } from "@/game/store";

/** Subtle animated ambience behind every screen. Disabled by reduced motion. */
export function Backdrop() {
  const { data } = useGameStore();
  const still = data.settings.reducedMotion;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-background" />
      <div
        className={`absolute -left-32 -top-24 h-[52vh] w-[52vh] rounded-full opacity-35 blur-3xl ${
          still ? "" : "bg-orb"
        }`}
        style={{ background: "radial-gradient(circle, var(--neon-1), transparent 65%)" }}
      />
      <div
        className={`absolute -right-28 top-1/3 h-[46vh] w-[46vh] rounded-full opacity-30 blur-3xl ${
          still ? "" : "bg-orb"
        }`}
        style={{
          background: "radial-gradient(circle, var(--neon-2), transparent 65%)",
          animationDelay: "-6s",
        }}
      />
      <div
        className={`absolute bottom-[-18vh] left-1/4 h-[40vh] w-[40vh] rounded-full opacity-20 blur-3xl ${
          still ? "" : "bg-orb"
        }`}
        style={{
          background: "radial-gradient(circle, var(--primary), transparent 65%)",
          animationDelay: "-11s",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
    </div>
  );
}
