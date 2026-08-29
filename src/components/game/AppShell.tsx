import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Home,
  Palette,
  Settings as SettingsIcon,
  Shirt,
  Trophy,
  Medal,
} from "lucide-react";
import type { ReactNode } from "react";

import { Backdrop } from "./Backdrop";
import { useGameStore } from "@/game/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/skins", label: "Skins", icon: Shirt },
  { to: "/themes", label: "Themes", icon: Palette },
  { to: "/leaderboard", label: "Board", icon: Trophy },
  { to: "/stats", label: "Stats", icon: BarChart3 },
  { to: "/achievements", label: "Awards", icon: Medal },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function AppShell({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { sfx } = useGameStore();

  return (
    <div className="relative min-h-dvh">
      <Backdrop />
      <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-28 pt-5 sm:px-6 sm:pb-10">
        <header className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 rounded-xl"
            onClick={() => sfx("click")}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl grad-neon text-lg font-black text-background">
              S
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-black tracking-tight">
                SNAKE<span className="text-primary">.exe</span>
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                a very online snake game
              </span>
            </span>
          </Link>
          <nav aria-label="Primary" className="hidden sm:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const active = pathname === item.to;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => sfx("click")}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      <item.icon className="h-4 w-4" aria-hidden />
                      <span className="hidden md:inline">{item.label}</span>
                      <span className="sr-only md:hidden">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>

        {title && (
          <div className="mb-5">
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        )}

        <main className="flex-1">{children}</main>
      </div>

      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border glass sm:hidden"
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1 py-1.5">
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <li key={item.to} className="flex-1">
                <Link
                  to={item.to}
                  onClick={() => sfx("click")}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="h-5 w-5" aria-hidden />
                  <span className="truncate">{item.label}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "h-0.5 w-5 rounded-full",
                      active ? "bg-primary" : "bg-transparent",
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
