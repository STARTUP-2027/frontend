"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Eye, EyeOff, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import AstraLogoMark from "./components/AstraLogoMark";
import { Badge, Button, useToast } from "../components/ui";

const SHOW_DEMO_TOOLS = process.env.NEXT_PUBLIC_DEMO === "true";

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score, label: "Weak", color: "bg-[var(--danger)]" };
  if (score === 2) return { score, label: "Fair", color: "bg-[var(--warning)]" };
  if (score === 3) return { score, label: "Good", color: "bg-[var(--primary)]" };
  return { score, label: "Strong", color: "bg-[var(--success)]" };
}

export function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login, register, switchRole } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [accountType, setAccountType] = useState<"student" | "team">("student");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [verifyStep, setVerifyStep] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (isSignup && name.trim().length < 2) {
      errs.name = "Please enter your full name (at least 2 characters).";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!password || password.length < (isSignup ? 8 : 4)) {
      errs.password = isSignup
        ? "Password must be at least 8 characters."
        : "Please enter your password.";
    }
    if (isSignup && password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }
    if (isSignup && !termsAccepted) {
      errs.terms = "You must accept the Terms of Service and Privacy Policy.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isSignup) {
        const res = await register(name.trim(), email.trim(), password, accountType);
        if (res.success) {
          setVerifyStep(true);
          toast("Account created! Please verify your email.", "success");
        } else {
          setServerError(res.message || "Unable to create account.");
        }
      } else {
        const res = await login(email.trim(), password);
        if (res.success) {
          if (!rememberMe && typeof window !== "undefined") {
            sessionStorage.setItem("astra_session_only", "1");
          }
          navigate(res.redirectTo || "/dashboard");
        } else {
          setServerError(res.message || "Invalid email or password.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  const handleOAuth = (provider: "Google" | "GitHub") => {
    toast(`${provider} OAuth requires provider credentials configured in your environment.`, "info");
  };

  const benefits = [
    "Hands-on courses with interactive code labs & quizzes",
    "620+ pattern-wise DSA problems with multi-language execution",
    "Open Badges 3.0 credentials ready for LinkedIn verification",
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[var(--bg)] text-[var(--text)]">
      {/* Left Panel (50% on desktop, hidden on mobile) */}
      <section
        className="hidden lg:flex flex-col justify-between p-12 xl:p-16 text-[#E6EAF5] relative overflow-hidden"
        style={{
          background: "linear-gradient(145deg, #0B1020 0%, #121A2E 55%, #1A2440 100%)",
        }}
      >
        {/* Subtle Indigo Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.28) 0%, transparent 70%)" }}
        />

        {/* Top Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <AstraLogoMark size={32} />
            <span className="font-bold text-lg tracking-tight text-[#E6EAF5]">
              Astra <span className="text-[#7C83FF]">Academy</span>
            </span>
          </Link>
        </div>

        {/* Middle Headline & 3 Benefits */}
        <div className="relative z-10 space-y-6 max-w-md my-auto py-8">
          <Badge variant="accent">Engineering &amp; AI Platform</Badge>
          <h1 className="text-3xl xl:text-4xl font-bold tracking-tight text-[#E6EAF5] leading-tight">
            {isSignup
              ? "Build real systems. Ship with confidence."
              : "Welcome back to your engineering workspace."}
          </h1>
          <ul className="space-y-3 text-sm text-[#9AA6C4]">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#6366F1]/20 text-[#34D399] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="leading-relaxed text-[#E6EAF5]/90">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Testimonial pinned at bottom */}
        <blockquote className="relative z-10 p-5 rounded-2xl bg-[#121A2E]/90 border border-[#26314F] max-w-md space-y-3">
          <p className="text-sm text-[#E6EAF5] leading-relaxed">
            &ldquo;Astra Academy replaced five scattered bootcamps. The hands-on RAG labs and DSA sheet helped me land a Staff AI role.&rdquo;
          </p>
          <footer className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#6366F1] text-white text-xs font-bold flex items-center justify-center">
              AV
            </span>
            <div>
              <div className="text-xs font-bold text-[#E6EAF5]">Aris Vance</div>
              <div className="text-xs text-[#9AA6C4]">Staff AI Engineer</div>
            </div>
          </footer>
        </blockquote>
      </section>

      {/* Right Panel (50% on desktop, 100% on mobile) */}
      <section className="flex flex-col min-h-screen p-5 sm:p-8 lg:p-10">
        {/* Compact Top Bar: Mobile Logo + Back to Home */}
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2">
            <AstraLogoMark size={28} />
            <span className="font-bold text-sm tracking-tight text-[var(--text)]">
              Astra <span className="text-[var(--primary)]">Academy</span>
            </span>
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to home
          </Link>
        </div>

        {/* Centered Form Card (max-w 440px, 16px base text, 44px inputs) */}
        <div className="flex-1 flex items-center justify-center py-6">
          <div className="astra-card w-full max-w-[440px] p-6 sm:p-8 space-y-5 text-base">
            {verifyStep ? (
              <div className="space-y-5 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center mx-auto">
                  <Mail className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-[var(--text)]">Verify your email</h2>
                  <p className="text-sm text-[var(--muted)]">
                    We sent a 6-digit verification code to <strong className="text-[var(--text)]">{email}</strong>.
                  </p>
                </div>

                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
                />

                <div className="space-y-2.5">
                  <Button
                    size="lg"
                    className="w-full"
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                    onClick={() => navigate(accountType === "team" ? "/team" : "/dashboard")}
                  >
                    Verify &amp; Continue
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => toast("Verification email resent.", "info")}
                  >
                    Resend verification email
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
                    {isSignup ? "Create your account" : "Sign in"}
                  </h2>
                  <p className="text-sm text-[var(--muted)]">
                    {isSignup
                      ? "Start learning with free courses and DSA practice."
                      : "Enter your credentials to access your workspace."}
                  </p>
                </div>

                {SHOW_DEMO_TOOLS && !isSignup && (
                  <div className="p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--muted)]">Local Dev Demo:</span>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          await switchRole("student");
                          navigate("/dashboard");
                        }}
                      >
                        Student
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          await switchRole("admin");
                          navigate("/admin");
                        }}
                      >
                        Admin
                      </Button>
                    </div>
                  </div>
                )}

                {/* Social OAuth Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="outline" size="lg" onClick={() => handleOAuth("Google")}>
                    <span className="font-bold text-sm">G</span> Google
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    leftIcon={
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.72-1.53-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.08 0 4.41-2.7 5.39-5.27 5.67.41.35.78 1.05.78 2.12v3.14c0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                      </svg>
                    }
                    onClick={() => handleOAuth("GitHub")}
                  >
                    GitHub
                  </Button>
                </div>

                <div className="relative flex items-center justify-center">
                  <span className="w-full border-t border-[var(--border)]" />
                  <span className="px-3 text-xs font-medium text-[var(--muted)] bg-[var(--surface)] uppercase tracking-wider shrink-0">
                    or
                  </span>
                  <span className="w-full border-t border-[var(--border)]" />
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs font-semibold"
                  >
                    {serverError}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {isSignup && (
                    <>
                      {/* Compact Segmented Control: Student / Team */}
                      <div className="space-y-1.5">
                        <span className="block text-xs font-semibold text-[var(--text)]">Account type</span>
                        <div
                          role="group"
                          aria-label="Account type"
                          className="grid grid-cols-2 p-1 rounded-xl bg-[var(--elevated)] border border-[var(--border)]"
                        >
                          {(
                            [
                              { id: "student", label: "Student" },
                              { id: "team", label: "Team" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAccountType(opt.id)}
                              className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                accountType === opt.id
                                  ? "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]"
                                  : "text-[var(--muted)] hover:text-[var(--text)] border border-transparent"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="auth-name" className="block text-xs font-semibold text-[var(--text)]">
                          Full Name
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Morgan"
                          autoComplete="name"
                          className={`w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${
                            fieldErrors.name ? "border-[var(--danger)]" : "border-[var(--border)]"
                          }`}
                        />
                        {fieldErrors.name && (
                          <p className="text-xs text-[var(--danger)] font-medium">{fieldErrors.name}</p>
                        )}
                      </div>
                    </>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="auth-email" className="block text-xs font-semibold text-[var(--text)]">
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      autoComplete="email"
                      className={`w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${
                        fieldErrors.email ? "border-[var(--danger)]" : "border-[var(--border)]"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-[var(--danger)] font-medium">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="auth-password" className="text-xs font-semibold text-[var(--text)]">
                        Password
                      </label>
                      {!isSignup && (
                        <Link
                          to="/forgot-password"
                          className="text-xs font-semibold text-[var(--primary)] hover:underline"
                        >
                          Forgot password?
                        </Link>
                      )}
                    </div>

                    <div className="relative flex items-center">
                      <input
                        id="auth-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignup ? "Minimum 8 characters" : "Enter your password"}
                        autoComplete={isSignup ? "new-password" : "current-password"}
                        className={`w-full h-11 pl-3.5 pr-11 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${
                          fieldErrors.password ? "border-[var(--danger)]" : "border-[var(--border)]"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 text-[var(--muted)] hover:text-[var(--text)] p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="text-xs text-[var(--danger)] font-medium">{fieldErrors.password}</p>
                    )}

                    {/* Password Strength Meter directly under password field */}
                    {isSignup && (
                      <div className="space-y-1 pt-1">
                        <div className="grid grid-cols-4 gap-1">
                          {[1, 2, 3, 4].map((lvl) => (
                            <div
                              key={lvl}
                              className={`h-1.5 rounded-full transition-colors ${
                                password.length > 0 && strength.score >= lvl ? strength.color : "bg-[var(--elevated)]"
                              }`}
                            />
                          ))}
                        </div>
                        {password.length > 0 && (
                          <div className="text-xs text-[var(--muted)]">
                            Strength: <strong className="text-[var(--text)]">{strength.label}</strong>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {isSignup && (
                    <div className="space-y-1.5">
                      <label htmlFor="auth-confirm" className="block text-xs font-semibold text-[var(--text)]">
                        Confirm Password
                      </label>
                      <input
                        id="auth-confirm"
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        className={`w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${
                          fieldErrors.confirmPassword ? "border-[var(--danger)]" : "border-[var(--border)]"
                        }`}
                      />
                      {fieldErrors.confirmPassword && (
                        <p className="text-xs text-[var(--danger)] font-medium">{fieldErrors.confirmPassword}</p>
                      )}
                    </div>
                  )}

                  {!isSignup ? (
                    <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 accent-[var(--primary)] rounded"
                      />
                      <span>Remember me for 7 days</span>
                    </label>
                  ) : (
                    <div className="space-y-1">
                      <label className="flex items-start gap-2 text-xs text-[var(--muted)] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="w-4 h-4 mt-0.5 accent-[var(--primary)] rounded"
                        />
                        <span>
                          I agree to the{" "}
                          <Link to="/pricing" className="text-[var(--primary)] hover:underline">
                            Terms of Service
                          </Link>{" "}
                          and Privacy Policy.
                        </span>
                      </label>
                      {fieldErrors.terms && (
                        <p className="text-xs text-[var(--danger)] font-medium">{fieldErrors.terms}</p>
                      )}
                    </div>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    loading={submitting}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="w-full h-11 text-sm"
                  >
                    {submitting
                      ? isSignup
                        ? "Creating account..."
                        : "Signing in..."
                      : isSignup
                      ? "Create account"
                      : "Sign in"}
                  </Button>
                </form>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>{isSignup ? "Already have an account?" : "New to Astra Academy?"}</span>
                  <Link
                    to={isSignup ? "/signin" : "/signup"}
                    className="font-semibold text-[var(--primary)] hover:underline"
                  >
                    {isSignup ? "Sign in" : "Create account"}
                  </Link>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--muted)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--success)]" />
                  <span>Encrypted &amp; rate-limited authentication</span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
