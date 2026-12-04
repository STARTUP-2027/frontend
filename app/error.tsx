"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)] px-4">
      <div className="astra-card max-w-md w-full p-8 text-center space-y-4">
        <div className="text-5xl font-bold text-[var(--danger)] tabular-nums">500</div>
        <h1 className="text-xl font-bold text-[var(--text)]">Something went wrong</h1>
        <p className="text-sm text-[var(--muted)]">
          {error?.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="h-9 px-4 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-sm font-semibold cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="h-9 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--elevated)] text-sm font-semibold inline-flex items-center"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
