"use client";

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Mail } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { StitchPublicShell } from "../components/stitch/StitchPublicShell";
import { useToast } from "../components/ui";

export function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [verifyStep, setVerifyStep] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError("");

    if (isSignup && name.trim().length < 2) {
      setServerError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setServerError("Please enter a valid email address.");
      return;
    }
    if (password.length < (isSignup ? 8 : 4)) {
      setServerError(
        isSignup
          ? "Password must be at least 8 characters."
          : "Please enter your password."
      );
      return;
    }
    if (isSignup && password !== confirmPassword) {
      setServerError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        const res = await register(name.trim(), email.trim(), password, "student");
        if (res.success) {
          setVerifyStep(true);
          toast("Account created! Please verify your email.", "success");
        } else {
          setServerError(res.message || "Could not create account.");
        }
      } else {
        const res = await login(email.trim(), password);
        if (res.success) {
          toast("Welcome back to Astra Academy!", "success");
          navigate(res.redirectTo || (res.role === "admin" ? "/admin" : "/dashboard"));
        } else {
          setServerError(res.message || "Invalid email or password.");
        }
      }
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <StitchPublicShell hideFooter>
      <div className="max-w-5xl mx-auto py-4 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Value Proposition Panel */}
        <div className="lg:col-span-6 space-y-6 hidden lg:block pr-6">
          <span className="stitch-badge stitch-badge-primary stitch-mono">
            Astra Academy · All-Access ₹100/mo
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-[var(--st-on-surface)] leading-tight">
            Master DSA, system design &amp; production engineering.
          </h1>
          <p className="text-sm text-[var(--st-on-surface-variant)] leading-relaxed">
            One clean workspace for structured courses, 450+ pattern-based coding problems, browser sandboxes, and verifiable certificates.
          </p>

          <ul className="space-y-3 pt-2">
            {[
              "450+ curated DSA questions with optimal solutions",
              "All 18 structured engineering & AI course tracks",
              "Multi-language code sandbox with instant test runs",
              "Cryptographically verified certificates & badges",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-[var(--st-on-surface)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--st-success)] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6">
          <div className="stitch-card p-6 sm:p-8 space-y-6">
            {verifyStep ? (
              <div className="text-center space-y-4 py-6">
                <div className="w-12 h-12 rounded-full bg-[var(--st-success-container)] text-[var(--st-on-success-container)] flex items-center justify-center mx-auto">
                  <Mail className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-semibold text-[var(--st-on-surface)]">
                  Check your inbox
                </h2>
                <p className="text-sm text-[var(--st-on-surface-variant)]">
                  We sent a verification link to <strong className="text-[var(--st-on-surface)]">{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="stitch-btn-primary w-full cursor-pointer"
                >
                  Continue to Dashboard
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--st-on-surface)]">
                    {isSignup ? "Create your student account" : "Welcome back"}
                  </h2>
                  <p className="text-sm text-[var(--st-on-surface-variant)]">
                    {isSignup
                      ? "Start learning free — upgrade to ₹100/mo anytime."
                      : "Sign in to continue your courses and DSA practice."}
                  </p>
                </div>

                {/* Mode Switcher */}
                <div className="grid grid-cols-2 p-1 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)]">
                  <Link
                    to="/signin"
                    className={`py-2 text-center rounded-md text-xs font-medium transition-colors ${
                      !isSignup
                        ? "bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-high)] text-[var(--st-on-surface)]"
                        : "text-[var(--st-on-surface-variant)]"
                    }`}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className={`py-2 text-center rounded-md text-xs font-medium transition-colors ${
                      isSignup
                        ? "bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-high)] text-[var(--st-on-surface)]"
                        : "text-[var(--st-on-surface-variant)]"
                    }`}
                  >
                    Sign up
                  </Link>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {serverError && (
                    <div className="p-3 rounded-lg bg-[var(--st-error-container)] text-[var(--st-on-error-container)] text-xs font-medium">
                      {serverError}
                    </div>
                  )}

                  {isSignup && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[var(--st-on-surface)]">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Sharma"
                        className="stitch-input"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--st-on-surface)]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="stitch-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[var(--st-on-surface)]">
                        Password
                      </label>
                      {!isSignup && (
                        <Link
                          to="/forgot-password"
                          className="text-xs text-[var(--st-primary)] hover:underline"
                        >
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignup ? "Min. 8 characters" : "Enter password"}
                        className="stitch-input pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)] cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {isSignup && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[var(--st-on-surface)]">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="stitch-input"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="stitch-btn-primary w-full py-2.5 cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Please wait..."
                        : isSignup
                        ? "Create Student Account"
                        : "Log in"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <p className="text-center text-xs text-[var(--st-on-surface-variant)]">
                  {isSignup ? "Already have an account? " : "New to Astra Academy? "}
                  <Link
                    to={isSignup ? "/signin" : "/signup"}
                    className="text-[var(--st-primary)] font-medium hover:underline"
                  >
                    {isSignup ? "Log in" : "Sign up free"}
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </StitchPublicShell>
  );
}
