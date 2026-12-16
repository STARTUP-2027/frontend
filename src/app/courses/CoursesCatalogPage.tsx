"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowRight, BookOpen, Check, ChevronDown, Clock, Filter, Search, Star, X } from "lucide-react";
import { useCourses, type Course } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { SiteFooter, SiteNav } from "../../App";
import { Badge, Button, EmptyState } from "../../components/ui";

const CATEGORY_OPTIONS = [
  { id: "all", label: "All Categories" },
  { id: "ai", label: "AI & Machine Learning" },
  { id: "fullstack", label: "Full-Stack & Systems" },
  { id: "security", label: "Cybersecurity & Zero Trust" },
  { id: "devops", label: "Cloud & DevOps" },
];

const DURATION_OPTIONS = [
  { id: "all", label: "Any Duration" },
  { id: "short", label: "Under 10 Hours" },
  { id: "medium", label: "10 – 16 Hours" },
  { id: "long", label: "16+ Hours" },
];

const PAGE_SIZE = 12;

function parseHours(durationStr: string): number {
  const match = String(durationStr || "").match(/(\d+(\.\d+)?)/);
  return match ? Number(match[1]) : 10;
}

const ALT_COURSE_IMAGES = [
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=700",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=700",
  "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=700",
  "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=700",
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=700",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=700",
];

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full h-10 px-3.5 rounded-xl bg-white dark:bg-[#1F1F28] border text-sm font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${
          open
            ? "border-[#124189] ring-2 ring-[#124189]/20 text-[#124189] dark:text-white"
            : "border-[#C7C4D8] dark:border-[#302F3E] text-[#1B1B24] dark:text-[#E4E1EE] hover:border-[#124189]/60"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-[#464555] dark:text-[#C7C4D8] transition-transform duration-200 ${open ? "rotate-180 text-[#124189]" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] shadow-xl py-1.5 overflow-hidden"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#EEF2FF] dark:bg-[#124189]/30 text-[#124189] dark:text-white font-semibold"
                    : "text-[#1B1B24] dark:text-[#E4E1EE] hover:bg-[#F5F2FF] dark:hover:bg-white/5"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[#124189] dark:text-sky-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CoursesCatalogPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { courses, isEnrolled, getCourseProgress, enrollInCourse } = useCourses();
  const [searchParams, setSearchParams] = useSearchParams();

  const [hydrating, setHydrating] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setHydrating(false), 250);
    return () => clearTimeout(t);
  }, []);
  const isLoading = hydrating && courses.length === 0;

  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");
  const [debouncedQ, setDebouncedQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [level, setLevel] = useState(searchParams.get("level") || "all");
  const [price, setPrice] = useState(searchParams.get("price") || "all");
  const [duration, setDuration] = useState(searchParams.get("duration") || "all");
  const [minRating, setMinRating] = useState(searchParams.get("rating") || "0");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "popular");
  const [page, setPage] = useState(Math.max(1, Number(searchParams.get("page") || 1)));

  // Debounce search input (250ms)
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Sync filters -> URL only when query string actually changes
  useEffect(() => {
    const next: Record<string, string> = {};
    if (debouncedQ) next.q = debouncedQ;
    if (category !== "all") next.category = category;
    if (level !== "all") next.level = level;
    if (price !== "all") next.price = price;
    if (duration !== "all") next.duration = duration;
    if (minRating !== "0") next.rating = minRating;
    if (sortBy !== "popular") next.sort = sortBy;
    if (page > 1) next.page = String(page);

    const nextQuery = new URLSearchParams(next).toString();
    const currentQuery = searchParams.toString();
    if (nextQuery !== currentQuery) {
      setSearchParams(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ, category, level, price, duration, minRating, sortBy, page]);

  const filtered = useMemo(() => {
    const q = debouncedQ.toLowerCase();
    const minR = Number(minRating) || 0;

    const list = courses.filter((c) => {
      if (q) {
        const match =
          c.title.toLowerCase().includes(q) ||
          c.tagline.toLowerCase().includes(q) ||
          c.categoryLabel.toLowerCase().includes(q) ||
          c.skills.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (category !== "all" && c.category !== category) return false;
      if (level !== "all" && c.level !== level) return false;
      if (price === "free" && c.price !== 0) return false;
      if (price === "paid" && c.price === 0) return false;

      const hrs = parseHours(c.duration);
      if (duration === "short" && hrs >= 10) return false;
      if (duration === "medium" && (hrs < 10 || hrs > 16)) return false;
      if (duration === "long" && hrs <= 16) return false;

      if (minR > 0 && c.rating < minR) return false;
      return true;
    });

    if (sortBy === "rating") return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === "newest") return [...list].reverse();
    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    return [...list].sort((a, b) => b.studentsCount - a.studentsCount);
  }, [courses, debouncedQ, category, level, price, duration, minRating, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const clearAll = () => {
    setSearchInput("");
    setDebouncedQ("");
    setCategory("all");
    setLevel("all");
    setPrice("all");
    setDuration("all");
    setMinRating("0");
    setSortBy("popular");
    setPage(1);
  };

  const activeChips: Array<{ key: string; label: string; onClear: () => void }> = [];
  if (debouncedQ) activeChips.push({ key: "q", label: `Search: "${debouncedQ}"`, onClear: () => { setSearchInput(""); setDebouncedQ(""); } });
  if (category !== "all") {
    const label = CATEGORY_OPTIONS.find((c) => c.id === category)?.label || category;
    activeChips.push({ key: "cat", label, onClear: () => setCategory("all") });
  }
  if (level !== "all") activeChips.push({ key: "lvl", label: level, onClear: () => setLevel("all") });
  if (price !== "all") activeChips.push({ key: "price", label: price === "free" ? "Free" : "Paid", onClear: () => setPrice("all") });
  if (duration !== "all") activeChips.push({ key: "dur", label: DURATION_OPTIONS.find((d) => d.id === duration)?.label || duration, onClear: () => setDuration("all") });
  if (minRating !== "0") activeChips.push({ key: "rat", label: `${minRating}★+`, onClear: () => setMinRating("0") });

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF8FF] dark:bg-[#13121B] text-[#1B1B24] dark:text-[#E4E1EE]">
      <SiteNav />

      <main className={`flex-1 ${isLoggedIn ? "pt-16" : "pt-20"}`}>
        {/* Section 1: Lavender-Tinted Hero & Filter Controls */}
        <section className="border-b border-[#C7C4D8] dark:border-[#302F3E] bg-gradient-to-b from-[#F0ECF9] to-[#F5F2FF] dark:from-[#1B1B24] dark:to-[#13121B]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5 max-w-2xl">
                <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#1B1B24] dark:text-[#E4E1EE]">
                  Courses &amp; Engineering Tracks
                </h1>
                <p className="text-sm sm:text-base text-[#464555] dark:text-[#C7C4D8]">
                  Deep, visual-first engineering curricula built around state diagrams, complexity proofs, and graded problem labs.
                </p>
              </div>
            </div>

            {/* Search, Filters & Sort Toolbar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              <div className="lg:col-span-5 relative">
                <Search className="w-4 h-4 text-[#464555] dark:text-[#C7C4D8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search courses, algorithms, or skills..."
                  aria-label="Search courses"
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] text-sm text-[#1B1B24] dark:text-[#E4E1EE] placeholder:text-[#464555] dark:placeholder:text-[#C7C4D8] focus:outline-none focus:ring-2 focus:ring-[#124189]"
                />
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <FilterDropdown
                  label="Filter by category"
                  value={category}
                  onChange={(val) => {
                    setCategory(val);
                    setPage(1);
                  }}
                  options={CATEGORY_OPTIONS.map((c) => ({ value: c.id, label: c.label }))}
                />
                <FilterDropdown
                  label="Filter by level"
                  value={level}
                  onChange={(val) => {
                    setLevel(val);
                    setPage(1);
                  }}
                  options={[
                    { value: "all", label: "All Levels" },
                    { value: "Beginner", label: "Beginner" },
                    { value: "Intermediate", label: "Intermediate" },
                    { value: "Advanced", label: "Advanced" },
                  ]}
                />
                <FilterDropdown
                  label="Sort courses"
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  options={[
                    { value: "popular", label: "Sort: Popular" },
                    { value: "rating", label: "Sort: Highest Rated" },
                    { value: "newest", label: "Sort: Newest" },
                    { value: "price-asc", label: "Sort: Price Low-High" },
                  ]}
                />
              </div>
            </div>

            {/* Quick Topic Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setCategory(opt.id);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${active
                      ? "bg-[#124189] text-white"
                      : "bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] text-[#464555] dark:text-[#C7C4D8] hover:text-[#1B1B24] dark:hover:text-white"
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Course Grid + Pagination */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-12 flex flex-col gap-10">
          {paginated.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-6 h-6" />}
              title="No courses match your filters"
              description="Try clearing a filter or searching for a broader engineering topic."
              action={<Button onClick={clearAll}>Clear All Filters</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {paginated.map((c, idx) => {
                const enrolled = isEnrolled(c.id);
                const pct = getCourseProgress(c.id).percentage;
                const thumb = c.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=700";
                const hoverThumb =
                  (c as Course & { hoverThumbnailUrl?: string }).hoverThumbnailUrl ||
                  ALT_COURSE_IMAGES[idx % ALT_COURSE_IMAGES.length];

                return (
                  <div
                    key={c.id}
                    role="button"
                    tabIndex={0}
                    className="group rounded-xl bg-white dark:bg-[#1B1B24] border border-[#C7C4D8] dark:border-[#302F3E] shadow-sm transition-transform duration-150 hover:-translate-y-1 flex flex-col overflow-hidden cursor-pointer"
                    onClick={() => navigate(`/courses/${c.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") navigate(`/courses/${c.id}`);
                    }}
                  >
                    <div className="relative aspect-video w-full bg-[var(--elevated)] overflow-hidden">
                      <img src={thumb} alt={c.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      <img
                        src={hoverThumb}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"
                      />
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--primary)] truncate">
                          {c.categoryLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-[var(--text)] shrink-0">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {c.rating}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[var(--text)] leading-snug line-clamp-2">
                        {c.title}
                      </h3>

                      <div className="flex items-center gap-3 text-xs text-[var(--muted)] mt-auto">
                        <span>{c.level}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {c.duration}
                        </span>
                        <span>·</span>
                        <span>{c.lessonsCount} lessons</span>
                      </div>

                      {enrolled ? (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-[var(--success)]">Enrolled</span>
                            <span className="text-[var(--muted)]">{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[var(--elevated)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--success)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/learn/${c.id}`);
                            }}
                          >
                            Continue <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-center justify-between">
                            <Badge variant={c.price === 0 ? "success" : "neutral"}>
                              {c.price === 0 ? "Free" : `$${c.price}`}
                            </Badge>
                          </div>
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isLoggedIn) {
                                navigate("/signin");
                                return;
                              }
                              if (c.price > 0) {
                                navigate(`/courses/${c.id}`);
                                return;
                              }
                              enrollInCourse(c.id);
                            }}
                          >
                            {c.price === 0 ? "Enroll" : `Enroll · $${c.price}`}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Bar */}
          {filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#C7C4D8] dark:border-[#302F3E]">
              <span className="text-xs font-medium text-[#464555] dark:text-[#C7C4D8] tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}{" "}
                {filtered.length === 1 ? "course" : "courses"}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      pageNum === safePage
                        ? "bg-[#124189] text-white"
                        : "bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] text-[#1B1B24] dark:text-[#E4E1EE] hover:bg-[#F5F2FF] dark:hover:bg-white/5"
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Section 3: Structured Learning Roadmaps */}
        <section className="border-y border-[#C7C4D8] dark:border-[#302F3E] bg-[#F5F2FF] dark:bg-[#1B1B24]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-2 max-w-2xl">
                <h2 className="text-2xl font-bold text-[#1B1B24] dark:text-[#E4E1EE]">
                  Structured Learning Roadmaps
                </h2>
                <p className="text-sm text-[#464555] dark:text-[#C7C4D8]">
                  Follow curated multi-course sequences designed for interview readiness and systems depth.
                </p>
              </div>
              <span className="font-mono text-xs text-[#124189] dark:text-[#C3C0FF]">3 guided paths</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2.5">
                  <span className="self-start px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">
                    12 Weeks · 3 Courses
                  </span>
                  <h3 className="text-base font-bold text-[#1B1B24] dark:text-[#E4E1EE]">
                    Interview Mastery Path
                  </h3>
                  <p className="text-xs text-[#464555] dark:text-[#C7C4D8]">
                    Core DSA → Trees &amp; Heaps → Dynamic Programming &amp; Graphs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategory("dsa")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#124189] dark:text-[#C3C0FF] hover:underline cursor-pointer"
                >
                  <span>Explore Path</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2.5">
                  <span className="self-start px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-xs font-semibold">
                    10 Weeks · 3 Courses
                  </span>
                  <h3 className="text-base font-bold text-[#1B1B24] dark:text-[#E4E1EE]">
                    Backend &amp; Systems Architect
                  </h3>
                  <p className="text-xs text-[#464555] dark:text-[#C7C4D8]">
                    Async Event Loops → Database Internals → Distributed Systems.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategory("systems")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#124189] dark:text-[#C3C0FF] hover:underline cursor-pointer"
                >
                  <span>Explore Path</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#1F1F28] border border-[#C7C4D8] dark:border-[#302F3E] flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2.5">
                  <span className="self-start px-2.5 py-0.5 rounded-full bg-[#124189] text-white text-xs font-semibold">
                    8 Weeks · 3 Courses
                  </span>
                  <h3 className="text-base font-bold text-[#1B1B24] dark:text-[#E4E1EE]">
                    AI &amp; Cloud Engineering
                  </h3>
                  <p className="text-xs text-[#464555] dark:text-[#C7C4D8]">
                    RAG Pipelines → Multi-Agent Systems → Kubernetes &amp; GitOps.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategory("ai")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#124189] dark:text-[#C3C0FF] hover:underline cursor-pointer"
                >
                  <span>Explore Path</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
