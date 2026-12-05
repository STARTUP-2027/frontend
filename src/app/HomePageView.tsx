"use client";

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  BarChart3,
  Braces,
  Cloud,
  Code2,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers3,
  Leaf,
  LockKeyhole,
  Network,
  Search,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { useCourses, type Course } from "./context/CourseContext";
import { SiteFooter, SiteNav } from "../App";
import CourseAdventureBanner from "./components/CourseAdventureBanner";
import CareerSkillsSection from "./components/CareerSkillsSection";

const TECHNOLOGIES = [
  { label: "Java", icon: CoffeeIcon, to: "/courses?q=Java", className: "bg-rose-50 text-rose-600" },
  { label: "Python", icon: Braces, to: "/courses?q=Python", className: "bg-indigo-50 text-indigo-600" },
  { label: "JavaScript", icon: Code2, to: "/courses?q=JavaScript", className: "bg-amber-50 text-amber-700" },
  { label: "React", icon: Zap, to: "/courses?q=React", className: "bg-violet-50 text-violet-600" },
  { label: "Angular", icon: Shield, to: "/courses?q=Angular", className: "bg-red-50 text-red-600" },
  { label: "Spring Boot", icon: Leaf, to: "/courses?q=Spring%20Boot", className: "bg-emerald-50 text-emerald-700" },
  { label: "Docker", icon: Layers3, to: "/courses?q=Docker", className: "bg-blue-50 text-blue-600" },
  { label: "Kubernetes", icon: Network, to: "/courses?q=Kubernetes", className: "bg-indigo-50 text-indigo-600" },
  { label: "AI/ML", icon: Cpu, to: "/courses?category=ai", className: "bg-violet-50 text-violet-600" },
  { label: "Cloud", icon: Cloud, to: "/courses?category=devops", className: "bg-sky-50 text-sky-600" },
];

const PLAYGROUND_SNIPPETS = {
  java: `1  public class Hello {\n2    public static void main(String[] args) {\n3      System.out.println("Hello Astra!");\n4    }\n5  }`,
  python: `1  def greet(name: str) -> None:\n2      print(f"Hello {name}!")\n3  \n4  greet("Astra")`,
  js: `1  function greet(name) {\n2    console.log(\`Hello \${name}!\`);\n3  }\n4  greet("Astra");`,
};

function CoffeeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M5 8h11v7a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8Z" />
      <path d="M16 10h2a3 3 0 0 1 0 6h-3M8 3v2M12 3v2" />
    </svg>
  );
}

