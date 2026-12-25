"use client";

import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  GitBranch,
  HelpCircle,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useCourses } from "../context/CourseContext";
import { StitchPublicShell } from "../../components/stitch/StitchPublicShell";
import CourseCard from "./CourseCard";

const CATEGORIES = [
  { id: "all", label: "All Tracks" },
  { id: "dsa", label: "DSA & Graphs" },
  { id: "system", label: "System Design" },
  { id: "ai", label: "AI & Agents" },
  { id: "fullstack", label: "Full-Stack" },
];

const ROADMAPS = [
  {
    badge: "12 Weeks · 3 Courses",
    badgeClass: "stitch-badge-easy",
    title: "Interview Mastery Path",
    desc: "Core DSA → Trees & Heaps → Dynamic Programming & Graphs.",
  },
  {
    badge: "10 Weeks · 3 Courses",
    badgeClass: "stitch-badge-medium",
    title: "Backend & Systems Architect",
    desc: "Async Event Loops → Database Internals → Distributed Systems.",
  },
  {
    badge: "8 Weeks · 3 Courses",
    badgeClass: "stitch-badge-primary",
    title: "Competitive Algorithms",
    desc: "Bit Manipulation → Dynamic Programming → Segment Trees & Range Queries.",
  },
];

const HIGHLIGHTS = [
  {
    icon: FileText,
    title: "Concise Text Guides",
    desc: "Skimmable 8–12 minute chapters with invariants and complexity proofs.",
  },
  {
    icon: GitBranch,
    title: "State Flowcharts",
    desc: "Step-by-step recursion trees, pointer traces, and distributed sequence diagrams.",
  },
  {
    icon: HelpCircle,
    title: "Checkpoint Quizzes",
    desc: "Instant complexity and edge-case quizzes after every concept block.",
  },
  {
    icon: ShieldCheck,
    title: "Signed Credentials",
    desc: "Cryptographically verifiable certificates tied to your passed assessments.",
  },
];

