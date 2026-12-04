"use client";

import React from "react";

export type StatTone = "primary" | "accent" | "success" | "warning" | "neutral";

const TONE_ICON_BG: Record<StatTone, string> = {
  primary: "bg-[var(--accent-soft)] text-[var(--primary)]",
  accent: "bg-[#22D3EE]/12 text-[#0E7490] dark:text-[#22D3EE]",
  success: "bg-[#34D399]/12 text-[#047857] dark:text-[#34D399]",
  warning: "bg-[#FBBF24]/15 text-[#B45309] dark:text-[#FBBF24]",
  neutral: "bg-[var(--elevated)] text-[var(--muted)]",
};

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  tone?: StatTone;
  className?: string;
}

/**
 * Responsive stat card with tabular numbers and no value truncation.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`astra-card p-4 sm:p-5 flex items-start justify-between gap-3 min-w-0 ${className}`}
    >
      <div className="space-y-1 min-w-0">
        <div className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
          {label}
        </div>
        <div className="text-2xl font-bold text-[var(--text)] tabular-nums leading-tight break-words">
          {value}
        </div>
        {hint && <div className="text-xs text-[var(--muted)] leading-snug">{hint}</div>}
      </div>
      {icon && (
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONE_ICON_BG[tone]}`}
        >
          {icon}
        </div>
      )}
    </div>
  );
}
