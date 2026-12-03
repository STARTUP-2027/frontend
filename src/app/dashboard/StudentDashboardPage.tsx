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
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { courses, enrolledCourseIds, getCourseProgress, enrollInCourse } = useCourses();

  const [achievements, setAchievements] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [upcomingContest, setUpcomingContest] = useState<any | null>(null);
  const [planMessage, setPlanMessage] = useState<string>("");
  const [changingPlanId, setChangingPlanId] = useState<string | null>(null);
  const [syncingSub, setSyncingSub] = useState<boolean>(false);
  const [billingInterval, setBillingInterval] = useState<"monthly" | "annual">("monthly");

  // Enterprise Team Management State (Enterprise Holder only)
  const [teamData, setTeamData] = useState<{ maxSeats: number; usedSeats: number; members: any[] } | null>(null);
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [teamMessage, setTeamMessage] = useState("");
  const [isAddingMember, setIsAddingMember] = useState(false);

  useEffect(() => {
    astraApi
      .getAchievements()
      .then((res) => {
        if (Array.isArray(res?.data)) setAchievements(res.data);
      })
      .catch(() => {});
    astraApi
      .getSubscriptionPlans()
      .then((res) => {
        if (Array.isArray(res?.data)) setPlans(res.data);
      })
      .catch(() => {});
    astraApi
      .getContests({ page: 1, limit: 1 })
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setUpcomingContest(res.data[0]);
        }
      })
      .catch(() => {});
  }, [user?.id]);

  const loadEnterpriseTeam = () => {
    if (user?.subscriptionTier === "enterprise" && !user?.enterpriseOwnerId) {
      astraApi
        .getEnterpriseTeam()
        .then((res) => {
          if (res?.success) {
            setTeamData({ maxSeats: res.maxSeats, usedSeats: res.usedSeats, members: res.members });
          }
        })
        .catch(() => {});
    } else {
      setTeamData(null);
    }
  };

  useEffect(() => {
    loadEnterpriseTeam();
  }, [user?.id, user?.subscriptionTier, user?.enterpriseOwnerId]);

  const handleSyncSubscription = async (fromCheckout = false) => {
    setSyncingSub(true);
    try {
      const res = await astraApi.syncMySubscription();
      await refreshProfile();
      if (fromCheckout && res.subscriptionTier === "free") {
        setPlanMessage(
          "Payment completed, but your subscription is still syncing. Click Sync Subscription again in a moment — if nothing happens or your subscription still does not show, please contact the Admin."
        );
      } else {
        setPlanMessage(res.message);
      }
    } catch (err: any) {
      setPlanMessage(
        err?.message ||
          "Could not verify subscription with Stripe. Please click Sync Subscription again or contact the Admin."
      );
    } finally {
      setSyncingSub(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (checkout === "success") {
      setPlanMessage(
        "Payment completed! Syncing your subscription now... If nothing happens or your subscription does not show, click Sync Subscription or contact the Admin."
      );
      handleSyncSubscription(true);
    } else if (checkout === "canceled") {
      setPlanMessage("Stripe Checkout was canceled. Your current plan remains unchanged.");
    }
  }, []);

  const handlePlanChange = async (planId: "free" | "starter" | "pro" | "enterprise") => {
    setChangingPlanId(planId);
    setPlanMessage("");
    try {
      const tierOrder: Record<string, number> = { free: 0, starter: 1, pro: 2, enterprise: 3 };
      const currentTier = user?.subscriptionTier || "free";
      const isDowngrade = planId === "free" || tierOrder[planId] < tierOrder[currentTier];

      if (isDowngrade) {
        const res = await astraApi.changePlan(planId);
        setPlanMessage(res.message);
        await refreshProfile();
      } else {
        const session = await astraApi.createCheckoutSession({
          planId: planId as "starter" | "pro" | "enterprise",
          interval: billingInterval,
        });
        if (session?.url) {
          window.location.href = session.url;
          return;
        }
        setPlanMessage("Unable to start Stripe Checkout session.");
      }
    } catch (err: any) {
      setPlanMessage(err?.message || "Failed to update subscription plan.");
    } finally {
      setChangingPlanId(null);
    }
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMessage("");
    setIsAddingMember(true);
    try {
      await astraApi.addEnterpriseMember({ name: memberName, email: memberEmail, password: memberPassword });
      setMemberName("");
      setMemberEmail("");
      setMemberPassword("");
      setTeamMessage("Team member added and granted access to your Enterprise courses.");
      loadEnterpriseTeam();
    } catch (err: any) {
      setTeamMessage(err?.message || "Unable to add team member.");
    } finally {
      setIsAddingMember(false);
    }
  };

  const handleRemoveTeamMember = async (memberId: string) => {
    setTeamMessage("");
    try {
      await astraApi.removeEnterpriseMember(memberId);
      setTeamMessage("Team member removed and seat freed.");
      loadEnterpriseTeam();
    } catch (err: any) {
      setTeamMessage(err?.message || "Unable to remove team member.");
    }
  };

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

  // Heatmap generation (zeroed for new users with 0 activity)
  const completedLessonsCount = user?.completedLessonIds?.length ?? 0;
  const userXp = user?.xp ?? 0;
  const weeks = Array.from({ length: 36 }).map((_, wIdx) => {
    return Array.from({ length: 7 }).map((_, dIdx) => {
      if (completedLessonsCount === 0 && userXp === 0) {
        return { day: dIdx, level: 0, count: 0 };
      }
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

  const displayName = user?.name || "Learner";
  const displayAvatar =
    user?.avatar ||
    displayName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ||
    "AA";
  const userStreak = user?.streak ?? 0;
  const userLevel = Math.max(1, Math.floor(userXp / 500) + 1);
  const completedCoursesCount = enrolledMasterclasses.filter((c) => c.progressPercent === 100).length;
  const overallProgressPct =
    enrolledMasterclasses.length > 0
      ? Math.round(
          enrolledMasterclasses.reduce((acc, c) => acc + c.progressPercent, 0) /
            enrolledMasterclasses.length
        )
      : 0;
  const weeklyGoalTarget = 8;
  const weeklyDone = Math.min(weeklyGoalTarget, completedLessonsCount);
  const weeklyPct = Math.round((weeklyDone / weeklyGoalTarget) * 100);

  return (
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] transition-colors duration-200`}>
      {/* Existing SiteNav is kept untouched */}
      <SiteNav />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-10 space-y-6">

        {/* ================= 1. WELCOME HEADER CARD WITH AVATAR & 4 STAT PILLS ================= */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Avatar with Level Tag & Greeting */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative shrink-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 text-white font-black text-xl sm:text-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 ring-4 ring-white dark:ring-slate-800">
                  {displayAvatar}
                </div>
                {/* Level Tag under Avatar */}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-400 border border-amber-400/40 text-[10px] font-black uppercase tracking-wider shadow-sm whitespace-nowrap">
                  Level {userLevel}
                </span>
              </div>

              <div className="space-y-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                  Welcome back, {displayName}!
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {enrolledMasterclasses.length === 0
                    ? "Start your first course from the catalog to begin earning XP and badges."
                    : "Keep learning, keep growing. 🚀"}
                </p>
                <p className="text-[11px] text-slate-400 font-medium pt-0.5">
                  Plan: {(user?.subscriptionTier || "free").toUpperCase()}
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
                    {userStreak} {userStreak === 1 ? "Day" : "Days"}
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
                    {userXp.toLocaleString()} XP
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
                    {completedCoursesCount} {completedCoursesCount === 1 ? "Course" : "Courses"}
                  </span>
                </div>
              </div>

              {/* Enrolled Courses */}
              <div className="px-4 py-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-800/40 flex items-center gap-2.5 shadow-2xs">
                <span className="text-xl">📚</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider block">
                    Enrolled
                  </span>
                  <span className="text-sm sm:text-base font-black text-[var(--foreground)] truncate block">
                    {enrolledMasterclasses.length} {enrolledMasterclasses.length === 1 ? "Course" : "Courses"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. BENTO SPLIT: LEARNING PROGRESS + QUICK ACCESS ================= */}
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
                  {/* Progress Arc */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#progressGradient)"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={(2 * Math.PI * 40) * (1 - overallProgressPct / 100)}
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
                    {overallProgressPct}%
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
                  <span>📅</span> Weekly Goal: {weeklyDone}/{weeklyGoalTarget} Lessons
                </span>
                <span className="text-blue-600 dark:text-blue-400 font-mono">{weeklyPct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all" style={{ width: `${weeklyPct}%` }} />
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                {weeklyDone >= weeklyGoalTarget
                  ? "Weekly goal achieved! Keep your momentum going."
                  : `Next milestone: Complete ${weeklyGoalTarget - weeklyDone} more lessons to earn the 'Weekly Master' badge!`}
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
                to={enrolledMasterclasses.length > 0 ? `/learn/${enrolledMasterclasses[0].id}` : "/courses"}
                className="p-4 rounded-2xl bg-[var(--surface-soft)] hover:bg-blue-500/10 border border-[var(--border)] hover:border-blue-500/50 transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                    ▶️
                  </span>
                  <span className="text-xs text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    {enrolledMasterclasses.length > 0 ? "Resume →" : "Start →"}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {enrolledMasterclasses.length > 0 ? "Continue Learning" : "Start Learning"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                    {enrolledMasterclasses.length > 0
                      ? `Resume ${enrolledMasterclasses[0].title}`
                      : "Enroll in your first course from the catalog"}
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
                    Explore {courses.length} full-fledged courses &amp; DSA sheets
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

        {/* ================= 3. IN-PROGRESS HERO BANNER (DYNAMIC FROM ENROLLED COURSES) ================= */}
        {enrolledMasterclasses.length > 0 ? (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-blue-500/30 text-white p-6 sm:p-8 shadow-xl">
            <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-blue-500/20 text-cyan-400 border border-cyan-500/30 uppercase tracking-wider">
                  ● In Progress
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {enrolledMasterclasses[0].title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {enrolledMasterclasses[0].tagline}
                </p>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>{enrolledMasterclasses[0].progressPercent}% Completed</span>
                    <span className="text-cyan-400">
                      ⏱ {enrolledMasterclasses[0].duration} • {enrolledMasterclasses[0].lessonsCount} Lessons
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700/80">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 rounded-full transition-all"
                      style={{ width: `${enrolledMasterclasses[0].progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to={`/learn/${enrolledMasterclasses[0].id}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-lg shadow-blue-500/30 transition-all hover:translate-x-0.5"
                  >
                    Resume Course <span>▶</span>
                  </Link>
                </div>
              </div>

              <div className="shrink-0 flex items-center justify-center">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <div className="absolute inset-0 border border-cyan-500/20 rounded-3xl rotate-45 animate-pulse" />
                  <div className="absolute inset-2 border border-blue-500/30 rounded-2xl" />
                  <div className="w-28 h-28 rounded-2xl bg-slate-900 border-2 border-cyan-400/80 shadow-[0_0_30px_rgba(6,182,212,0.4)] flex flex-col items-center justify-center space-y-1 relative z-10">
                    <span className="text-2xl">🎓</span>
                    <span className="text-[11px] font-black tracking-widest text-cyan-300 font-mono">
                      ACTIVE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-blue-500/30 text-white p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  Ready to Begin
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  You haven&apos;t enrolled in a course yet
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  {user?.enterpriseOwnerId
                    ? "Your Enterprise subscription holder will enroll your organization in courses soon."
                    : "Explore DSA, System Design, AI, Java, English, and React courses in the catalog to start learning."}
                </p>
              </div>
              {!user?.enterpriseOwnerId && (
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg shrink-0"
                >
                  Browse Courses →
                </Link>
              )}
            </div>
          </section>
        )}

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
                  {completedLessonsCount} lessons completed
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
                <span className="font-medium">🔥 {userStreak} day active streak</span>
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

            {/* Competition Card (Dynamic from PostgreSQL) */}
            {upcomingContest ? (
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-purple-500/10 border border-indigo-500/25 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-500 text-white uppercase tracking-wider">
                    🏆 {upcomingContest.difficulty || "Arena"}
                  </span>
                  <span className="text-xs font-black text-amber-500">
                    +{upcomingContest.xpReward || 150} XP
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[var(--foreground)]">
                    {upcomingContest.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {upcomingContest.description || "Test your speed and problem-solving in the live Arena."}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-slate-400 font-medium">
                    {upcomingContest.categoryLabel || "Challenge"} • {upcomingContest.duration || "20 min"}
                  </span>
                  <Link
                    to="/contests"
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                  >
                    Enter Arena →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl border border-dashed border-[var(--border)] text-center space-y-2">
                <p className="text-xs text-[var(--muted)]">No active competitions joined yet.</p>
                <Link
                  to="/contests"
                  className="inline-block px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs"
                >
                  Explore Arena →
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ================= SUBSCRIPTION PLANS, LIMITS & ENTERPRISE TEAM ================= */}
        <section className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[var(--text)] flex items-center gap-2">
                <span>💳</span> Subscription Plan &amp; Limits
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {user?.enterpriseOwnerId
                  ? "Your account is managed under an Enterprise organization seat."
                  : "Upgrade or downgrade your plan anytime. Course enrollments and daily practice follow your active plan limits."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!user?.enterpriseOwnerId && (
                <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setBillingInterval("monthly")}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      billingInterval === "monthly" ? "bg-blue-600 text-white" : "text-[var(--muted)]"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingInterval("annual")}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      billingInterval === "annual" ? "bg-blue-600 text-white" : "text-[var(--muted)]"
                    }`}
                  >
                    Annual (Save 20%)
                  </button>
                </div>
              )}
              {!user?.enterpriseOwnerId && (
                <button
                  type="button"
                  disabled={syncingSub}
                  onClick={() => handleSyncSubscription(false)}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] hover:border-blue-500 text-xs font-bold text-[var(--text)] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {syncingSub ? "Syncing..." : "🔄 Sync Subscription"}
                </button>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase">
                Active: {user?.subscriptionTier || "free"}
              </span>
            </div>
          </div>

          {planMessage && (
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs font-semibold text-blue-600 dark:text-blue-300">
              {planMessage}
            </div>
          )}

          {user?.enterpriseOwnerId ? (
            <div className="p-5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 space-y-2">
              <div className="text-sm font-black text-[var(--text)]">
                {user.enterpriseAccessActive
                  ? `🏢 Enterprise Seat Active (Organization Admin: ${user.enterpriseOwnerName || "Enterprise Holder"})`
                  : "⚠️ Organization Enterprise Subscription Ended"}
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {user.enterpriseAccessActive
                  ? "You can study all courses enrolled by your Enterprise subscription holder. Only the Enterprise holder can enroll in new courses or manage billing."
                  : "Your Enterprise holder's subscription is no longer active, so your Enterprise course access has been revoked."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {plans.map((p) => {
                const isCurrent = (user?.subscriptionTier || "free") === p.id;
                const limits = p.limits || {};
                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                      isCurrent
                        ? "border-emerald-500 bg-emerald-500/5 shadow-sm"
                        : "border-[var(--border)] bg-[var(--surface-soft)]/50"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-[var(--text)]">{p.name}</span>
                        <span className="text-xs font-extrabold text-emerald-500">
                          {p.monthlyPrice === 0
                            ? "Free"
                            : `$${billingInterval === "annual" ? p.annualMonthlyPrice : p.monthlyPrice}/mo`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted)] leading-snug">{p.tagline}</p>
                      <ul className="text-[11px] space-y-1 pt-1 text-[var(--text)]">
                        <li>
                          • Courses:{" "}
                          <strong>
                            {limits.maxCoursesAccess === "unlimited"
                              ? "Unlimited"
                              : `${limits.maxCoursesAccess ?? 2} max`}
                          </strong>
                        </li>
                        <li>
                          • Daily DSA:{" "}
                          <strong>
                            {limits.dailyDsaProblemLimit === "unlimited"
                              ? "Unlimited"
                              : `${limits.dailyDsaProblemLimit ?? 5}/day`}
                          </strong>
                        </li>
                        <li>
                          • Certificates:{" "}
                          <strong>{limits.verifiedCertificates ? "Verified" : "No"}</strong>
                        </li>
                        {p.id === "enterprise" && (
                          <li>
                            • Team Seats: <strong>Up to {limits.maxTeamSeats ?? 50} users</strong>
                          </li>
                        )}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={isCurrent || changingPlanId === p.id}
                      onClick={() => handlePlanChange(p.id)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-emerald-600/20 text-emerald-500 cursor-default"
                          : "bg-blue-600 hover:bg-blue-700 text-white"
                      }`}
                    >
                      {isCurrent
                        ? "Current Plan"
                        : changingPlanId === p.id
                        ? "Updating..."
                        : p.id === "free"
                        ? "Downgrade to Free"
                        : `Switch to ${p.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Enterprise Holder Team & Seat Manager */}
          {user?.subscriptionTier === "enterprise" && !user?.enterpriseOwnerId && teamData && (
            <div className="p-5 rounded-2xl border border-blue-500/30 bg-blue-500/5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-[var(--text)]">
                    🏢 Enterprise Team &amp; Seat Management
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    Create team accounts under your Enterprise subscription. Members can study courses you enroll in, cannot self-enroll, and lose access if your subscription ends.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-600 text-white">
                  {teamData.usedSeats} / {teamData.maxSeats} Seats Used
                </span>
              </div>

              {teamMessage && (
                <div className="p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold">
                  {teamMessage}
                </div>
              )}

              <form onSubmit={handleAddTeamMember} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Member Full Name"
                  className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                />
                <input
                  type="email"
                  required
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="Member Email"
                  className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={memberPassword}
                  onChange={(e) => setMemberPassword(e.target.value)}
                  placeholder="Temp Password (6+ chars)"
                  className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                />
                <button
                  type="submit"
                  disabled={isAddingMember || teamData.usedSeats >= teamData.maxSeats}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50"
                >
                  {isAddingMember ? "Adding..." : "+ Create Team User"}
                </button>
              </form>

              {teamData.members.length > 0 && (
                <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                  {teamData.members.map((m) => (
                    <div key={m.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-[var(--text)] truncate">{m.name}</div>
                        <div className="text-[11px] text-[var(--muted)] truncate">{m.email}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveTeamMember(m.id)}
                        className="px-3 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-bold hover:bg-rose-500/25 shrink-0"
                      >
                        Remove Seat
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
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
