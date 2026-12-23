"use client";

import { useState } from "react";
import { Link } from "react-router";
import { BookOpen, Play } from "lucide-react";
import { useCourses } from "../../src/app/context/CourseContext";
import { StitchDashboardShell } from "../../src/components/stitch/StitchDashboardShell";
import RouteGuard from "../../src/components/RouteGuard";

export default function MyEnrollmentsPage() {
  const { courses, enrolledCourseIds, getCourseProgress } = useCourses();
  const [filter, setFilter] = useState<"all" | "in-progress" | "completed">("all");

  const enrolledCourses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => ({
      ...c,
      progress: getCourseProgress(c.id),
    }));

  const filtered = enrolledCourses.filter((c) => {
    if (filter === "in-progress") return c.progress.percentage < 100;
    if (filter === "completed") return c.progress.percentage === 100;
    return true;
  });

  return (
    <RouteGuard>
      <StitchDashboardShell
        title="My Courses"
        subtitle={`${enrolledCourses.length} enrolled course${enrolledCourses.length === 1 ? "" : "s"}`}
        action={
          <Link to="/courses" className="stitch-btn-secondary text-xs py-2 px-3.5">
            Browse Catalog
          </Link>
        }
      >
        <div className="space-y-6">
          {/* Filter Tabs */}
          <div className="flex items-center gap-2">
            {(
              [
                { id: "all", label: `All (${enrolledCourses.length})` },
                {
                  id: "in-progress",
                  label: `In Progress (${enrolledCourses.filter((c) => c.progress.percentage < 100).length})`,
                },
                {
                  id: "completed",
                  label: `Completed (${enrolledCourses.filter((c) => c.progress.percentage === 100).length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  filter === tab.id
                    ? "bg-[var(--st-primary-container)] text-[var(--st-on-primary-container)]"
                    : "bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)] border border-[var(--st-outline-variant)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="stitch-card p-12 text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[var(--st-primary)]" />
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                No courses in this view
              </h2>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Explore the catalog and enroll in any engineering track.
              </p>
              <Link to="/courses" className="stitch-btn-primary text-xs">
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((course) => (
                <article key={course.id} className="stitch-card overflow-hidden flex flex-col">
                  <div className="aspect-video bg-[var(--st-surface-container)] relative">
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
                    <div className="space-y-2">
                      <span className="stitch-badge stitch-badge-neutral text-[11px]">
                        {course.categoryLabel}
                      </span>
                      <h3 className="text-sm font-semibold text-[var(--st-on-surface)] line-clamp-2">
                        {course.title}
                      </h3>
                    </div>
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-[var(--st-on-surface-variant)] tabular-nums">
                          <span>Progress</span>
                          <span className="font-medium text-[var(--st-on-surface)]">
                            {course.progress.percentage}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--st-primary-container)]"
                            style={{ width: `${course.progress.percentage}%` }}
                          />
                        </div>
                      </div>
                      <Link
                        to={`/learn/${course.id}`}
                        className="stitch-btn-primary w-full text-xs py-2"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {course.progress.percentage === 100 ? "Review Course" : "Continue"}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </StitchDashboardShell>
    </RouteGuard>
  );
}
