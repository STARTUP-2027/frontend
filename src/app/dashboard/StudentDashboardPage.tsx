"use client";

import { Link } from "react-router";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  Play,
  Trophy,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCourses } from "../context/CourseContext";
import { StitchDashboardShell } from "../../components/stitch/StitchDashboardShell";
import RouteGuard from "../../components/RouteGuard";

const RECOMMENDED_PROBLEMS = [
  { id: "two-sum", title: "Two Sum", topic: "Arrays & Hashing", difficulty: "Easy", acceptance: "53.2%" },
  { id: "valid-parentheses", title: "Valid Parentheses", topic: "Stack", difficulty: "Easy", acceptance: "41.8%" },
  { id: "longest-substring", title: "Longest Substring Without Repeating Characters", topic: "Sliding Window", difficulty: "Medium", acceptance: "35.6%" },
  { id: "lru-cache", title: "LRU Cache", topic: "Linked List & Design", difficulty: "Medium", acceptance: "43.1%" },
  { id: "merge-k-sorted", title: "Merge k Sorted Lists", topic: "Heap / Priority Queue", difficulty: "Hard", acceptance: "54.4%" },
];

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { courses, enrolledCourseIds, getCourseProgress, certificates } = useCourses();

  const enrolledCourses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => ({ ...c, progress: getCourseProgress(c.id) }));

  const completedCount = enrolledCourses.filter((c) => c.progress.percentage === 100).length;
  const avgProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce((sum, c) => sum + c.progress.percentage, 0) /
            enrolledCourses.length
        )
      : 0;

  return (
    <RouteGuard>
      <StitchDashboardShell
        title={`Welcome back, ${user?.name?.split(" ")[0] || "Learner"}`}
        subtitle="Track your courses, DSA streak, and earned credentials."
        action={
          <Link to="/dsa-sheet" className="stitch-btn-primary text-xs py-2 px-3.5">
            Practice DSA
          </Link>
        }
      >
        <div className="space-y-8">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="stitch-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)]">
                <span>Enrolled Tracks</span>
                <BookOpen className="w-4 h-4 text-[var(--st-primary)]" />
              </div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">
                {enrolledCourses.length}
              </div>
              <div className="text-[11px] text-[var(--st-on-surface-variant)] tabular-nums">
                {completedCount} completed
              </div>
            </div>

            <div className="stitch-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)]">
                <span>Overall Progress</span>
                <CheckCircle2 className="w-4 h-4 text-[var(--st-success)]" />
              </div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">
                {avgProgress}%
              </div>
              <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                <div
                  className="h-full bg-[var(--st-primary-container)] rounded-full"
                  style={{ width: `${avgProgress}%` }}
                />
              </div>
            </div>

            <div className="stitch-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)]">
                <span>Practice Streak</span>
                <Flame className="w-4 h-4 text-[var(--st-warning)]" />
              </div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">
                12 days
              </div>
              <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                Keep it alive today
              </div>
            </div>

            <div className="stitch-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)]">
                <span>Certificates</span>
                <Award className="w-4 h-4 text-[var(--st-primary)]" />
              </div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">
                {certificates.length}
              </div>
              <Link to="/badges" className="text-[11px] text-[var(--st-primary)] hover:underline inline-block">
                View credentials →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Continue Learning */}
            <section className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                  Continue Learning
                </h2>
                <Link
                  to="/enrollments"
                  className="text-xs font-medium text-[var(--st-primary)] hover:underline inline-flex items-center gap-1"
                >
                  All My Courses <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="stitch-card p-8 text-center space-y-3">
                  <BookOpen className="w-8 h-8 mx-auto text-[var(--st-primary)]" />
                  <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">
                    No courses started yet
                  </h3>
                  <p className="text-xs text-[var(--st-on-surface-variant)]">
                    Pick a structured track from the catalog to begin learning.
                  </p>
                  <Link to="/courses" className="stitch-btn-primary text-xs">
                    Browse Courses
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {enrolledCourses.slice(0, 4).map((course) => (
                    <div
                      key={course.id}
                      className="stitch-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="stitch-badge stitch-badge-neutral text-[11px]">
                            {course.categoryLabel}
                          </span>
                          <span className="text-[11px] text-[var(--st-on-surface-variant)] tabular-nums">
                            {course.progress.percentage}% complete
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-[var(--st-on-surface)] truncate">
                          {course.title}
                        </h3>
                        <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--st-primary-container)] rounded-full"
                            style={{ width: `${course.progress.percentage}%` }}
                          />
                        </div>
                      </div>
                      <Link
                        to={`/learn/${course.id}`}
                        className="stitch-btn-primary text-xs py-2 px-3.5 shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" /> Resume
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Right Column: Subscription + Quick Practice */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="stitch-card p-5 space-y-3 border-[var(--st-primary-container)]/50">
                <div className="flex items-center justify-between">
                  <span className="stitch-badge stitch-badge-primary">
                    <Trophy className="w-3 h-3" /> All-Access Plan
                  </span>
                  <span className="stitch-mono text-xs font-semibold text-[var(--st-on-surface)]">
                    ₹100/mo
                  </span>
                </div>
                <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
                  One subscription unlocks all 18 course tracks, 450+ DSA patterns, code sandboxes, and verified certificates.
                </p>
                <Link to="/pricing" className="stitch-btn-secondary w-full text-xs py-2">
                  View Plan Details
                </Link>
              </div>

              <div className="stitch-card overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--st-outline-variant)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-[var(--st-primary)]" />
                    <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                      Daily DSA Picks
                    </h2>
                  </div>
                  <Link to="/dsa-sheet" className="text-xs text-[var(--st-primary)] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-[var(--st-outline-variant)]">
                  {RECOMMENDED_PROBLEMS.map((prob) => (
                    <Link
                      key={prob.id}
                      to="/dsa-sheet"
                      className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[var(--st-surface-container)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--st-on-surface)] truncate">
                          {prob.title}
                        </div>
                        <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                          {prob.topic} · <span className="tabular-nums">{prob.acceptance}</span>
                        </div>
                      </div>
                      <span
                        className={`stitch-badge text-[10px] ${
                          prob.difficulty === "Easy"
                            ? "stitch-badge-easy"
                            : prob.difficulty === "Medium"
                            ? "stitch-badge-medium"
                            : "stitch-badge-hard"
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </StitchDashboardShell>
    </RouteGuard>
  );
}
