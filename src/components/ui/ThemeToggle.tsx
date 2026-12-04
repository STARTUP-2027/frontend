"use client";

import React, { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeMode } from "../../app/theme";

const MODES: Array<{ id: ThemeMode; label: string; icon: React.ReactNode }> = [
  { id: "light", label: "Light", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "dark", label: "Dark", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system", label: "System", icon: <Monitor className="w-3.5 h-3.5" /> },
];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-8 w-24 rounded-xl bg-[var(--elevated)]" aria-hidden="true" />;
  }

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className="inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-[var(--elevated)] border border-[var(--border)]"
    >
      {MODES.map((m) => {
        const active = theme === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => setTheme(m.id)}
            aria-label={`${m.label} theme`}
            aria-pressed={active}
            title={`${m.label} theme`}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              active
                ? "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]"
                : "text-[var(--muted)] hover:text-[var(--text)] border border-transparent"
            }`}
          >
            {m.icon}
            {!compact && <span>{m.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
