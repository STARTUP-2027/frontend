"use client";

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCourses, type Course } from "../context/CourseContext";
import { useTheme } from "../theme";
import { astraApi } from "../../lib/api";
import { SiteNav, SiteFooter } from "../../App";
import CoursePreviewModal from "../courses/CoursePreviewModal";

export default function StudentDashboardPage() {
  const { dark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { courses, enrolledCourseIds, getCourseProgress, enrollInCourse } = useCourses();

  const [achievements, setAchievements] = useState<any[]>([]);

  useEffect(() => {
    astraApi
      .getAchievements()
      .then((res) => {
        if (Array.isArray(res?.data)) setAchievements(res.data);
      })
      .catch(() => {});
  }, [user?.id]);

  // Active Enrolled Filtering
  const [courseFilter, setCourseFilter] = useState<"all" | "in-progress" | "completed">("all");
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [likedCourses, setLikedCourses] = useState<Record<string, boolean>>({});

  // Toggle favorite
  const toggleLike = (courseId: string) => {
    setLikedCourses((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  // Real enrolled courses from PostgreSQL CourseContext
  const enrolledMasterclasses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => {
      const prog = getCourseProgress(c.id);
      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        tagline: c.tagline,
        category: c.categoryLabel,
        duration: c.duration,
        lessonsCount: c.lessonsCount,
        progressPercent: prog.percentage,
        badge: c.bestseller ? "Bestseller" : "Masterclass",
        image: c.thumbnailUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
      };
    });

  const filteredMasterclasses = enrolledMasterclasses.filter((c) => {
    if (courseFilter === "in-progress") return c.progressPercent < 100;
    if (courseFilter === "completed") return c.progressPercent === 100;
    return true;
  });

  // Heatmap generation
  const weeks = Array.from({ length: 36 }).map((_, wIdx) => {
    return Array.from({ length: 7 }).map((_, dIdx) => {
      const val = (wIdx * 7 + dIdx * 3) % 10;
      let level = 0;
      if (val > 8) level = 4;
      else if (val > 6) level = 3;
      else if (val > 4) level = 2;
      else if (val > 2) level = 1;
      return { day: dIdx, level, count: level * 2 };
    });
  });

  const getHeatmapColor = (level: number) => {
    if (level === 0) return dark ? "bg-slate-800/80 border border-slate-700/40" : "bg-slate-100";
    if (level === 1) return "bg-blue-200 dark:bg-blue-950/90";
    if (level === 2) return "bg-blue-300 dark:bg-blue-800/90";
    if (level === 3) return "bg-blue-500 dark:bg-blue-600";
    return "bg-blue-600 dark:bg-blue-500";
  };

  return (
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] transition-colors duration-200`}>
      {/* Existing SiteNav is kept untouched */}
      <SiteNav />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-10 space-y-6">

        {/* ================= 1. WELCOME HEADER CARD WITH AVATAR & 4 STAT PILLS (IMAGE 3) ================= */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Avatar with Level Tag & Greeting */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative shrink-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 text-white font-black text-xl sm:text-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 ring-4 ring-white dark:ring-slate-800">
                  SC
                </div>
                {/* Level Tag under Avatar */}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-400 border border-amber-400/40 text-[10px] font-black uppercase tracking-wider shadow-sm whitespace-nowrap">
                  Level 1
                </span>
              </div>

              <div className="space-y-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                  Welcome back, Dr. Sushant Singh!
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  Keep learning, keep growing. 🚀
                </p>
                <p className="text-[11px] text-slate-400 font-medium pt-0.5">
                  Last active: Today, 10:45 AM
                </p>
              </div>
            </div>

            {/* Right: 4 Stat Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {/* Streak Pill */}
              <div className="px-4 py-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 flex items-center gap-2.5 shadow-2xs">
                <span className="text-xl">🔥</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                    Streak
                  </span>
                  <span className="text-sm sm:text-base font-black text-[var(--foreground)] truncate block">
                    12 Days
                  </span>
                </div>
              </div>

              {/* Total Points XP */}
              <div className="px-4 py-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-800/40 flex items-center gap-2.5 shadow-2xs">
                <span className="text-xl">⭐</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                    Total Points
                  </span>
                  <span className="text-sm sm:text-base font-black text-[var(--foreground)] truncate block">
                    4,650 XP
                  </span>
                </div>
              </div>

              {/* Completed Courses */}
              <div className="px-4 py-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/40 flex items-center gap-2.5 shadow-2xs">
                <span className="text-xl">✓</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                    Completed
                  </span>
                  <span className="text-sm sm:text-base font-black text-[var(--foreground)] truncate block">
                    4 Courses
                  </span>
                </div>
              </div>

              {/* Rank */}
              <div className="px-4 py-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-800/40 flex items-center gap-2.5 shadow-2xs">
                <span className="text-xl">🏆</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider block">
                    Your Rank
                  </span>
                  <span className="text-sm sm:text-base font-black text-[var(--foreground)] truncate block">
                    #12
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. BENTO SPLIT: LEARNING PROGRESS + QUICK ACCESS (IMAGE 3) ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Your Learning Progress */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col justify-between space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--foreground)]">
                Your Learning Progress
              </h2>
              <Link
                to="/courses"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                View Details <span>→</span>
              </Link>
            </div>

            {/* Circular Progress Ring */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track Circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-100 dark:text-slate-800"
                    fill="transparent"
                  />
                  {/* Progress Arc (72%) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#progressGradient)"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={(2 * Math.PI * 40) * (1 - 0.72)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                  <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Inner Percentage */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-[var(--foreground)] tracking-tight">
                    72%
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Completed
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-3 text-center">
                Overall Masterclass Curriculum Completion
              </p>
            </div>

            {/* Weekly Goal Progress Bar */}
            <div className="p-4 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <span>📅</span> Weekly Goal: 6/8 Lessons
                </span>
                <span className="text-blue-600 dark:text-blue-400 font-mono">75%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full" style={{ width: "75%" }} />
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Next milestone: Complete 2 more lessons to earn the &apos;Weekly Master&apos; badge!
              </p>
            </div>
          </div>

          {/* RIGHT: Quick Access (2x2 Grid) */}
          <div className="lg:col-span-7 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col justify-between space-y-4">
            <h2 className="text-base font-bold text-[var(--foreground)]">
              Quick Access
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1 items-stretch">
              {/* Tile 1: Continue Learning */}
              <Link
                to={`/learn/${enrolledMasterclasses[0]?.id || "ai-agents-masterclass"}`}
                className="p-4 rounded-2xl bg-[var(--surface-soft)] hover:bg-blue-500/10 border border-[var(--border)] hover:border-blue-500/50 transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                    ▶️
                  </span>
                  <span className="text-xs text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    Resume →
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    Continue Learning
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Resume your active lesson in Autonomous AI Agents
                  </p>
                </div>
              </Link>

              {/* Tile 2: Browse Catalog */}
              <Link
                to="/courses"
                className="p-4 rounded-2xl bg-[var(--surface-soft)] hover:bg-emerald-500/10 border border-[var(--border)] hover:border-emerald-500/50 transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-lg shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                    📚
                  </span>
                  <span className="text-xs text-emerald-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore →
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    Browse Catalog
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Explore 50+ deep-dive curriculum tracks & DSA sheets
                  </p>
                </div>
              </Link>

              {/* Tile 3: Join Arena */}
              <Link
                to="/contests"
                className="p-4 rounded-2xl bg-[var(--surface-soft)] hover:bg-amber-500/10 border border-[var(--border)] hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center text-lg shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
                    ⚔️
                  </span>
                  <span className="text-xs text-amber-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    Battle →
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    Join Arena
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Compete in live algorithmic duels and speed quizzes
                  </p>
                </div>
              </Link>

              {/* Tile 4: View Progress */}
              <Link
                to="/profile"
                className="p-4 rounded-2xl bg-[var(--surface-soft)] hover:bg-purple-500/10 border border-[var(--border)] hover:border-purple-500/50 transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center text-lg shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform">
                    📊
                  </span>
                  <span className="text-xs text-purple-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    Stats →
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    View Progress
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Review earned badges, certificates, and XP breakdown
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ================= 3. IN-PROGRESS HERO BANNER WITH AI CHIP GRAPHIC (IMAGE 3) ================= */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-blue-500/30 text-white p-6 sm:p-8 shadow-xl">
          {/* Subtle Cyberpunk Circuit Grid Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-blue-500/20 text-cyan-400 border border-cyan-500/30 uppercase tracking-wider">
                ● In Progress
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Autonomous AI Agents & LLM Systems
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Master autonomous reasoning loops, memory checkpoints, and multi-agent coordination with LangGraph and production vector pipelines.
              </p>

              {/* Progress Bar & Meta */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>60% Completed</span>
                  <span className="text-cyan-400">⏱ 60h Total • 12 Lessons</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700/80">
                  <div className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 rounded-full" style={{ width: "60%" }} />
                </div>
              </div>

              {/* Resume Button */}
              <div className="pt-2">
                <Link
                  to={`/learn/${enrolledMasterclasses[0]?.id || "ai-agents-masterclass"}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-lg shadow-blue-500/30 transition-all hover:translate-x-0.5"
                >
                  Resume Course <span>▶</span>
                </Link>
              </div>
            </div>

            {/* Right: Futuristic Glowing AI Microchip CPU Illustration */}
            <div className="shrink-0 flex items-center justify-center">
              <div className="relative w-40 h-40 flex items-center justify-center">
                {/* Circuit Traces Outlines */}
                <div className="absolute inset-0 border border-cyan-500/20 rounded-3xl rotate-45 animate-pulse" />
                <div className="absolute inset-2 border border-blue-500/30 rounded-2xl" />

                {/* Central CPU Die */}
                <div className="w-28 h-28 rounded-2xl bg-slate-900 border-2 border-cyan-400/80 shadow-[0_0_30px_rgba(6,182,212,0.4)] flex flex-col items-center justify-center space-y-1 relative z-10">
                  <span className="text-2xl">🤖</span>
                  <span className="text-[11px] font-black tracking-widest text-cyan-300 font-mono">
                    AI-CORE
                  </span>
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  </div>
                </div>

                {/* Outer Connection Pins */}
                <div className="absolute -top-1 w-12 h-1 bg-cyan-400/80 rounded" />
                <div className="absolute -bottom-1 w-12 h-1 bg-cyan-400/80 rounded" />
                <div className="absolute -left-1 h-12 w-1 bg-cyan-400/80 rounded" />
                <div className="absolute -right-1 h-12 w-1 bg-cyan-400/80 rounded" />
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4. MY ENROLLED MASTERCLASSES (4) (IMAGE 3) ================= */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[var(--foreground)] tracking-tight">
                My Enrolled Masterclasses ({enrolledMasterclasses.length})
              </h2>
              <p className="text-xs text-slate-400">
                Continue learning your active curriculums and exercises
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center p-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs font-bold">
              <button
                onClick={() => setCourseFilter("all")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  courseFilter === "all"
                    ? "bg-[var(--surface)] text-[var(--foreground)] shadow-xs"
                    : "text-slate-400 hover:text-[var(--foreground)]"
                }`}
              >
                All ({enrolledMasterclasses.length})
              </button>
              <button
                onClick={() => setCourseFilter("in-progress")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  courseFilter === "in-progress"
                    ? "bg-[var(--surface)] text-[var(--foreground)] shadow-xs"
                    : "text-slate-400 hover:text-[var(--foreground)]"
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => setCourseFilter("completed")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  courseFilter === "completed"
                    ? "bg-[var(--surface)] text-[var(--foreground)] shadow-xs"
                    : "text-slate-400 hover:text-[var(--foreground)]"
                }`}
              >
                Completed
              </button>
            </div>
          </div>

          {/* 4 Masterclass Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredMasterclasses.map((cls) => {
              const isLiked = likedCourses[cls.id] || false;
              return (
                <div
                  key={cls.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                >
                  {/* Thumbnail & Badges */}
                  <div className="relative aspect-video overflow-hidden bg-slate-900">
                    <img
                      src={cls.image}
                      alt={cls.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                    {/* Masterclass Badge */}
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white shadow-sm">
                      {cls.badge}
                    </span>

                    {/* Favorite Heart Button */}
                    <button
                      onClick={() => toggleLike(cls.id)}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-900/70 text-white flex items-center justify-center text-xs hover:scale-110 transition-transform cursor-pointer"
                    >
                      {isLiked ? "❤️" : "🤍"}
                    </button>

                    {/* Bottom Duration Meta */}
                    <div className="absolute bottom-2 left-2.5 text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow-sm">
                      <span>⏱ {cls.duration}</span>
                      <span>•</span>
                      <span>📖 {cls.lessonsCount} Lessons</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <h3 className="text-sm font-bold text-[var(--foreground)] leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {cls.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {cls.tagline}
                      </p>
                    </div>

                    {/* Progress Bar & Resume Button */}
                    <div className="space-y-2.5 pt-1">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-slate-400">Progress</span>
                          <span className="text-blue-600 dark:text-blue-400">{cls.progressPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${cls.progressPercent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        to={`/learn/${cls.id}`}
                        className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        Resume <span>▶</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= 5. BENTO SPLIT: LEARNING ACTIVITY + UPCOMING COMPETITIONS (IMAGE 3) ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Learning Activity Contribution Heatmap */}
          <div className="lg:col-span-7 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--foreground)]">
                  Learning Activity
                </h2>
                <span className="text-xs font-bold text-slate-400">
                  342 contributions in the last year
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily lesson reviews, code test submissions, and arena duels
              </p>
            </div>

            {/* Heatmap Grid */}
            <div className="space-y-2 overflow-x-auto pb-1">
              <div className="inline-grid grid-flow-col grid-rows-7 gap-1">
                {weeks.map((week, wIdx) =>
                  week.map((item, dIdx) => (
                    <div
                      key={`${wIdx}-${dIdx}`}
                      title={`${item.count} exercises completed`}
                      className={`w-3 h-3 rounded-xs transition-colors hover:ring-2 hover:ring-blue-400 ${getHeatmapColor(item.level)}`}
                    />
                  ))
                )}
              </div>

              {/* Days & Legend */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span className="font-medium">🔥 12 day active streak</span>
                <div className="flex items-center gap-1.5">
                  <span>Less</span>
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 dark:bg-slate-800" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-300 dark:bg-blue-900" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" />
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
                  <span>More</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: My Upcoming Competitions */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--foreground)]">
                  My Upcoming Competitions
                </h2>
                <Link
                  to="/contests"
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View All →
                </Link>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Registered arena showdowns and speed hackathons
              </p>
            </div>

            {/* Competition Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-purple-500/10 border border-indigo-500/25 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-500 text-white uppercase tracking-wider">
                  🏆 Starts in 2 days
                </span>
                <span className="text-xs font-black text-amber-500">
                  Prize: $5,000 USD
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[var(--foreground)]">
                  Coding Championship 2025
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Real-time algorithmic challenges with 1,200+ global participants.
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-slate-400 font-medium">Nov 30, 2026 • Timed Duel</span>
                <Link
                  to="/contests"
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                >
                  View Details →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ================= ACHIEVEMENTS, MILESTONES & BADGES ================= */}
        {achievements.length > 0 && (
          <section className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs p-6 space-y-4 github-glow-card animate-fade-slide-up">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[var(--text)] flex items-center gap-2">
                  <span>🏅</span> Achievements &amp; Milestones
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Earn XP badges as you complete modules, DSA patterns, and Arena challenges.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                {achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                    ach.unlocked
                      ? "bg-blue-600/[0.06] border-blue-500/40 shadow-xs"
                      : "bg-[var(--surface-soft)]/50 border-[var(--border-soft)] opacity-70"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                      ach.unlocked
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-[var(--surface)] border border-[var(--border)]"
                    }`}
                  >
                    {ach.icon}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-xs font-extrabold text-[var(--text)] truncate">{ach.title}</h3>
                      <span className="text-[10px] font-mono font-bold text-amber-500 shrink-0">+{ach.xpReward} XP</span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] line-clamp-2 leading-snug">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      {/* Preview Modal for courses if needed */}
      <CoursePreviewModal
        course={previewCourse}
        isOpen={Boolean(previewCourse)}
        onClose={() => setPreviewCourse(null)}
        onEnroll={(courseId) => {
          enrollInCourse(courseId);
          navigate(`/learn/${courseId}`);
        }}
      />

      {/* Existing SiteFooter is kept untouched */}
      <SiteFooter />
    </div>
  );
}
