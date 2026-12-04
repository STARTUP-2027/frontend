"use client";

import React from "react";

export type BadgeVariant = "neutral" | "primary" | "accent" | "success" | "warning" | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-[var(--elevated)] text-[var(--muted)] border-[var(--border)]",
  primary: "bg-[var(--accent-soft)] text-[var(--primary)] border-[var(--primary)]/25",
  accent: "bg-[#22D3EE]/12 text-[#0E7490] dark:text-[#22D3EE] border-[#22D3EE]/30",
  success: "bg-[#34D399]/12 text-[#047857] dark:text-[#34D399] border-[#34D399]/30",
  warning: "bg-[#FBBF24]/15 text-[#B45309] dark:text-[#FBBF24] border-[#FBBF24]/30",
  danger: "bg-[#F87171]/15 text-[#B91C1C] dark:text-[#F87171] border-[#F87171]/30",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
