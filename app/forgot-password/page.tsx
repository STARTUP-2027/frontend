"use client";

import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, Mail } from "lucide-react";
import { astraApi } from "../../src/lib/api";
import AstraLogoMark from "../../src/app/components/AstraLogoMark";
import { Button } from "../../src/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [devToken, setDevToken] = useState<string | undefined>();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await astraApi.forgotPassword(email.trim());
      setSentMessage(res.message);
      setDevToken(res.devResetToken);
    } catch (err: any) {
      setError(err?.message || "Unable to process request.");
    } finally {
      setLoading(false);
    }
  };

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
        <div className="astra-card w-full max-w-[440px] p-6 sm:p-8 space-y-5">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-[var(--text)]">Reset your password</h1>
            <p className="text-sm text-[var(--muted)]">
              Enter your account email and we&apos;ll send you a password reset link.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs font-semibold">
              {error}
            </div>
          )}

          {sentMessage ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-[var(--text)] text-xs">
                {sentMessage}
              </div>
              {devToken && (
                <Link to={`/reset-password?token=${encodeURIComponent(devToken)}`} className="block">
                  <Button size="lg" className="w-full h-11">
                    Continue to Reset Password →
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="fp-email" className="block text-xs font-semibold text-[var(--text)]">
                  Email Address
                </label>
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
              <Button type="submit" size="lg" loading={loading} className="w-full h-11">
                Send Reset Link
              </Button>
            </form>
          )}

          <Link
            to="/signin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </main>
    </div>
  );
}
