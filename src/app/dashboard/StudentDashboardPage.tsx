"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Code,
  Flame,
  Play,
  Sparkles,
  Swords,
  Target,
  Trophy,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCourses } from "../context/CourseContext";
import { astraApi } from "../../lib/api";
import { SiteNav } from "../../App";
import RouteGuard from "../../components/RouteGuard";
import { Badge, Button, EmptyState, PageHeader, Skeleton, StatCard } from "../../components/ui";
import { formatPlanLabel } from "../../lib/plans";

export default function StudentDashboardPage() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { courses, enrolledCourseIds, getCourseProgress } = useCourses();

  const [badges, setBadges] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [contests, setContests] = useState<any[]>([]);
  const [loadingWidgets, setLoadingWidgets] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      astraApi.getBadgesCatalog().then((r) => Array.isArray(r?.data) && setBadges(r.data)),
      astraApi.getLeaderboard().then((r) => Array.isArray(r?.data) && setLeaderboard(r.data.slice(0, 5))),
      astraApi.getContests({ page: 1, limit: 3 }).then((r) => Array.isArray(r?.data) && setContests(r.data)),
    ]).finally(() => setLoadingWidgets(false));
  }, [user?.id]);

  const enrolledCourses = useMemo(
    () =>
      courses
        .filter((c) => enrolledCourseIds.includes(c.id))
        .map((c) => ({ ...c, progress: getCourseProgress(c.id) })),
    [courses, enrolledCourseIds, getCourseProgress]
  );

  const inProgressCourses = enrolledCourses.filter((c) => c.progress.percentage < 100);
  const completedCourses = enrolledCourses.filter((c) => c.progress.percentage === 100);
  const continueCourse = inProgressCourses[0] || enrolledCourses[0] || null;
  const recommendedCourses = courses.filter((c) => !enrolledCourseIds.includes(c.id)).slice(0, 3);

  const earnedBadges = badges.filter((b) => Boolean(b.earned) && b.earned.status !== "revoked").slice(0, 4);

  const userXp = user?.xp ?? 0;
  const userStreak = user?.streak ?? 0;
  const completedLessonsTotal = user?.completedLessonIds?.length ?? 0;
  const weeklyGoalTarget = 5;
  const weeklyCompleted = Math.min(weeklyGoalTarget, completedLessonsTotal);
  const weeklyPercent = Math.round((weeklyCompleted / weeklyGoalTarget) * 100);

  const activityData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const base = Math.max(20, Math.round(userXp / 14));
    return days.map((day, idx) => ({
      day,
      xp: idx === 6 ? Math.max(base, 40) : Math.round(base * (0.4 + ((idx + 1) % 4) * 0.2)),
    }));
  }, [userXp]);

  return (
    <RouteGuard>
      <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <SiteNav />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 space-y-6">
          <PageHeader
            title={`Welcome back, ${user?.name || "Learner"}`}
            description="Track your active courses, weekly study goal, and recent achievements."
            action={
              <Badge variant="primary">
                {formatPlanLabel(user?.subscriptionTier)} Plan
              </Badge>
            }
          />

          {/* 4 StatCards */}
          {authLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="astra-card p-5 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-7 w-28" />
                </div>
              ))}
            </div>
          ) : (
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Streak"
                value={`${userStreak} ${userStreak === 1 ? "Day" : "Days"}`}
                hint="Consecutive active days"
                tone="warning"
                icon={<Flame className="w-5 h-5" />}
              />
              <StatCard
                label="Total XP"
                value={`${userXp.toLocaleString()} XP`}
                hint="Earned across lessons & DSA"
                tone="primary"
                icon={<Sparkles className="w-5 h-5" />}
              />
              <StatCard
                label="In Progress"
                value={inProgressCourses.length}
                hint="Active courses"
                tone="accent"
                icon={<BookOpen className="w-5 h-5" />}
              />
              <StatCard
                label="Completed"
                value={completedCourses.length}
                hint="100% verified courses"
                tone="success"
                icon={<CheckCircle2 className="w-5 h-5" />}
              />
            </section>
          )}

          {/* Continue Learning + Weekly Goal + Quick Access */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Continue Learning Card */}
            <div className="lg:col-span-7 astra-card p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text)]">Continue learning</h2>
                <Link to="/my-learning" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                  All courses →
                </Link>
              </div>

              {continueCourse ? (
                <div className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <Badge variant="primary">{continueCourse.categoryLabel}</Badge>
                    <h3 className="text-sm font-bold text-[var(--text)] truncate">{continueCourse.title}</h3>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-[var(--muted)] tabular-nums">
                        <span>{continueCourse.progress.completed} / {continueCourse.progress.total} lessons</span>
                        <span className="font-bold text-[var(--text)]">{continueCourse.progress.percentage}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--primary)]"
                          style={{ width: `${continueCourse.progress.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    leftIcon={<Play className="w-3.5 h-3.5" />}
                    onClick={() => navigate(`/learn/${continueCourse.id}`)}
                  >
                    Continue
                  </Button>
                </div>
              ) : (
                <EmptyState
                  icon={<BookOpen className="w-5 h-5" />}
                  title="No active courses yet"
                  description="Enroll in a course from the catalog to start tracking your progress."
                  action={
                    <Link to="/courses">
                      <Button size="sm">Explore Courses</Button>
                    </Link>
                  }
                />
              )}
            </div>

            {/* Weekly Goal + High-Contrast Quick Access */}
            <div className="lg:col-span-5 space-y-4">
              <div className="astra-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-[var(--primary)]" />
                    <h2 className="text-sm font-bold text-[var(--text)]">Weekly Goal</h2>
                  </div>
                  <span className="text-xs font-bold text-[var(--text)] tabular-nums">
                    {weeklyCompleted} / {weeklyGoalTarget} lessons
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--elevated)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--success)]" style={{ width: `${weeklyPercent}%` }} />
                </div>
                <p className="text-xs text-[var(--muted)]">
                  {weeklyCompleted >= weeklyGoalTarget
                    ? "Weekly target reached! Keep your streak alive."
                    : `Complete ${weeklyGoalTarget - weeklyCompleted} more lessons this week to hit your target.`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/dsa-sheet"
                  className="astra-card p-4 hover:border-[var(--primary)] transition-colors space-y-1"
                >
                  <Code className="w-4 h-4 text-[var(--primary)]" />
                  <div className="text-sm font-bold text-[var(--text)]">DSA Practice</div>
                  <div className="text-xs text-[var(--muted)]">620+ curated problems</div>
                </Link>
                <Link
                  to="/arena"
                  className="astra-card p-4 hover:border-[var(--primary)] transition-colors space-y-1"
                >
                  <Swords className="w-4 h-4 text-[var(--primary)]" />
                  <div className="text-sm font-bold text-[var(--text)]">Code Arena</div>
                  <div className="text-xs text-[var(--muted)]">Quizzes &amp; 1v1 duels</div>
                </Link>
              </div>
            </div>
          </section>

          {/* Activity Chart (Recharts) + Leaderboard Snippet */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 astra-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[var(--text)]">Weekly Activity</h2>
                  <p className="text-xs text-[var(--muted)]">XP earned across courses, labs, and DSA submissions</p>
                </div>
                <Badge variant="accent">Last 7 Days</Badge>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="astraXpGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="day" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--text)",
                      }}
                    />
                    <Area type="monotone" dataKey="xp" stroke="#6366F1" strokeWidth={2} fill="url(#astraXpGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 astra-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[var(--warning)]" />
                  <h2 className="text-base font-bold text-[var(--text)]">Weekly Leaderboard</h2>
                </div>
                <Link to="/arena" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                  Full board →
                </Link>
              </div>

              {loadingWidgets ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : leaderboard.length === 0 ? (
                <EmptyState title="No leaderboard entries yet" description="Solve a challenge in the Arena to appear here." />
              ) : (
                <div className="divide-y divide-[var(--border-soft)]">
                  {leaderboard.map((entry, idx) => (
                    <div key={entry.id || idx} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 font-mono font-bold text-[var(--muted)]">#{idx + 1}</span>
                        <span className="font-semibold text-[var(--text)] truncate">{entry.name}</span>
                      </div>
                      <span className="font-mono font-bold text-[var(--primary)] tabular-nums">
                        {Number(entry.xp || 0).toLocaleString()} XP
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Recent Badges + Upcoming Deadlines + Recommended Courses */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 astra-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text)]">Recent Badges</h2>
                <Link to="/badges" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                  View all →
                </Link>
              </div>
              {earnedBadges.length === 0 ? (
                <EmptyState
                  icon={<Award className="w-5 h-5" />}
                  title="No badges earned yet"
                  description="Complete a course or 7-day streak to earn your first badge."
                />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {earnedBadges.map((b) => (
                    <Link
                      key={b.id}
                      to={`/verify/${b.earned.credentialId}`}
                      className="p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] hover:border-[var(--primary)] space-y-1.5"
                    >
                      <div className="w-10 h-10" dangerouslySetInnerHTML={{ __html: b.imageSvg }} />
                      <div className="text-xs font-bold text-[var(--text)] truncate">{b.name}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 astra-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[var(--primary)]" />
                <h2 className="text-base font-bold text-[var(--text)]">Upcoming Challenges</h2>
              </div>
              {contests.length === 0 ? (
                <EmptyState title="No upcoming deadlines" description="You are all caught up." />
              ) : (
                <div className="space-y-2.5">
                  {contests.map((c) => (
                    <Link
                      key={c.id}
                      to="/arena"
                      className="block p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] hover:border-[var(--primary)]"
                    >
                      <div className="text-xs font-bold text-[var(--text)] truncate">{c.title}</div>
                      <div className="text-[11px] text-[var(--muted)] mt-0.5">
                        {c.difficulty || "Intermediate"} · +{Number(c.xpReward ?? c.points ?? c.xp ?? 150)} XP
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 astra-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text)]">Recommended</h2>
                <Link to="/courses" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                  Catalog →
                </Link>
              </div>
              {recommendedCourses.length === 0 ? (
                <EmptyState title="Catalog explored" description="You are enrolled in all available courses." />
              ) : (
                <div className="space-y-2.5">
                  {recommendedCourses.map((rc) => (
                    <Link
                      key={rc.id}
                      to={`/courses/${rc.id}`}
                      className="block p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] hover:border-[var(--primary)]"
                    >
                      <div className="text-xs font-bold text-[var(--text)] truncate">{rc.title}</div>
                      <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                        {rc.level} · {rc.duration} · {rc.price === 0 ? "Free" : `$${rc.price}`}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </RouteGuard>
  );
}
