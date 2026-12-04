import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)] px-4">
      <div className="astra-card max-w-md w-full p-8 text-center space-y-4">
        <div className="text-5xl font-bold text-[var(--primary)] tabular-nums">404</div>
        <h1 className="text-xl font-bold text-[var(--text)]">Page not found</h1>
        <p className="text-sm text-[var(--muted)]">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-sm font-semibold transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
