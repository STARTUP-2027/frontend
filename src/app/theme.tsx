"use client";

import { useTheme as useNextTheme } from "next-themes";
import { type ReactNode } from "react";

export type ThemeMode = "light" | "dark" | "system";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useTheme() {
  const { theme, setTheme, resolvedTheme } = useNextTheme();
  const dark = resolvedTheme === "dark";

  const setDark = (nextDark: boolean) => {
    setTheme(nextDark ? "dark" : "light");
  };

  return {
    dark,
    setDark,
    theme: (theme as ThemeMode) || "system",
    setTheme: (next: ThemeMode) => setTheme(next),
    resolvedTheme: (resolvedTheme as "light" | "dark") || "light",
  };
}
