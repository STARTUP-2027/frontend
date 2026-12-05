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
import { Badge, Button } from "../components/ui";

const CATEGORY_CHIPS = [
  { id: "all", label: "All", href: "/courses" },
  { id: "system-design", label: "System Design", href: "/courses?q=System%20Design" },
  { id: "ai", label: "AI", href: "/courses?category=ai" },
  { id: "web", label: "Web Dev", href: "/courses?category=fullstack" },
  { id: "cloud", label: "Cloud", href: "/courses?category=devops" },
  { id: "security", label: "Cybersecurity", href: "/courses?category=security" },
  { id: "english", label: "English", href: "/courses?q=English" },
];

const LEARNING_PATHS = [
  { id: "ai-engineer", title: "AI & Autonomous Agents", meta: "4 courses · 48h", href: "/learning-paths", icon: <Code className="w-4 h-4" /> },
  { id: "fullstack-architect", title: "Full-Stack & Distributed Systems", meta: "5 courses · 62h", href: "/learning-paths", icon: <Layers className="w-4 h-4" /> },
  { id: "cloud-security", title: "Cloud, Kubernetes & Zero Trust", meta: "4 courses · 44h", href: "/learning-paths", icon: <Map className="w-4 h-4" /> },
];

const DSA_SHEETS = [
  { id: "pattern-wise", title: "Pattern-wise 620+ Sheet", problems: "620+ Problems", href: "/dsa-sheet", icon: <Code className="w-4 h-4" /> },
  { id: "blind-75", title: "Blind 75 Roadmap", problems: "75 Handpicked Questions", href: "/dsa-sheet", icon: <Trophy className="w-4 h-4" /> },
  { id: "striver-a2z", title: "Striver's DSA Sheet", problems: "191 Questions", href: "/dsa-sheet", icon: <Sparkles className="w-4 h-4" /> },
];

const TESTIMONIALS = [
  { quote: "The platform is super helpful for both beginners and experienced developers. Highly recommended!", author: "Aman Sharma", initials: "AS", role: "SDE @ Google" },
  { quote: "Amazing courses and great community. Helped me crack my dream job!", author: "Priya Verma", initials: "PV", role: "Software Engineer" },
  { quote: "A perfect platform to upgrade skills and stay ahead in this fast-changing tech world.", author: "Rohan Mehta", initials: "RM", role: "SDE @ Microsoft" },
];

