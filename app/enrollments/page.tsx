"use client";

import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../src/app/context/AuthContext";
import { useCourses } from "../../src/app/context/CourseContext";
import { useTheme } from "../../src/app/theme";
import { SiteNav, SiteFooter } from "../../src/App";
import RouteGuard from "../../src/components/RouteGuard";

export default function MyEnrollmentsPage() {
  const { dark } = useTheme();
  const { user } = useAuth();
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
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]`}>
      <SiteNav />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)]">
          <div>
            <h1 className="text-2xl font-black tracking-tight">🎓 My Enrollments ({enrolledCourses.length})</h1>
            <p className="text-xs text-[var(--muted)] mt-1">
              {user?.enterpriseOwnerId
                ? "Courses assigned to you by your Enterprise subscription holder."
                : "All courses you are currently enrolled in. Pick up right where you left off."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(["all", "in-progress", "completed"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                  filter === f
                    ? "bg-blue-600 text-white"
                    : "bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                {f.replace("-", " ")}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 rounded-3xl bg-[var(--surface)] border border-dashed border-[var(--border)] text-center space-y-3">
            <div className="text-3xl">📚</div>
            <h2 className="text-base font-bold">No courses in this view yet</h2>
            <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
              {user?.enterpriseOwnerId
                ? "Your Enterprise holder has not assigned any courses to your account yet."
                : "Browse the Course Catalog to enroll in DSA, System Design, AI, Java, English, or React."}
            </p>
            {!user?.enterpriseOwnerId && (
              <Link
                to="/courses"
                className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Browse Course Catalog →
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden flex flex-col justify-between shadow-xs hover:border-blue-500/50 transition-all"
              >
                <div className="h-36 bg-slate-900 relative overflow-hidden">
                  <img
                    src={c.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"}
                    alt={c.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-black/70 text-white">
                    {c.categoryLabel}
                  </span>
                </div>
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm line-clamp-2">{c.title}</h3>
                    <p className="text-xs text-[var(--muted)] line-clamp-2">{c.tagline}</p>
                  </div>
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>{c.progress.percentage}% Completed</span>
                      <span className="text-[var(--muted)]">{c.duration}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[var(--surface-soft)] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full"
                        style={{ width: `${c.progress.percentage}%` }}
                      />
                    </div>
                    <Link
                      to={`/learn/${c.id}`}
                      className="block w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-center text-xs font-bold mt-2"
                    >
                      {c.progress.percentage === 100 ? "Review Course ✓" : "Resume Learning ▶"}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
    </RouteGuard>
  );
}
