"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { BookOpen, Clock, Filter, Search, Star, X } from "lucide-react";
import { useCourses, type Course } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { SiteFooter, SiteNav } from "../../App";
import { Badge, Button, EmptyState, PageHeader, Select, Skeleton } from "../../components/ui";

const CATEGORY_OPTIONS = [
  { id: "all", label: "All Categories" },
  { id: "ai", label: "AI & Machine Learning" },
  { id: "fullstack", label: "Full-Stack & Systems" },
  { id: "security", label: "Cybersecurity & Zero Trust" },
  { id: "devops", label: "Cloud & DevOps" },
];

const LEVEL_OPTIONS = ["all", "Beginner", "Intermediate", "Advanced"] as const;
const PRICE_OPTIONS = [
  { id: "all", label: "All Prices" },
  { id: "free", label: "Free" },
  { id: "paid", label: "Paid" },
];
const DURATION_OPTIONS = [
  { id: "all", label: "Any Duration" },
  { id: "short", label: "Under 10 Hours" },
  { id: "medium", label: "10 – 16 Hours" },
  { id: "long", label: "16+ Hours" },
];
const RATING_OPTIONS = [
  { value: "0", label: "All Ratings" },
  { value: "4.5", label: "4.5★ & up" },
  { value: "4.8", label: "4.8★ & up" },
];

const PAGE_SIZE = 12;

function parseHours(durationStr: string): number {
  const match = String(durationStr || "").match(/(\d+(\.\d+)?)/);
  return match ? Number(match[1]) : 10;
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const FilterPanel = (
    <div className="astra-card p-4 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[var(--text)]">Filters</h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Category</div>
        <div className="space-y-1">
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setCategory(opt.id);
                setPage(1);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                category === opt.id
                  ? "bg-[var(--accent-soft)] text-[var(--primary)] font-semibold"
                  : "text-[var(--text)] hover:bg-[var(--elevated)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Level</div>
        <div className="flex flex-wrap gap-1.5">
          {LEVEL_OPTIONS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevel(lvl);
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                level === lvl
                  ? "bg-[var(--primary)] text-white border-transparent"
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--elevated)]"
              }`}
            >
              {lvl === "all" ? "All" : lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Price</div>
        <div className="flex flex-wrap gap-1.5">
          {PRICE_OPTIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPrice(p.id);
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                price === p.id
                  ? "bg-[var(--primary)] text-white border-transparent"
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--elevated)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <Select
        label="Duration"
        value={duration}
        onChange={(e) => {
          setDuration(e.target.value);
          setPage(1);
        }}
        options={DURATION_OPTIONS.map((d) => ({ value: d.id, label: d.label }))}
      />

      <Select
        label="Minimum Rating"
        value={minRating}
        onChange={(e) => {
          setMinRating(e.target.value);
          setPage(1);
        }}
        options={RATING_OPTIONS}
      />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-6 ${isLoggedIn ? "pt-20" : "pt-24"}`}>
        {/* Title Row with Result Count & Sort Dropdown */}
        <PageHeader
          title="Courses"
          description="Explore hands-on engineering courses across AI, systems, DSA, and cloud."
          action={
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[var(--muted)] tabular-nums whitespace-nowrap">
                {filtered.length} {filtered.length === 1 ? "course" : "courses"}
              </span>
              <div className="w-44">
                <Select
                  aria-label="Sort courses"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  options={[
                    { value: "popular", label: "Sort: Popular" },
                    { value: "rating", label: "Sort: Highest Rated" },
                    { value: "newest", label: "Sort: Newest" },
                    { value: "price-asc", label: "Sort: Price Low-High" },
                  ]}
                />
              </div>
            </div>
          }
        />

        {/* Search & Mobile Filter Trigger */}
        <div className="flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses by title, skill, or topic..."
              aria-label="Search courses"
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            leftIcon={<Filter className="w-3.5 h-3.5" />}
            onClick={() => setMobileFiltersOpen((v) => !v)}
          >
            Filters
          </Button>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="lg:hidden space-y-2">
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-4 h-4" /> Close
              </Button>
            </div>
            {FilterPanel}
          </div>
        )}

        {/* Main 2-Column Layout: Sticky Left Filter Panel + Course Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className={`hidden lg:block lg:col-span-3 sticky ${isLoggedIn ? "top-20" : "top-24"}`}>
            {FilterPanel}
          </aside>

          <div className="lg:col-span-9 space-y-4">
            {/* Active Filters Chip Row */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pb-1">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-semibold cursor-pointer hover:opacity-85"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="astra-card p-4 space-y-3">
                    <Skeleton className="aspect-video w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            ) : paginated.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="w-5 h-5" />}
                title="No courses match your filters"
                description="Try clearing a filter or searching for a broader engineering topic."
                action={<Button size="sm" onClick={clearAll}>Clear All Filters</Button>}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {paginated.map((c: Course) => {
                    const owned = isLoggedIn && isEnrolled(c.id);
                    const progress = owned ? getCourseProgress(c.id).percentage : 0;
                    const lessonCount =
                      c.modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0) || c.lessonsCount || 0;

                    return (
                      <div key={c.id} className="astra-card overflow-hidden flex flex-col justify-between hover:border-[var(--primary)] transition-colors">
                        <Link to={`/courses/${c.id}`} className="block group">
                          <div className="relative aspect-video bg-[var(--elevated)] overflow-hidden">
                            <img
                              src={c.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600"}
                              alt={c.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>

                          <div className="p-4 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                              <span className="font-semibold text-[var(--primary)] truncate">{c.categoryLabel}</span>
                              <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                                <Star className="w-3.5 h-3.5 text-[var(--warning)] fill-current" />
                                <strong className="text-[var(--text)]">{c.rating}</strong>
                              </span>
                            </div>

                            <h3 className="text-sm font-bold text-[var(--text)] line-clamp-2 group-hover:text-[var(--primary)]">
                              {c.title}
                            </h3>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] tabular-nums">
                              <span>{c.level}</span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {c.duration}
                              </span>
                              <span>·</span>
                              <span>{lessonCount} lessons</span>
                            </div>

                            <div className="pt-1">
                              <Badge variant={c.price === 0 ? "success" : "neutral"}>
                                {c.price === 0 ? "Free" : `$${c.price}`}
                              </Badge>
                            </div>
                          </div>
                        </Link>

                        <div className="px-4 pb-4 pt-1">
                          {owned ? (
                            <Button
                              size="sm"
                              className="w-full"
                              onClick={() => navigate(`/learn/${c.id}`)}
                            >
                              Continue ({progress}%)
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="w-full"
                              onClick={() => {
                                if (!isLoggedIn) {
                                  navigate("/signin");
                                  return;
                                }
                                enrollInCourse(c.id);
                                navigate(`/learn/${c.id}`);
                              }}
                            >
                              {c.price === 0 ? "Enroll" : `Enroll - $${c.price}`}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination (when > 12 courses) */}
                {filtered.length > PAGE_SIZE && (
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-xs">
                    <span className="text-[var(--muted)] tabular-nums">
                      Page {safePage} of {totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        Previous
                      </Button>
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
              </>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