export default function CoursesCatalogPage() {
  const { courses } = useCourses();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);

  const filtered = courses
    .filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.tagline || "").toLowerCase().includes(q) ||
        (c.categoryLabel || "").toLowerCase().includes(q) ||
        (c.instructor?.name || "").toLowerCase().includes(q);
      const matchesCat =
        category === "all" ||
        String(c.category || "").toLowerCase().includes(category) ||
        String(c.categoryLabel || "").toLowerCase().includes(category);
      const matchesLevel =
        level === "all" || String(c.level || "").toLowerCase() === level;
      return matchesSearch && matchesCat && matchesLevel;
    })
    .sort((a, b) => {
      if (sort === "rating") return (b.rating || 0) - (a.rating || 0);
      return (b.studentsCount || 0) - (a.studentsCount || 0);
    });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <StitchPublicShell fullWidth>
      {/* Hero & Filter Controls */}
      <section className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-low)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)]">
                <span className="w-2 h-2 rounded-full bg-[var(--st-primary)]" />
                <span className="stitch-mono text-xs text-[var(--st-on-surface-variant)]">
                  Text · Flowcharts · Diagrams · Interactive Quizzes
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--st-on-surface)]">
                Courses &amp; Engineering Tracks
              </h1>
              <p className="text-sm sm:text-base text-[var(--st-on-surface-variant)]">
                Deep, visual-first engineering curricula built around state diagrams, complexity proofs, and graded problem labs — zero fluff, zero hour-long videos.
              </p>
            </div>
            <span className="stitch-mono text-xs tabular-nums px-3.5 py-2 rounded bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-[var(--st-on-surface)]">
              {filtered.length} courses · Page {safePage} of {totalPages}
            </span>
          </div>

          {/* 4-column Search, Topic, Level, Sort Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)] pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search courses, algorithms, or instructors..."
                className="stitch-input pl-10"
              />
            </div>
            <div className="lg:col-span-3">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="stitch-input cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id === "all" ? "All Topics" : c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2">
              <select
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className="stitch-input cursor-pointer"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Foundations</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="lg:col-span-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="stitch-input cursor-pointer"
              >
                <option value="popular">Sort: Popular</option>
                <option value="rating">Sort: Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--st-primary-container)] text-[var(--st-on-primary-container)]"
                      : "bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-12 space-y-8">
        {visible.length === 0 ? (
          <div className="stitch-card p-12 text-center space-y-3">
            <h2 className="text-lg font-semibold text-[var(--st-on-surface)]">
              No matching courses
            </h2>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              Try clearing your search query or switching category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setLevel("all");
              }}
              className="stitch-btn-secondary mt-2 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {/* Pagination Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <span className="text-xs text-[var(--st-on-surface-variant)] tabular-nums">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} courses
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="stitch-btn-secondary text-xs py-1.5 px-3 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium tabular-nums cursor-pointer ${
                  p === safePage
                    ? "bg-[var(--st-primary-container)] text-white"
                    : "border border-[var(--st-outline-variant)] text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)]"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="stitch-btn-secondary text-xs py-1.5 px-3 disabled:opacity-40 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Structured Learning Roadmaps */}
      <section
        id="roadmaps"
        className="border-t border-[var(--st-outline-variant)] bg-[var(--st-surface-low)]"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--st-on-surface)]">
                Structured Learning Roadmaps
              </h2>
              <p className="text-sm text-[var(--st-on-surface-variant)]">
                Follow curated multi-course sequences designed for interview readiness and systems depth.
              </p>
            </div>
            <span className="text-xs text-[var(--st-on-surface-variant)] stitch-mono">
              3 guided paths
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROADMAPS.map((r) => (
              <div key={r.title} className="stitch-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <span className={`stitch-badge ${r.badgeClass} text-[11px]`}>{r.badge}</span>
                  <h3 className="text-base font-semibold text-[var(--st-on-surface)]">{r.title}</h3>
                  <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
                    {r.desc}
                  </p>
                </div>
                <Link
                  to="/dsa-sheet"
                  className="text-xs font-medium text-[var(--st-primary)] inline-flex items-center gap-1 hover:underline"
                >
                  View Roadmap <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built for reading, tracing, and verifying */}
      <section className="border-t border-[var(--st-outline-variant)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 space-y-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--st-on-surface)]">
              Built for reading, tracing, and verifying
            </h2>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              Every lesson pairs concise engineering prose with interactive SVG state flowcharts and graded comprehension checks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HIGHLIGHTS.map((h) => {
              const Icon = h.icon;
              return (
                <div key={h.title} className="stitch-card p-5 space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--st-surface-container)] flex items-center justify-center text-[var(--st-primary)]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">{h.title}</h3>
                  <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
                    {h.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner + Sponsored Slot */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pb-12 space-y-6">
        <div className="stitch-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--st-surface-low)]">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[var(--st-on-surface)]">
              Start your first track in under a minute
            </h3>
            <p className="text-xs text-[var(--st-on-surface-variant)]">
              One ₹100/month subscription unlocks all 18 tracks, 450+ problems, and verified certificates.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={courses[0] ? `/learn/${courses[0].id}` : "/courses"}
              className="stitch-btn-primary text-xs py-2.5 px-4"
            >
              Try Interactive Lesson <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/pricing" className="stitch-btn-secondary text-xs py-2.5 px-4">
              View ₹100/mo Plan
            </Link>
          </div>
        </div>

        <div className="stitch-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="stitch-badge stitch-badge-neutral stitch-mono text-[11px]">
                Sponsored
              </span>
              <span className="text-sm font-semibold text-[var(--st-on-surface)]">
                VectorDB Cloud — Sub-5ms Hybrid Vector Search
              </span>
            </div>
            <p className="text-xs text-[var(--st-on-surface-variant)]">
              Free 5M-vector cluster for Astra Academy engineers. Want to showcase your developer product in this slot?
            </p>
          </div>
          <Link to="/advertise" className="stitch-btn-secondary text-xs py-2 px-4 text-[var(--st-primary)]">
            Book This Ad Slot <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </StitchPublicShell>
  );
}
