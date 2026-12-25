"use client";

import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, BookOpen, Plus } from "lucide-react";
import { useCourses } from "../../src/app/context/CourseContext";
import { StitchDashboardShell } from "../../src/components/stitch/StitchDashboardShell";
import RouteGuard from "../../src/components/RouteGuard";

export default function MyEnrollmentsPage() {
  const { courses, enrolledCourseIds, getCourseProgress } = useCourses();
  const [filter, setFilter] = useState<"in-progress" | "completed">("in-progress");

  const enrolledCourses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => ({
      ...c,
      progress: getCourseProgress(c.id),
    }));

  const inProgress = enrolledCourses.filter((c) => c.progress.percentage < 100);
  const completed = enrolledCourses.filter((c) => c.progress.percentage === 100);
  const filtered = filter === "in-progress" ? inProgress : completed;

  return (
    <RouteGuard>
      <StitchDashboardShell>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--st-on-surface)]">
                My Courses
              </h1>
              <p className="text-sm text-[var(--st-on-surface-variant)]">
                Track your enrolled engineering tracks and resume active lessons.
              </p>
            </div>
            <Link to="/courses" className="stitch-btn-secondary text-xs py-2 px-3.5">
              <Plus className="w-3.5 h-3.5" /> Browse Catalog
            </Link>
          </div>

          {/* Underline Tabs */}
          <div className="flex items-center gap-6 border-b border-[var(--st-outline-variant)]">
            <button
              type="button"
              onClick={() => setFilter("in-progress")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                filter === "in-progress"
                  ? "border-[var(--st-primary-container)] text-[var(--st-on-surface)]"
                  : "border-transparent text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)]"
              }`}
            >
              In Progress ({inProgress.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("completed")}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                filter === "completed"
                  ? "border-[var(--st-primary-container)] text-[var(--st-on-surface)]"
                  : "border-transparent text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)]"
              }`}
            >
              Completed ({completed.length})
            </button>
          </div>

          {filtered.length === 0 ? (
            <div className="stitch-card p-12 text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[var(--st-primary)]" />
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                {filter === "completed" ? "No completed courses yet" : "No courses in progress"}
              </h2>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Explore the catalog and start any engineering track.
              </p>
              <Link to="/courses" className="stitch-btn-primary text-xs">
                Browse Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((course) => {
                const total = course.progress.total || course.lessonsCount || 24;
                const done = course.progress.completed || 0;
                const pct = course.progress.percentage || 0;
                const levelBadge =
                  String(course.level || "").toLowerCase() === "advanced"
                    ? "stitch-badge-hard"
                    : String(course.level || "").toLowerCase() === "intermediate"
                    ? "stitch-badge-medium"
                    : "stitch-badge-easy";

                return (
                  <article key={course.id} className="stitch-card overflow-hidden flex flex-col">
                    <div className="aspect-video bg-[var(--st-surface-container)]">
                      <img
                        src={
                          course.thumbnailUrl ||
                          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"
                        }
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className={`stitch-badge ${levelBadge} text-[10px]`}>
                            {course.level || "Intermediate"}
                          </span>
                          <span className="stitch-mono text-[var(--st-on-surface-variant)] tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[var(--st-on-surface)] line-clamp-2">
                          {course.title}
                        </h3>
                        <p className="text-xs text-[var(--st-on-surface-variant)] line-clamp-1">
                          {course.tagline || "Continue active module"}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--st-primary-container)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-[11px] stitch-mono text-[var(--st-on-surface-variant)] tabular-nums">
                            {done} / {total} lessons
                          </div>
                        </div>

                        <Link
                          to={`/learn/${course.id}`}
                          className="stitch-btn-primary w-full text-xs py-2.5"
                        >
                          {pct === 100 ? "Review" : "Resume"}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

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