function SectionHeading({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle?: string;
  href?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="w-1 h-6 rounded-full bg-[var(--primary)] mt-0.5 shrink-0" />
        <div>
          <h2 className="text-lg font-bold text-[var(--text)] leading-tight">{title}</h2>
          {subtitle && <p className="text-xs text-[var(--muted)] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {href && (
        <Link
          to={href}
          className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1 shrink-0"
        >
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

function CompactCourseCard({
  course,
  owned,
  progressPercent,
}: {
  course: Course;
  owned: boolean;
  progressPercent: number;
}) {
  const skills = course.skills.slice(0, 3);
  const extraSkills = Math.max(0, course.skills.length - 3);

  return (
    <Link
      to={owned ? `/learn/${course.id}` : `/courses/${course.id}`}
      className="astra-card overflow-hidden flex flex-col justify-between min-w-[260px] sm:min-w-0 snap-start hover:border-[var(--primary)] transition-colors group"
    >
      <div>
        <div className="relative aspect-video bg-[var(--elevated)] overflow-hidden">
          <img
            src={course.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600"}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {course.featured && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold">
              🔥 Bestseller
            </span>
          )}
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[10px] font-semibold inline-flex items-center gap-1 tabular-nums">
            <Clock className="w-3 h-3" /> {course.duration}
          </span>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-[var(--warning)] fill-current" />
              <strong className="text-[var(--text)]">{course.rating}</strong>
              <span>({course.studentsCount.toLocaleString()} learners)</span>
            </span>
            <Badge variant={course.price === 0 ? "success" : "neutral"}>
              {course.price === 0 ? "Free" : `$${course.price}`}
            </Badge>
          </div>

          <h3 className="text-sm font-bold text-[var(--text)] line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
            {course.title}
          </h3>

          {skills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {skills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-md bg-[var(--elevated)] border border-[var(--border)] text-[11px] font-medium text-[var(--muted)]"
                >
                  {s}
                </span>
              ))}
              {extraSkills > 0 && (
                <span className="text-[11px] font-medium text-[var(--muted)]">+{extraSkills}</span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 border-t border-[var(--border-soft)] flex items-center justify-between gap-2">
        <span className="px-3 py-1 rounded-full border border-[var(--primary)] text-[var(--primary)] text-xs font-semibold">
          {owned ? `Continue (${progressPercent}%)` : "Enroll"}
        </span>
        <span className="text-xs font-semibold text-[var(--muted)] group-hover:text-[var(--primary)] inline-flex items-center gap-1">
          View details <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </Link>
  );
}

export default function HomePageView() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { courses, enrolledCourseIds, isEnrolled, getCourseProgress } = useCourses();
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return courses
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.categoryLabel.toLowerCase().includes(q) ||
          c.skills.some((s) => s.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [courses, query]);

  const continueCourses = useMemo(
    () => courses.filter((c) => enrolledCourseIds.includes(c.id)),
    [courses, enrolledCourseIds]
  );

  const popularCourses = useMemo(
    () => [...courses].sort((a, b) => b.studentsCount - a.studentsCount).slice(0, 4),
    [courses]
  );

  const newCourses = useMemo(() => {
    const popularIds = new Set(popularCourses.map((c) => c.id));
    return [...courses]
      .filter((c) => !popularIds.has(c.id))
      .sort((a, b) => {
        const aTime = (a as any).createdAt ? new Date((a as any).createdAt).getTime() : 0;
        const bTime = (b as any).createdAt ? new Date((b as any).createdAt).getTime() : 0;
        return bTime - aTime;
      })
      .slice(0, 6);
  }, [courses, popularCourses]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-10 ${
          isLoggedIn ? "pt-20" : "pt-24"
        }`}
      >
        {/* Content-First Split Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-semibold">
              <Rocket className="w-3.5 h-3.5" /> Learn. Practice. Grow.
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text)] leading-tight">
              Learn engineering skills.{" "}
              <span className="block text-[var(--primary)]">Build real systems.</span>
            </h1>

            <p className="text-sm text-[var(--muted)] max-w-xl">
              Explore curated courses, practice hands-on DSA patterns, and earn verifiable engineering credentials.
            </p>

            {/* Search Bar with Live Suggestions */}
            <div className="relative max-w-xl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setShowSuggestions(false);
                  navigate(query.trim() ? `/courses?q=${encodeURIComponent(query.trim())}` : "/courses");
                }}
                className="flex items-center gap-2 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
              >
                <Search className="w-4 h-4 text-[var(--muted)] ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="Search courses... (e.g. React, System Design, AI)"
                  aria-label="Search courses"
                  className="flex-1 bg-transparent px-2 py-1.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
                />
                <Button type="submit" size="sm">
                  Search
                </Button>
              </form>

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-1.5 z-50 shadow-lg dark:shadow-none">
                  {suggestions.map((s) => (
                    <Link
                      key={s.id}
                      to={`/courses/${s.id}`}
                      className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--elevated)] text-sm"
                    >
                      <span className="font-medium text-[var(--text)] truncate">{s.title}</span>
                      <span className="text-xs text-[var(--muted)] shrink-0 ml-3">{s.categoryLabel}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Category Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_CHIPS.map((chip) => (
                <Link
                  key={chip.id}
                  to={chip.href}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    chip.id === "all"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)]"
                  }`}
                >
                  {chip.label}
                </Link>
              ))}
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
