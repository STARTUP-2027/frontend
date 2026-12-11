"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Copy, Home, RefreshCw, RotateCcw } from "lucide-react";

function classifyError(error: Error & { digest?: string; status?: number }) {
  const name = error?.name || "Error";
  const msg = error?.message || "An unexpected error occurred while rendering this view.";

  if (typeof error?.status === "number" && error.status >= 400) {
    return {
      badge: `HTTP ${error.status}`,
      title: error.status >= 500 ? "Server error encountered" : "Request could not be completed",
      isServer: error.status >= 500,
    };
  }

  if (error?.digest) {
    return {
      badge: "Server Render Error",
      title: "Something went wrong on the server",
      isServer: true,
    };
  }

  if (
    name === "ReferenceError" ||
    name === "TypeError" ||
    name === "SyntaxError" ||
    name === "RangeError"
  ) {
    return {
      badge: `UI ${name}`,
      title: "A component ran into an unexpected error",
      isServer: false,
    };
  }

  if (/network|fetch|timeout|failed to load/i.test(msg)) {
    return {
      badge: "Network Issue",
      title: "Unable to reach the service",
      isServer: false,
    };
  }

  return {
    badge: name === "Error" ? "Application Error" : name,
    title: "Something went wrong",
    isServer: false,
  };
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string; status?: number };
  reset: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const info = classifyError(error);
  const message = error?.message || "An unexpected error occurred while loading this page.";

  const handleCopy = async () => {
    const details = [
      `Type: ${info.badge}`,
      `Message: ${message}`,
      error?.digest ? `Digest: ${error.digest}` : null,
      error?.stack ? `\nStack:\n${error.stack}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#faf9ff] via-white to-[#f3f4ff] px-4 py-12 text-slate-900 dark:from-[#0b1024] dark:via-[#080d1c] dark:to-[#050814] dark:text-white">
      {/* Ambient background glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/3 top-1/4 h-72 w-72 rounded-full bg-rose-500/8 blur-3xl dark:bg-rose-500/15" />
        <div className="absolute bottom-1/4 right-1/3 h-72 w-72 rounded-full bg-[#4f35e5]/10 blur-3xl dark:bg-[#4f35e5]/20" />
      </div>

      <div className="w-full max-w-lg rounded-[24px] border border-slate-200/90 bg-white/95 p-7 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0f172a]/95 dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-8">
        {/* Header Icon + Error Type Pill */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-200/90 bg-rose-50 text-rose-600 shadow-xs dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
            <AlertTriangle size={26} strokeWidth={2} />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {info.badge}
          </span>

          <h1 className="mt-3.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {info.title}
          </h1>

          <p className="mt-1.5 max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-[13px]">
            {info.isServer
              ? "The server could not finish processing this request. Try again or return home."
              : "A client-side rendering issue occurred. Trying again or reloading usually resolves stale hot-reload states."}
          </p>
        </div>

        {/* Error Message Box */}
        <div className="mt-5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-white/10 dark:bg-black/30">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Error Details
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="break-words font-mono text-xs leading-relaxed text-rose-700 dark:text-rose-300">
            {message}
          </p>
          {error?.digest && (
            <p className="mt-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Digest: {error.digest}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            style={{ color: "#ffffff" }}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4f35e5] to-[#6366f1] px-4 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(79,53,229,0.5)] transition-all hover:-translate-y-0.5 hover:from-[#432bc9] hover:to-[#4f35e5]"
          >
            <RotateCcw size={15} />
            <span>Try again</span>
          </button>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:border-[#4f35e5]/40 hover:text-[#4f35e5] dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RefreshCw size={15} />
            <span>Reload</span>
          </button>

          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:border-[#4f35e5]/40 hover:text-[#4f35e5] dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Home size={15} />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
