"use client";

import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, id, className = "", ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-[var(--text)]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-[var(--muted)] pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full h-9 rounded-xl bg-[var(--surface)] border text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              leftIcon ? "pl-9 pr-3" : "px-3"
            } ${error ? "border-[var(--danger)]" : "border-[var(--border)] focus:border-[var(--primary)]"} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-[var(--danger)] font-medium">{error}</p>}
        {!error && hint && <p className="text-xs text-[var(--muted)]">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
