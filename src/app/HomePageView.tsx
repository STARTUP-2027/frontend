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
          </div>
        </section>

        {/* Technology grid */}
        <section id="technologies" className="flex flex-col gap-4">
          <SectionHeading title="Explore by Technology" subtitle="" href="/courses" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {TECHNOLOGIES.map(({ label, icon: TechIcon, to, className }) => (
              <Link key={label} to={to} className="flex h-[94px] flex-col items-center justify-center gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[#9b91ef]">
                <span className={`grid h-10 w-10 place-items-center rounded-[10px] ${className}`}>
                  <TechIcon className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-bold">{label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular courses */}
        <section id="courses" className="flex flex-col gap-4">
          <SectionHeading title="Popular Courses" subtitle="Most loved courses by our learners" href="/courses?sort=popular" />
          <div className="flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
            {popularCourses.map((course) => (
              <CourseCard key={course.id} course={course} owned={isLoggedIn && isEnrolled(course.id)} />
            ))}
          </div>
        </section>

        {/* Learning paths and playground */}
        <section id="playground" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Learning Paths" subtitle="Structured learning journeys to master skills" href="/learning-paths" />
            <div className="grid h-full grid-cols-12 gap-4 rounded-[16px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] to-[#eeecff] p-4 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
              <div className="col-span-12 flex flex-col gap-2 sm:col-span-8">
                {[
                  { title: "Full-Stack Developer Roadmap", meta: "12 courses • 8 projects", icon: Layers3, to: "/learning-paths" },
                  { title: "AI & Machine Learning Roadmap", meta: "10 courses • 6 projects", icon: Sparkles, to: "/learning-paths" },
                  { title: "DevOps Engineer Roadmap", meta: "9 courses • 5 projects", icon: Cloud, to: "/learning-paths" },
                ].map(({ title, meta, icon: PathIcon, to }) => (
                  <Link key={title} to={to} className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm transition hover:border-[#9b91ef]">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-[#eeecff] text-[#4f35e5]"><PathIcon className="h-4 w-4" /></span>
                      <span className="min-w-0">
                        <b className="block truncate text-[12px]">{title}</b>
                        <small className="text-[10px] text-[var(--muted)]">{meta}</small>
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                  </Link>
                ))}
              </div>
              <div className="hidden items-center justify-center sm:col-span-4 sm:flex">
                <svg className="h-44 w-36" viewBox="0 0 140 180" fill="none" aria-hidden="true">
                  <path d="M25 165C25 130 105 130 105 98C105 68 45 72 45 45C45 25 85 22 98 18" stroke="#C6BFFF" strokeWidth="14" strokeLinecap="round" />
                  <path d="M25 165C25 130 105 130 105 98C105 68 45 72 45 45C45 25 85 22 98 18" stroke="#4F35E5" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
                  <circle cx="25" cy="165" r="7" fill="#4F35E5" /><circle cx="105" cy="98" r="7" fill="#6B4EFF" /><circle cx="45" cy="45" r="7" fill="#4F35E5" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5"><span className="h-6 w-1 rounded-full bg-[#4f35e5]" /><h2 className="text-[20px] font-bold">Hands-on Coding Playground</h2></div>
                <p className="mt-1 pl-[14px] text-[12px] text-[var(--muted)]">Code, practice and get instant feedback</p>
              </div>
              <Link to="/playground" className="mb-0.5 rounded-full bg-[#4f35e5] px-3 py-1.5 text-[11px] font-bold text-white">Try Playground</Link>
            </div>
            <div className="grid h-full min-h-[206px] overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-sm sm:grid-cols-12">
              <div className="flex flex-col justify-between bg-[#1e1b38] p-4 text-[#e1e0ff] sm:col-span-8">
                <div className="flex items-center justify-between">
                  <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value as keyof typeof PLAYGROUND_SNIPPETS)}
                    className="rounded-md border border-[#474556] bg-[#272840] px-2 py-1 text-[10px] text-white"
                  >
                    <option value="java">Java</option><option value="python">Python</option><option value="js">JavaScript</option>
                  </select>
                  <span className="text-[10px] text-[#c8c4d8]">{language === "java" ? "Main.java" : language === "python" ? "main.py" : "main.js"}</span>
                </div>
                <pre className="my-4 whitespace-pre-wrap font-mono text-[11px] leading-6">
                  <code>{PLAYGROUND_SNIPPETS[language]}</code>
                </pre>
                <div className="flex justify-end"><button type="button" onClick={runCode} className="rounded-full bg-[#4f35e5] px-4 py-1.5 text-[11px] font-bold text-white">Run</button></div>
              </div>
              <div className="border-t border-[var(--border)] p-4 sm:col-span-4 sm:border-l sm:border-t-0">
                <p className="border-b border-[var(--border)] pb-2 text-[11px] font-bold text-[var(--muted)]">Output</p>
                <div className="mt-3 flex items-center gap-1 text-[11px] font-bold text-emerald-600"><span>✓</span>{output}</div>
              </div>
            </div>
          </div>
        </section>

        <CareerSkillsSection />

        {/* Projects and arena */}
        <section id="arena" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Build Real-World Projects" subtitle="Apply what you learn by building projects" href="/courses" />
            <div className="grid h-full grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { title: "E-Commerce Website", meta: "Easy • 3h", icon: Layers3, tone: "bg-indigo-50 text-indigo-600" },
                { title: "AI Chatbot with RAG", meta: "Medium • 5h", icon: Sparkles, tone: "bg-violet-50 text-violet-600" },
                { title: "Microservices Architecture", meta: "Advanced • 8h", icon: Network, tone: "bg-sky-50 text-sky-600" },
              ].map(({ title, meta, icon: ProjectIcon, tone }) => (
                <Link key={title} to="/courses" className="flex min-h-[112px] flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm transition hover:border-[#9b91ef]">
                  <span className={`grid h-10 w-10 place-items-center rounded-[10px] ${tone}`}><ProjectIcon className="h-5 w-5" /></span>
                  <div><b className="block text-[11px]">{title}</b><small className="text-[10px] text-[var(--muted)]">{meta}</small></div>
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Practice Arena" subtitle="Challenge yourself with daily problems & contests" href="/arena" />
            <div className="grid h-full min-h-[112px] grid-cols-12 gap-2 rounded-[16px] border border-[var(--border)] bg-[var(--elevated)] p-4">
              <Link to="/arena" className="col-span-12 flex items-center gap-3 rounded-[12px] bg-gradient-to-r from-[#4f35e5] to-[#522ee7] p-4 text-white sm:col-span-8">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-amber-100 text-amber-800"><Trophy className="h-6 w-6" /></span>
                <div><b className="block text-[13px]">Daily Coding Challenge</b><small className="text-[10px] text-white/80">Solve today&apos;s problem and maintain your streak!</small></div>
              </Link>
              <div className="col-span-12 grid grid-cols-2 gap-2 sm:col-span-4 sm:grid-cols-1">
                {[{ value: "15", label: "Day Streak", icon: Zap }, { value: "Top 5%", label: "Leaderboard", icon: BarChart3 }].map(({ value, label, icon: ArenaIcon }) => (
                  <div key={label} className="flex items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--surface)] p-2">
                    <ArenaIcon className="h-4 w-4 text-[#4f35e5]" /><div><b className="block text-[11px]">{value}</b><small className="text-[9px] text-[var(--muted)]">{label}</small></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DSA and certificates */}
        <section id="dsa" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="DSA Sheets & Interview Preparation" subtitle="Follow structured sheets for interviews" href="/dsa-sheet" />
            <div className="grid h-full grid-cols-12 gap-4 rounded-[16px] border border-[var(--border)] bg-[var(--elevated)] p-4">
              <div className="col-span-12 space-y-2 sm:col-span-8">
                {[
                  { title: "Blind 75 Sheet", meta: "75 Problems", icon: Braces },
                  { title: "Striver's DSA Sheet", meta: "191 Questions", icon: BarChart3 },
                  { title: "Pattern-wise DSA", meta: "450+ Problems", icon: Network },
                ].map(({ title, meta, icon: SheetIcon }) => (
                  <Link key={title} to="/dsa-sheet" className="flex items-center justify-between rounded-[9px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
                    <span className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#eeecff] text-[#4f35e5]"><SheetIcon className="h-4 w-4" /></span><span><b className="block text-[11px]">{title}</b><small className="text-[9px] text-[var(--muted)]">{meta}</small></span></span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--muted)]" />
                  </Link>
                ))}
              </div>
              <div className="hidden items-center justify-center sm:col-span-4 sm:flex">
                <svg className="h-32 w-32" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                  <rect x="16" y="72" width="16" height="32" rx="4" fill="#C6BFFF" /><rect x="42" y="54" width="16" height="50" rx="4" fill="#8C80FF" /><rect x="68" y="34" width="16" height="70" rx="4" fill="#6B4EFF" />
                  <path d="M16 58L48 34L66 42L96 14" stroke="#4F35E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M82 14H96V28" stroke="#4F35E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Certifications & Achievements" subtitle="Showcase your skills with verified certificates" href="/profile" />
            <div className="flex h-full items-center justify-between rounded-[16px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] to-[#eeecff] p-6 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
              <div className="flex items-center gap-4">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700"><GraduationCap className="h-8 w-8" /></span>
                <div><h3 className="text-[18px] font-bold leading-6">Complete Courses.<br />Earn Certificates.</h3><p className="mt-1 text-[10px] text-[var(--muted)]">Stand out in your resume and career.</p></div>
              </div>
              <div className="hidden w-44 flex-col items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 text-center shadow-sm sm:flex">
                <b className="text-[12px]">Certificate</b><small className="text-[10px] text-[var(--muted)]">of Completion</small><span className="mt-2 h-1 w-16 rounded-full bg-[#eeecff]" /><Trophy className="mt-2 h-5 w-5 text-amber-500" />
              </div>
            </div>
          </div>
        </section>

        {/* Enterprise and community */}
        <section id="enterprise" className="grid gap-6 lg:grid-cols-12">
          <div className="grid items-center gap-4 overflow-hidden rounded-[16px] border border-[var(--border)] bg-gradient-to-r from-[#f5f2ff] to-[#eeecff] p-6 sm:grid-cols-12 lg:col-span-7 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
            <div className="flex flex-col items-start gap-3 sm:col-span-7">
              <h2 className="text-[18px] font-bold leading-6">Upskill your engineering team with Astra Academy</h2>
              <p className="text-[11px] text-[var(--muted)]">Track progress, conduct assessments and build a skilled workforce.</p>
              <Link to="/enterprise" className="inline-flex items-center gap-1 rounded-full bg-[#4f35e5] px-4 py-2 text-[11px] font-bold text-white">Explore Enterprise Solutions <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=700" alt="Engineering team collaborating" className="h-36 w-full rounded-[12px] object-cover sm:col-span-5" />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-[16px] border border-[var(--border)] bg-gradient-to-r from-[#f5f2ff] to-[#eeecff] p-6 lg:col-span-5 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
            <div className="flex flex-col items-start gap-3">
              <h2 className="text-[18px] font-bold">Join Our Developer Community</h2>
              <p className="text-[11px] text-[var(--muted)]">Ask questions, share projects and grow together.</p>
              <Link to="/arena" className="inline-flex items-center gap-1 rounded-full bg-[#4f35e5] px-4 py-2 text-[11px] font-bold text-white">Join Community <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="hidden flex-col items-end gap-2 sm:flex">
              <div className="flex -space-x-2">{["AS", "PV", "RM"].map((name, index) => <span key={name} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white text-[8px] font-bold text-white" style={{ background: ["#22c55e", "#f97316", "#6366f1"][index] }}>{name}</span>)}</div>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[9px] font-bold">10K+ Members</span>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="flex flex-col gap-4">
          <SectionHeading title="What Our Learners Say" subtitle="Real stories from our amazing community" href="/community" />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { quote: "Astra Academy helped me crack FAANG interviews. The content is amazing!", name: "Aman Sharma", role: "SDE @ Google", initials: "AS" },
              { quote: "The React and system design courses took my skills to the next level.", name: "Priya Verma", role: "Full Stack Engineer", initials: "PV" },
              { quote: "Structured learning paths and daily practice made preparation simple.", name: "Rohan Mehta", role: "SDE @ Microsoft", initials: "RM" },
            ].map((review) => (
              <article key={review.name} className="flex h-full flex-col justify-between gap-4 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-[12px] leading-5 text-[var(--text)]">&ldquo;{review.quote}&rdquo;</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#eeecff] text-[10px] font-bold text-[#4f35e5]">{review.initials}</span><div><b className="block text-[11px]">{review.name}</b><small className="text-[10px] text-[var(--muted)]">{review.role}</small></div></div>
                  <span className="text-[10px] tracking-[1px] text-amber-400">★★★★★</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <CourseAdventureBanner />
      </main>

      <SiteFooter />
    </div>
  );
}
