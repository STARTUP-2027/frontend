"use client";

import { Suspense, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound } from "lucide-react";
import { astraApi } from "../../src/lib/api";
import AstraLogoMark from "../../src/app/components/AstraLogoMark";
import { Button } from "../../src/components/ui";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!token.trim()) {
      setError("Reset token is required.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await astraApi.resetPassword(token.trim(), password);
      setSuccessMsg(res.message);
      setTimeout(() => navigate("/signin"), 1500);
    } catch (err: any) {
      setError(err?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="astra-card w-full max-w-[440px] p-6 sm:p-8 space-y-5">
      <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center">
        <KeyRound className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[var(--text)]">Set a new password</h1>
        <p className="text-sm text-[var(--muted)]">Choose a strong password of at least 8 characters.</p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs font-semibold">
          {error}
        </div>
      )}

      {successMsg ? (
        <div className="p-3.5 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-[var(--text)] text-xs">
          {successMsg}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {!searchParams.get("token") && (
            <div className="space-y-1.5">
              <label htmlFor="rp-token" className="block text-xs font-semibold text-[var(--text)]">Reset Token</label>
              <input
                id="rp-token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                required
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="rp-pw" className="block text-xs font-semibold text-[var(--text)]">New Password</label>
            <input
              id="rp-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rp-cpw" className="block text-xs font-semibold text-[var(--text)]">Confirm New Password</label>
            <input
              id="rp-cpw"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <Button type="submit" size="lg" loading={loading} className="w-full h-11">
            Update Password
          </Button>
        </form>
      )}

      <Link to="/signin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
      </Link>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] p-5 sm:p-8">
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link to="/" className="inline-flex items-center gap-2">
          <AstraLogoMark size={28} />
          <span className="font-bold text-sm tracking-tight text-[var(--text)]">
            Astra <span className="text-[var(--primary)]">Academy</span>
          </span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to home
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center py-8">
        <Suspense fallback={<div className="astra-card w-full max-w-[440px] h-64 animate-pulse" />}>
          <ResetPasswordInner />
        </Suspense>
      </main>
    </div>
  );
}
