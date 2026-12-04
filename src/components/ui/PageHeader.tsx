"use client";

import React from "react";

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Compact Linear-style page header: title + one-line description + primary action (<= 64px on desktop).
 */
export function PageHeader({ title, description, action, className = "" }: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:min-h-[56px] sm:max-h-[64px] pb-4 border-b border-[var(--border)] ${className}`}
    >
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text)] leading-tight truncate">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-[var(--muted)] truncate mt-0.5">{description}</p>
        )}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}
