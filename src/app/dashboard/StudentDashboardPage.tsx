"use client";

import { Link } from "react-router";
import { ArrowRight, Award, CheckCircle2, Code2, Flame, XCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCourses } from "../context/CourseContext";
import { StitchDashboardShell } from "../../components/stitch/StitchDashboardShell";
import RouteGuard from "../../components/RouteGuard";

const HEATMAP_WEEKS = 20;
const HEATMAP_DAYS = 7;

function getCellLevel(w: number, d: number): number {
  const hash = (w * 7 + d * 13 + 5) % 11;
  if (hash < 3) return 0;
  if (hash < 5) return 1;
  if (hash < 8) return 2;
  if (hash < 10) return 3;
  return 4;
}

const CELL_COLORS = [
  "bg-[var(--st-surface-container)]",
  "bg-emerald-900/50 dark:bg-emerald-900/60",
  "bg-emerald-700/70 dark:bg-emerald-700/80",
  "bg-emerald-500/85",
  "bg-emerald-400",
];

const RECENT_SUBMISSIONS = [
  { title: "1. Two Sum", meta: "Python 3.12 · 38 ms", status: "Accepted" },
  { title: "200. Number of Islands", meta: "TypeScript · 52 ms", status: "Accepted" },
  { title: "15. 3Sum", meta: "Python 3.12 · Case 2 failed", status: "Wrong Answer" },
];

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { courses, enrolledCourseIds, getCourseProgress } = useCourses();

  const enrolledCourses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => ({ ...c, progress: getCourseProgress(c.id) }));

  const activeCourse = enrolledCourses[0];
  const streak = user?.streak || 14;

  return (
    <RouteGuard>
      <StitchDashboardShell>
        <div className="space-y-8">
          {/* Welcome Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--st-on-surface)]">
                Welcome back, {user?.name?.split(" ")[0] || "Alex"}
              </h1>
              <p className="text-sm text-[var(--st-on-surface-variant)]">
                You&apos;re on a {streak}-day streak. Pick up where you left off.
              </p>
            </div>
            <Link to="/dsa-sheet" className="stitch-btn-secondary text-xs py-2 px-3.5">
              <Code2 className="w-4 h-4" /> Daily Challenge
            </Link>
          </div>

          {/* Continue Learning */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">Continue learning</h2>
            {activeCourse ? (
              <div className="stitch-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-24 h-16 rounded-lg overflow-hidden bg-[var(--st-surface-container)] shrink-0 hidden sm:block">
                    <img
                      src={
                        activeCourse.thumbnailUrl ||
                        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400"
                      }
                      alt={activeCourse.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="stitch-badge stitch-badge-medium text-[10px]">
                        {activeCourse.level || "Intermediate"}
                      </span>
                      <span className="stitch-mono text-[11px] text-[var(--st-on-surface-variant)] tabular-nums">
                        {activeCourse.progress.completed} / {activeCourse.progress.total || activeCourse.lessonsCount} lessons
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--st-on-surface)] truncate">
                      {activeCourse.title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-xs h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--st-primary-container)]"
                          style={{ width: `${activeCourse.progress.percentage || 34}%` }}
                        />
                      </div>
                      <span className="text-xs stitch-mono text-[var(--st-on-surface-variant)] tabular-nums">
                        {activeCourse.progress.percentage || 34}%
                      </span>
                    </div>
                  </div>
                </div>
                <Link
                  to={`/learn/${activeCourse.id}`}
                  className="stitch-btn-primary text-xs py-2.5 px-4 shrink-0"
                >
                  Resume Lesson <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="stitch-card p-6 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">
                    Start your first engineering track
                  </h3>
                  <p className="text-xs text-[var(--st-on-surface-variant)] mt-0.5">
                    Pick any course from the catalog to begin tracking progress.
                  </p>
                </div>
                <Link to="/courses" className="stitch-btn-primary text-xs">
                  Browse Courses
                </Link>
              </div>
            )}
          </section>

          {/* Practice Streak Heatmap + Solved by Difficulty */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-8 stitch-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                    Practice streak
                  </h2>
                  <p className="text-xs text-[var(--st-on-surface-variant)] tabular-nums">
                    318 submissions in the last 20 weeks
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs tabular-nums">
                  <span className="stitch-badge stitch-badge-medium">{streak}d current</span>
                  <span className="stitch-badge stitch-badge-easy">21d best</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="inline-flex gap-1.5">
                  {Array.from({ length: HEATMAP_WEEKS }, (_, w) => (
                    <div key={w} className="flex flex-col gap-1.5">
                      {Array.from({ length: HEATMAP_DAYS }, (_, d) => (
                        <span
                          key={d}
                          className={`w-3.5 h-3.5 rounded-[3px] ${CELL_COLORS[getCellLevel(w, d)]}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--st-on-surface-variant)]">
                <span>Hover a day to inspect submissions</span>
                <div className="flex items-center gap-1.5">
                  <span>Less</span>
                  {CELL_COLORS.map((c, i) => (
                    <span key={i} className={`w-2.5 h-2.5 rounded-[2px] ${c}`} />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </section>

            <section className="lg:col-span-4 stitch-card p-6 flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                    Solved by difficulty
                  </h2>
                  <p className="text-xs text-[var(--st-on-surface-variant)] tabular-nums">
                    4.0% of all 450 problems
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-[var(--st-surface-container)] border-t-[var(--st-success)] border-r-[var(--st-warning)] flex items-center justify-center text-xs font-bold tabular-nums">
                  18
                </div>
              </div>

              <div className="space-y-4 text-xs">
                {[
                  { label: "Easy", count: "11 / 140 (7.9%)", pct: 8, dot: "bg-[var(--st-success)]" },
                  { label: "Medium", count: "6 / 220 (2.7%)", pct: 3, dot: "bg-[var(--st-warning)]" },
                  { label: "Hard", count: "1 / 90 (1.1%)", pct: 2, dot: "bg-[var(--st-hard)]" },
                ].map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-medium text-[var(--st-on-surface)]">
                        <span className={`w-2 h-2 rounded-full ${row.dot}`} />
                        {row.label}
                      </span>
                      <span className="stitch-mono text-[11px] text-[var(--st-on-surface-variant)] tabular-nums">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                      <div className={`h-full rounded-full ${row.dot}`} style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Recent Submissions + Badges & Milestones */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 stitch-card overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--st-outline-variant)] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                  Recent submissions
                </h2>
                <Link to="/dsa-sheet" className="text-xs text-[var(--st-primary)] hover:underline">
                  View all
                </Link>
              </div>
              <div className="divide-y divide-[var(--st-outline-variant)]">
                {RECENT_SUBMISSIONS.map((sub) => (
                  <div
                    key={sub.title}
                    className="px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {sub.status === "Accepted" ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--st-success)] shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[var(--st-hard)] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--st-on-surface)] truncate">
                          {sub.title}
                        </div>
                        <div className="text-[11px] stitch-mono text-[var(--st-on-surface-variant)]">
                          {sub.meta}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`stitch-badge text-[10px] ${
                        sub.status === "Accepted" ? "stitch-badge-easy" : "stitch-badge-hard"
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 stitch-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                  Badges &amp; milestones
                </h2>
                <Link to="/badges" className="text-xs text-[var(--st-primary)] hover:underline">
                  View all
                </Link>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--st-success-container)] text-[var(--st-on-success-container)] flex items-center justify-center stitch-mono text-xs font-bold">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[var(--st-on-surface)]">
                        Graph Theory Specialist
                      </div>
                      <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                        Credly Seal · Issued Dec 8, 2026
                      </div>
                    </div>
                  </div>
                  <span className="stitch-badge stitch-badge-easy text-[10px]">Verified</span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--st-warning-container)] text-[var(--st-on-warning-container)] flex items-center justify-center stitch-mono text-xs font-bold">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[var(--st-on-surface)]">
                        14-Day Streak
                      </div>
                      <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                        Milestone · Earned today
                      </div>
                    </div>
                  </div>
                  <span className="stitch-badge stitch-badge-medium text-[10px]">Verified</span>
                </div>

                <div className="p-3.5 rounded-lg border border-[var(--st-outline-variant)] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--st-on-surface)]">
                      Next milestone: 25 Problems
                    </span>
                    <span className="stitch-mono text-[var(--st-on-surface-variant)] tabular-nums">
                      18 / 25
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--st-primary-container)] w-[72%]" />
                  </div>
                  <p className="text-[11px] text-[var(--st-on-surface-variant)]">
                    Solve 7 more problems to unlock the Quarter-Century badge.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Sponsored Slot */}
          <div className="stitch-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="stitch-badge stitch-badge-neutral stitch-mono text-[11px]">
                  Sponsored
                </span>
                <span className="text-sm font-semibold text-[var(--st-on-surface)]">
                  VectorDB Cloud — Sub-5ms Vector Search
                </span>
              </div>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Free 5M-vector cluster for Astra Academy engineers. Want your developer tool featured here?
              </p>
            </div>
            <Link to="/advertise" className="stitch-btn-secondary text-xs py-2 px-4 text-[var(--st-primary)]">
              Book This Ad Slot <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </StitchDashboardShell>
    </RouteGuard>
  );
}
