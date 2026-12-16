"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Eye, EyeOff, GraduationCap, Mail } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import AstraLogoMark from "./components/AstraLogoMark";
import { Button, useToast } from "../components/ui";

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
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  const courseSlides = [
    {
      title: "Learn smarter. Not harder.",
      subtitle: "With Interactive Code Labs & Courses",
      brandColor: "#124189",
      boxColor: "#ECF1FF",
      contColor: "#CAD8FF",
      image: "/auth-course-1.jpg",
    },
    {
      title: "Master 620+ DSA Patterns",
      subtitle: "& Multi-Language Execution in Seconds",
      brandColor: "#7C3AED",
      boxColor: "#ECE3FF",
      contColor: "#D9C9FF",
      image: "/auth-course-2.jpg",
    },
    {
      title: "Earn Verified Credentials",
      subtitle: "Open Badges 3.0 Ready for LinkedIn",
      brandColor: "#2563EB",
      boxColor: "#DEEEFF",
      contColor: "#B8D9FF",
      image: "/auth-course-3.jpg",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === courseSlides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [courseSlides.length]);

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
          const msg = res.message || "Unable to create account.";
          setServerError(msg);
          toast(msg, "error");
        }
      } else {
        const res = await login(email.trim(), password);
        if (res.success) {
          if (!rememberMe && typeof window !== "undefined") {
            sessionStorage.setItem("astra_session_only", "1");
          }
          toast("Signed in successfully!", "success");
          navigate(res.redirectTo || "/dashboard");
        } else {
          const msg = res.message || "Invalid email or password.";
          setServerError(msg);
          toast(msg, "error");
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setServerError(msg);
      toast(msg, "error");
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

  const activeSlide = courseSlides[currentSlide];

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-2.5 sm:p-3 lg:h-screen xl:p-4 bg-[var(--bg)]">
      <div
        className="relative w-full h-full rounded-2xl p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 transition-colors duration-500 overflow-hidden"
        style={{ backgroundColor: activeSlide.boxColor }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          title="Go back"
          className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-slate-950 shadow-md border border-slate-200/80 inline-flex items-center justify-center transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        {/* Left Panel: Course Carousel */}
        <section
          className="hidden lg:flex lg:col-span-7 flex-col justify-between p-8 xl:p-10 rounded-2xl relative overflow-hidden transition-colors duration-500"
          style={{ backgroundColor: activeSlide.contColor }}
        >
          {/* Top Brand */}
          <div className="flex items-center gap-3.5 2xl:gap-4">
            <AstraLogoMark size={52} />
            <div>
              <div className="font-extrabold text-xl 2xl:text-2xl leading-tight tracking-tight" style={{ color: activeSlide.brandColor }}>
                Astra Academy
              </div>
              <div className="text-sm 2xl:text-base text-slate-600 font-medium">
                Powered By Astra Learning Platform
              </div>
            </div>
          </div>

          {/* Headline */}
          <div className="mt-4 2xl:mt-6">
            <h1
              className="text-2xl xl:text-3xl 2xl:text-4xl font-bold leading-snug"
              style={{ color: activeSlide.brandColor }}
            >
              <span className="block truncate">{activeSlide.title}</span>
              <span className="block truncate">{activeSlide.subtitle}</span>
            </h1>
          </div>

          {/* Center Course Illustration */}
          <div className="flex-1 flex items-center justify-center my-4 min-h-0">
            <img
              src={activeSlide.image}
              alt={activeSlide.title}
              className="w-full h-full max-w-[560px] max-h-[480px] object-contain rounded-2xl transition-all duration-500"
            />
          </div>

          {/* Bottom Dots */}
          <div className="flex items-center justify-center gap-2">
            {courseSlides.map((slide, idx) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className="h-2 rounded-full transition-all duration-300 cursor-pointer"
                style={{
                  width: currentSlide === idx ? "28px" : "8px",
                  backgroundColor: currentSlide === idx ? activeSlide.brandColor : "rgba(15, 23, 42, 0.2)",
                }}
              />
            ))}
          </div>
        </section>

        {/* Right Panel: Floating White Card */}
        <section className="lg:col-span-5 flex flex-col items-center justify-center p-2 sm:p-4 min-h-0">
          <div className="w-full max-w-md max-h-[calc(100vh-5rem)] flex flex-col bg-white text-slate-900 rounded-3xl shadow-2xl p-6 sm:p-8 mt-8 relative">
            {/* Overlapping Top Circle Icon */}
            <div className="shrink-0 flex justify-center -mt-16 mb-3">
              <div className="w-20 h-20 rounded-full bg-[#124189] text-white flex items-center justify-center shadow-lg border-4 border-white">
                <GraduationCap className="w-10 h-10" />
              </div>
            </div>
            {/* Compact Top Bar: Mobile Logo */}
            <div className="flex items-center justify-between gap-4 lg:hidden">
              <Link to="/" className="inline-flex items-center gap-2">
                <AstraLogoMark size={28} />
                <span className="font-bold text-sm tracking-tight text-[var(--text)]">
                  Astra <span className="text-[var(--primary)]">Academy</span>
                </span>
              </Link>
            </div>

            {/* Form Container */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="w-full flex-1 flex flex-col min-h-0 space-y-4 text-base">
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
                    <div className="text-center space-y-1 mb-4">
                      <h2 className="text-3xl font-bold tracking-tight text-[#124189]">
                        {isSignup ? "Create Account" : "Login"}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {isSignup ? "to start your learning journey" : "to get started"}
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

                    {/* Form */}

                    <form
                      ref={formRef}
                      onSubmit={handleSubmit}
                      onScroll={(e) => {
                        const el = e.currentTarget;
                        setIsAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 16);
                      }}
                      noValidate
                      className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-4"
                    >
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
                                  className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${accountType === opt.id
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
                              className={`w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${fieldErrors.name ? "border-[var(--danger)]" : "border-[var(--border)]"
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
                          className={`w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${fieldErrors.email ? "border-[var(--danger)]" : "border-[var(--border)]"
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
                            className={`w-full h-11 pl-3.5 pr-11 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${fieldErrors.password ? "border-[var(--danger)]" : "border-[var(--border)]"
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
                                  className={`h-1.5 rounded-full transition-colors ${password.length > 0 && strength.score >= lvl ? strength.color : "bg-[var(--elevated)]"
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
                            className={`w-full h-11 px-3.5 rounded-xl bg-[var(--surface)] border text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] ${fieldErrors.confirmPassword ? "border-[var(--danger)]" : "border-[var(--border)]"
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

                      <div className="relative flex items-center justify-center pt-1">
                        <span className="w-full border-t border-slate-200" />
                        <span className="px-3 text-xs font-medium text-slate-400 bg-white uppercase tracking-wider shrink-0">
                          or continue with
                        </span>
                        <span className="w-full border-t border-slate-200" />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <Button variant="outline" size="md" onClick={() => handleOAuth("Google")}>
                          <span className="font-bold text-sm">G</span> Google
                        </Button>
                        <Button
                          variant="outline"
                          size="md"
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
                    </form>

                    {isSignup && (
                      <div className="shrink-0 flex justify-center -my-1.5 2xl:hidden">
                        <button
                          type="button"
                          aria-label={isAtBottom ? "Scroll to top" : "Scroll to bottom"}
                          onClick={() => {
                            const el = formRef.current;
                            if (!el) return;
                            el.scrollTo({
                              top: isAtBottom ? 0 : el.scrollHeight,
                              behavior: "smooth",
                            });
                          }}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#ECF1FF] hover:bg-[#dce6ff] text-[#124189] border border-[#CAD8FF] shadow-sm animate-bounce cursor-pointer transition-colors"
                        >
                          {isAtBottom ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    )}

                    <div className="shrink-0 pt-3.5 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <span>{isSignup ? "Already have an account?" : "New to Astra Academy?"}</span>
                      <Link
                        to={isSignup ? "/signin" : "/signup"}
                        className="font-bold text-[#124189] hover:text-[#1d56ad] hover:underline transition-colors"
                      >
                        {isSignup ? "Sign in" : "Create account"}
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