function SectionHeading({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle: string;
  href?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-6 w-1 rounded-full bg-[#4f35e5]" />
          <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--text)]">{title}</h2>
        </div>
        <p className="mt-1 pl-[14px] text-[12px] text-[var(--muted)]">{subtitle}</p>
      </div>
      {href && (
        <Link to={href} className="mb-0.5 inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#4f35e5] hover:underline">
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

function CourseCard({ course, owned }: { course: Course; owned: boolean }) {
  return (
    <Link
      to={owned ? `/learn/${course.id}` : `/courses/${course.id}`}
      className="group flex min-w-[235px] flex-col justify-between overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_3px_rgba(15,23,42,.06)] transition sm:min-w-0 hover:-translate-y-0.5 hover:border-[#9b91ef]"
    >
      <div>
        <div className="relative h-[160px] overflow-hidden bg-slate-950">
          <img
            src={course.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=700"}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
          {course.featured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[9px] font-bold text-amber-900">
              <Star className="h-3 w-3 fill-amber-500" /> Bestseller
            </span>
          )}
          <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/90 px-2 py-1 text-[9px] font-bold text-white">
            {course.duration}
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-center gap-1 text-[11px]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <b>{course.rating}</b>
            <span className="text-[var(--muted)]">({course.studentsCount.toLocaleString()} learners)</span>
          </div>
          <h3 className="mt-2 line-clamp-2 min-h-[40px] text-[14px] font-bold leading-[20px] text-[var(--text)] group-hover:text-[#4f35e5]">
            {course.title}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1">
            {course.skills.slice(0, 3).map((skill) => (
              <span key={skill} className="rounded-full bg-[var(--elevated)] px-2 py-1 text-[9px] text-[var(--muted)]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-4 pb-4">
        <span className="rounded-full bg-[#4f35e5] px-3 py-1.5 text-[11px] font-bold text-white">
          {owned ? "Continue" : "Enroll"}
        </span>
        <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--text)] group-hover:text-[#4f35e5]">
          View Details <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

export default function HomePageView() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { courses, isEnrolled, getCourseProgress } = useCourses();
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<keyof typeof PLAYGROUND_SNIPPETS>("java");
  const [output, setOutput] = useState("Hello Astra!");

  const popularCourses = useMemo(
    () => [...courses].sort((a, b) => b.studentsCount - a.studentsCount).slice(0, 4),
    [courses],
  );

  const runCode = () => {
    setOutput(language === "python" ? "Hello Astra!" : "Hello Astra!");
  };

  return (
    <div className="home-page min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <main className="flex w-full max-w-none flex-col gap-10 px-3 pb-16 pt-24 sm:px-4 lg:px-6">
        {/* Hero */}
        <section id="top" className="relative overflow-hidden rounded-[18px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] via-[#fcfaff] to-[#eeecff] p-6 lg:p-8 dark:from-[var(--surface)] dark:via-[var(--surface)] dark:to-[var(--elevated)]">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-300/15 blur-3xl" />
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d8d4ff] bg-[#eeecff] px-3 py-1.5 text-[11px] font-bold text-[#4f35e5]">
                <Sparkles className="h-3.5 w-3.5" /> Learn • Practice • Build
              </span>
              <h1 className="text-[32px] font-extrabold leading-[1.12] tracking-[-0.04em] sm:text-[44px]">
                Learn engineering skills.
                <span className="block text-[#4f35e5]">Build real systems.</span>
              </h1>
              <p className="max-w-xl text-[14px] leading-6 text-[var(--muted)]">
                Explore curated courses, practice hands-on, and accelerate your career with industry-ready skills.
              </p>
              <form
                className="flex max-w-xl items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 pl-3 shadow-sm"
                onSubmit={(event) => {
                  event.preventDefault();
                  navigate(query.trim() ? `/courses?q=${encodeURIComponent(query.trim())}` : "/courses");
                }}
              >
                <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search courses... (e.g. React, System Design, AI)"
                  className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] outline-none placeholder:text-[var(--muted)]"
                />
                <button type="submit" className="rounded-full bg-[#4f35e5] px-5 py-2.5 text-[12px] font-bold text-white transition hover:bg-[#3d28bd]">
                  Search
                </button>
              </form>
              <div className="flex flex-wrap items-center gap-7 pt-1">
                {[
                  { value: "500+", label: "Courses", icon: GraduationCap },
                  { value: "1M+", label: "Learners", icon: Users },
                  { value: "10K+", label: "Practice Problems", icon: Code2 },
                ].map(({ value, label, icon: MetricIcon }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#eeecff] text-[#4f35e5]">
                      <MetricIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <b className="block text-[15px] leading-4">{value}</b>
                      <small className="text-[11px] text-[var(--muted)]">{label}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative hidden justify-center lg:col-span-6 lg:flex">
              <div className="relative w-full max-w-[520px] overflow-hidden rounded-[16px] border border-[var(--border)] bg-[#e9eefc] shadow-[0_12px_30px_rgba(79,53,229,.10)]">
                <img
                  src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900"
                  alt="Developer laptop with code on screen"
                  className="h-[288px] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/25 via-transparent to-white/10" />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#4f35e5] shadow-sm">
                  Your Career Starts Here <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>

            {/* Thin Stats Strip Anchor */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-[var(--muted)] tabular-nums">
              <span><strong className="text-[var(--text)]">{courses.length}</strong> courses</span>
              <span aria-hidden="true">|</span>
              <span><strong className="text-[var(--text)]">620+</strong> DSA problems</span>
              <span aria-hidden="true">|</span>
              <span><strong className="text-[var(--text)]">Verified</strong> credentials</span>
            </div>
          </div>

          {/* Right Compact Code Preview Visual */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="astra-card p-5 space-y-3 bg-[var(--surface)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--danger)]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--warning)]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--success)]" />
                </div>
                <Badge variant="primary">Interactive Lab</Badge>
              </div>
              <pre className="p-4 rounded-xl bg-[#0B1020] text-[#E6EAF5] text-xs font-mono leading-relaxed overflow-hidden">
{`async function buildAgentPipeline(query: string) {
  const docs = await vectorStore.hybridSearch(query);
  return graph.invoke({ context: docs, prompt: query });
}`}
              </pre>
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>TypeScript · LangGraph · RAG</span>
                <Link to="/playground" className="font-semibold text-[var(--primary)] hover:underline">
                  Open Playground →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Continue Learning Row (Logged-in with Enrollments) */}
        {isLoggedIn && continueCourses.length > 0 && (
          <section className="space-y-4">
            <SectionHeading
              title="Continue learning"
              subtitle="Pick up right where you left off"
              href="/my-learning"
            />
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible">
              {continueCourses.slice(0, 4).map((c) => (
                <CompactCourseCard
                  key={c.id}
                  course={c}
                  owned={true}
                  progressPercent={getCourseProgress(c.id).percentage}
                />
              ))}
            </div>
          </section>
        )}

        {/* Popular Courses */}
        <section className="space-y-4">
          <SectionHeading
            title="Popular Courses"
            subtitle="Most loved courses by our learners"
            href="/courses?sort=popular"
          />
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible">
            {popularCourses.map((c) => (
              <CompactCourseCard
                key={c.id}
                course={c}
                owned={isLoggedIn && isEnrolled(c.id)}
                progressPercent={getCourseProgress(c.id).percentage}
              />
            ))}
          </div>
        </section>

        {/* New Courses (Compact 2-Column List Cards, Distinct from Popular) */}
        {newCourses.length > 0 && (
          <section className="space-y-4">
            <SectionHeading
              title="New Courses"
              subtitle="Discover the latest courses added to our platform"
              href="/courses?sort=newest"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {newCourses.map((c) => (
                <Link
                  key={c.id}
                  to={`/courses/${c.id}`}
                  className="astra-card p-3.5 flex items-center justify-between gap-3 hover:border-[var(--primary)] transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] truncate group-hover:text-[var(--primary)]">
                        {c.title}
                      </div>
                      <div className="text-xs text-[var(--muted)] tabular-nums">
                        {c.level} · {c.duration} · {c.price === 0 ? "Free" : `$${c.price}`}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary)] shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Learning Paths & DSA Sheets (Equal Height) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="flex flex-col space-y-4">
            <SectionHeading
              title="Learning Paths"
              subtitle="Structured learning journeys to master skills"
              href="/learning-paths"
            />
            <div className="flex-1 flex flex-col justify-between gap-2.5">
              {LEARNING_PATHS.map((p) => (
                <Link
                  key={p.id}
                  to={p.href}
                  className="astra-card p-4 flex-1 flex items-center justify-between gap-3 hover:border-[var(--primary)] transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      {p.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] truncate group-hover:text-[var(--primary)]">
                        {p.title}
                      </div>
                      <div className="text-xs text-[var(--muted)] tabular-nums">{p.meta}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--muted)] shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <SectionHeading
              title="DSA Sheets"
              subtitle="Practice with curated problem sets"
              href="/dsa-sheet"
            />
            <div className="flex-1 flex flex-col justify-between gap-2.5">
              {DSA_SHEETS.map((s) => (
                <Link
                  key={s.id}
                  to={s.href}
                  className="astra-card p-4 flex-1 flex items-center justify-between gap-3 hover:border-[var(--primary)] transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      {s.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] truncate group-hover:text-[var(--primary)]">
                        {s.title}
                      </div>
                      <div className="text-xs text-[var(--muted)] tabular-nums">{s.problems}</div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-semibold shrink-0">
                    Start Practice
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Short Testimonials Strip */}
        <section className="space-y-4">
          <SectionHeading title="Trusted by Engineers" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t) => (
              <div key={t.author} className="astra-card p-5 flex flex-col justify-between gap-4">
                <p className="text-xs text-[var(--text)] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-soft)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold flex items-center justify-center">
                      {t.initials}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[var(--text)]">{t.author}</div>
                      <div className="text-[11px] text-[var(--muted)]">{t.role}</div>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--warning)] font-bold">★★★★★</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
