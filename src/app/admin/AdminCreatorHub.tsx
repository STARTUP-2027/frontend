"use client";

import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { useCourses, type Course } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../theme";
import { astraApi } from "../../lib/api";
import { SiteNav, SiteFooter } from "../../App";
import AdminCourseStudio from "./AdminCourseStudio";
import AdminStudentManagement from "./AdminStudentManagement";
import AdminCustomizableDashboard from "./AdminCustomizableDashboard";
import AdminHackathonStudio from "./AdminHackathonStudio";
import { PREDEFINED_TEMPLATES } from "./courseTemplates";
import RouteGuard from "../../components/RouteGuard";
import { Badge, Button, DataTable, EmptyState, PageHeader, Skeleton, StatCard } from "../../components/ui";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type AdminTab =
  | "dashboard"
  | "studio"
  | "courses"
  | "students"
  | "analytics"
  | "hackathons"
  | "arenas"
  | "cards"
  | "badges"
  | "subscriptions";

export default function AdminCreatorHub() {
  const { dark } = useTheme();
  const { user, switchRole } = useAuth();
  const { courses, deleteCourse } = useCourses();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabFromUrl = searchParams.get("tab") as AdminTab | null;
  const activeTab: AdminTab = tabFromUrl || "dashboard";

  const setActiveTab = (newTab: AdminTab) => {
    setSearchParams({ tab: newTab });
  };

  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [adminPlans, setAdminPlans] = useState<any[]>([]);
  const [adminBadges, setAdminBadges] = useState<any[]>([]);
  const [adminArenas, setAdminArenas] = useState<any[]>([]);
  const [adminAnalytics, setAdminAnalytics] = useState<any>(null);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(true);
  const [stripeSyncMsg, setStripeSyncMsg] = useState("");

  useEffect(() => {
    Promise.allSettled([
      astraApi.getSubscriptionPlans().then((r) => Array.isArray(r?.data) && setAdminPlans(r.data)),
      astraApi.getAchievements().then((r) => Array.isArray(r?.data) && setAdminBadges(r.data)),
      astraApi.getContests({ page: 1, limit: 20 }).then((r) => Array.isArray(r?.data) && setAdminArenas(r.data)),
      astraApi.getAdminAnalytics().then((r) => r?.success && r?.data && setAdminAnalytics(r.data)),
      astraApi.getStudents(1, 8).then((r) => Array.isArray(r?.data) && setRecentUsers(r.data)),
    ]).finally(() => setLoadingAdmin(false));
  }, []);

  const handleEditCourse = (courseId: string) => {
    setEditingCourseId(courseId);
    setSearchParams({ tab: "studio" });
  };

  const handleCreateNewCourse = () => {
    setEditingCourseId(null);
    setSearchParams({ tab: "studio" });
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
    <div className="admin-shell min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col font-sans transition-colors duration-200">
      <SiteNav />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 space-y-6">
        <PageHeader
          title={
            activeTab === "dashboard"
              ? "Admin Dashboard"
              : activeTab === "analytics"
              ? "Platform Analytics"
              : activeTab === "courses"
              ? `Courses (${courses.length})`
              : activeTab === "studio"
              ? editingCourseId
                ? `Edit Course #${editingCourseId}`
                : "Course Studio"
              : activeTab === "students"
              ? "Users & Moderation"
              : activeTab === "hackathons"
              ? "Quizzes & Hackathons"
              : activeTab === "arenas"
              ? "Arenas & Battles"
              : activeTab === "cards"
              ? "Saved Course Blueprints"
              : activeTab === "badges"
              ? "Badges & Milestones"
              : "Subscriptions & Stripe"
          }
          description="Manage curriculum, users, credentials, and platform operations."
          action={
            <div className="flex items-center gap-2">
              {activeTab !== "studio" ? (
                <Button size="sm" onClick={handleCreateNewCourse}>
                  + New Course
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => setActiveTab("courses")}>
                  All Courses ({courses.length})
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => switchRole("student")}>
                Student View
              </Button>
            </div>
          }
        />

        {/* SECTION 1: DYNAMIC COURSE STUDIO WITH STUDENT PREVIEW */}
        {activeTab === "studio" && (
          <AdminCourseStudio
            key={editingCourseId || "new"}
            initialCourseId={editingCourseId}
            onSaved={(id) => {
              setEditingCourseId(null);
            }}
            onCancel={() => {
              setEditingCourseId(null);
              setActiveTab("courses");
            }}
            onManageCourses={() => setActiveTab("courses")}
            onStudentPreview={() => switchRole("student")}
          />
        )}

        {/* SECTION 2: MANAGE ALL COURSES IN CATALOG */}
        {activeTab === "courses" && (
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
                  Active Platform Courses ({courses.length})
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Click <strong>"Edit in Studio"</strong> to open any course directly inside the dynamic authoring studio with live preview.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search courses or categories..."
                  className="p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs w-full sm:w-64 focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  onClick={handleCreateNewCourse}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[var(--accent)] text-white hover:opacity-90 shrink-0"
                >
                  + New Course
                </button>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-soft)]">
              {courses
                .filter(
                  (c) =>
                    c.title.toLowerCase().includes(catalogSearch.toLowerCase()) ||
                    c.instructor.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
                    c.category.toLowerCase().includes(catalogSearch.toLowerCase())
                )
                .map((c) => (
                  <div
                    key={c.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--surface-soft)]/40 p-3 rounded-2xl transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xs shrink-0 shadow-md bg-cover bg-center"
                        style={{
                          background: c.thumbnailUrl
                            ? `url(${c.thumbnailUrl}) center/cover`
                            : c.bannerGradient || "linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)",
                        }}
                      >
                        {!c.thumbnailUrl && c.category.toUpperCase().slice(0, 3)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold truncate">{c.title}</h4>
                          {c.featured && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted)] mt-1">
                          <span>👨‍🏫 {c.instructor.name}</span>
                          <span>•</span>
                          <span>📚 {c.modules.reduce((acc, m) => acc + m.lessons.length, 0)} Lessons</span>
                          <span>•</span>
                          <span>👥 {c.studentsCount.toLocaleString()} Students</span>
                          <span>•</span>
                          <span>⭐ {c.rating}</span>
                          <span>•</span>
                          <span className="font-bold text-[var(--accent)]">{c.categoryLabel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleEditCourse(c.id)}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all flex items-center gap-1.5"
                      >
                        <span>✏️</span> Edit in Studio
                      </button>
                      <Link
                        to={`/learn/${c.id}`}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-soft)] border border-[var(--border)] hover:text-[var(--accent)] transition-colors"
                      >
                        Preview Classroom →
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete "${c.title}"?`)) {
                            deleteCourse(c.id);
                          }
                        }}
                        className="p-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 border border-rose-500/30 transition-colors"
                        title="Delete Course"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SECTION 3: MANAGE ALL STUDENTS ON PLATFORM */}
        {activeTab === "students" && <AdminStudentManagement />}

        {/* SECTION 0: ADMIN OVERVIEW DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {loadingAdmin ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="astra-card p-5 space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-7 w-24" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <StatCard
                  label="Est. MRR"
                  value={`$${(
                    (adminAnalytics?.tierBreakdown?.pro ?? 0) * 49 +
                    (adminAnalytics?.tierBreakdown?.enterprise ?? 0) * 99
                  ).toLocaleString()}`}
                  hint="Pro & Enterprise recurring"
                  tone="success"
                />
                <StatCard
                  label="Total Users"
                  value={(adminAnalytics?.totalUsers ?? recentUsers.length).toLocaleString()}
                  hint={`${adminAnalytics?.tierBreakdown?.free ?? 0} Free · ${adminAnalytics?.tierBreakdown?.pro ?? 0} Pro`}
                  tone="primary"
                />
                <StatCard
                  label="Active Enrollments"
                  value={(adminAnalytics?.totalEnrollments ?? 0).toLocaleString()}
                  hint={`${courses.length} catalog courses`}
                  tone="accent"
                />
                <StatCard
                  label="Course Completions"
                  value={(adminAnalytics?.totalLessonsCompleted ?? 0).toLocaleString()}
                  hint={`${adminAnalytics?.totalCertificates ?? 0} certificates issued`}
                  tone="primary"
                />
                <StatCard
                  label="Pending Moderation"
                  value={recentUsers.filter((u) => u.status !== "active").length}
                  hint="Suspended or flagged accounts"
                  tone="warning"
                />
              </div>
            )}

            {/* Recharts Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 astra-card p-6 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text)]">Users by Subscription Tier</h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { tier: "Free", users: adminAnalytics?.tierBreakdown?.free ?? 0 },
                        { tier: "Pro", users: adminAnalytics?.tierBreakdown?.pro ?? 0 },
                        { tier: "Enterprise", users: adminAnalytics?.tierBreakdown?.enterprise ?? 0 },
                      ]}
                      margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="tier" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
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
                      <Bar dataKey="users" fill="#6366F1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-7 astra-card p-6 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text)]">Course Enrollments vs Completions</h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={(adminAnalytics?.courseAnalytics ?? []).slice(0, 6).map((c: any) => ({
                        name: String(c.title).split(" ").slice(0, 2).join(" "),
                        enrollments: c.enrollments,
                        completions: c.completions,
                      }))}
                      margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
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
                      <Bar dataKey="enrollments" fill="#6366F1" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="completions" fill="#34D399" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recent Activity Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[var(--text)]">Recent Learner Activity</h3>
                <Link to="/admin/users" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                  Manage all users →
                </Link>
              </div>
              <DataTable
                data={recentUsers}
                rowKey={(u) => u.id}
                emptyState={
                  <EmptyState title="No recent learner activity" description="Registered users will appear here." />
                }
                columns={[
                  {
                    key: "user",
                    header: "Learner",
                    render: (u) => (
                      <div>
                        <div className="font-semibold text-[var(--text)]">{u.name}</div>
                        <div className="text-xs text-[var(--muted)]">{u.email}</div>
                      </div>
                    ),
                  },
                  {
                    key: "tier",
                    header: "Plan",
                    render: (u) => <Badge variant="primary">{String(u.tier || "free").toUpperCase()}</Badge>,
                  },
                  {
                    key: "xp",
                    header: "XP",
                    align: "right",
                    render: (u) => <span className="font-mono tabular-nums">{Number(u.xp || 0).toLocaleString()}</span>,
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (u) => (
                      <Badge variant={u.status === "active" ? "success" : "danger"}>
                        {u.status || "active"}
                      </Badge>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        )}

        {/* SECTION 4: CUSTOMIZABLE ANALYTICS & COMING SOON DASHBOARD */}
        {activeTab === "analytics" && <AdminCustomizableDashboard />}

        {/* SECTION 5: HACKATHONS & TEST CASES */}
        {activeTab === "hackathons" && <AdminHackathonStudio />}

        {/* SECTION 6: MANAGE ARENAS */}
        {activeTab === "arenas" && (
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black">⚔️ Manage Arenas &amp; 1v1 Battles</h2>
                <p className="text-xs text-[var(--muted)]">Active coding challenges and speed quizzes from PostgreSQL.</p>
              </div>
              <Link to="/contests" className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                Open Live Arena →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {adminArenas.map((a) => (
                <div key={a.id} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-blue-500">{a.categoryLabel}</span>
                    <span className="font-mono text-amber-500 font-bold">+{Number(a.xpReward ?? a.points ?? a.xp ?? 150)} XP</span>
                  </div>
                  <h4 className="font-bold text-sm">{a.title}</h4>
                  <p className="text-xs text-[var(--muted)]">{a.difficulty} • {a.duration}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 7: MANAGE SAVED CARDS & COURSE TEMPLATES */}
        {activeTab === "cards" && (
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black">🗂️ Manage Saved Cards &amp; Course Blueprints</h2>
                <p className="text-xs text-[var(--muted)]">Reusable curriculum blueprints available in the Course Studio.</p>
              </div>
              <button
                type="button"
                onClick={handleCreateNewCourse}
                className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                Open Studio Gallery →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PREDEFINED_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{tpl.icon}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">{tpl.category}</span>
                  </div>
                  <h4 className="font-bold text-sm">{tpl.title}</h4>
                  <p className="text-xs text-[var(--muted)] line-clamp-2">{tpl.tagline}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 8: MANAGE BADGES & MILESTONES */}
        {activeTab === "badges" && (
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
            <div>
              <h2 className="text-lg font-black">🏅 Manage Badges &amp; Milestones</h2>
              <p className="text-xs text-[var(--muted)]">Platform achievements and Celonis-style LinkedIn completion badges.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {adminBadges.map((b) => (
                <div key={b.id} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{b.icon}</span>
                    <span className="text-[10px] font-mono font-bold text-amber-500">+{b.xpReward} XP</span>
                  </div>
                  <h4 className="font-bold text-xs">{b.title}</h4>
                  <p className="text-[11px] text-[var(--muted)]">{b.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 9: MANAGE SUBSCRIPTIONS & STRIPE SYNC */}
        {activeTab === "subscriptions" && (
          <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black">💳 Manage Subscriptions &amp; Stripe Plans</h2>
                <p className="text-xs text-[var(--muted)]">Synchronize plan products, prices, and seat limits with Stripe.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await astraApi.syncPlansToStripe();
                      await astraApi.pullPlansFromStripe();
                      setStripeSyncMsg("Synced all plans and prices with Stripe!");
                    } catch (e: any) {
                      setStripeSyncMsg(e?.message || "Stripe sync failed.");
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                >
                  🔄 Sync Plans with Stripe
                </button>
              </div>
            </div>
            {stripeSyncMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-500">
                {stripeSyncMsg}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {adminPlans.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm">{p.name}</span>
                    <span className="text-xs font-bold text-emerald-500">
                      {p.monthlyPrice === 0 ? "Free" : `$${p.monthlyPrice}/mo`}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">{p.tagline}</p>
                  <div className="text-[11px] space-y-0.5 pt-1">
                    <div>Courses: <strong>{p.limits?.maxCoursesAccess ?? 2}</strong></div>
                    <div>Daily DSA: <strong>{p.limits?.dailyDsaProblemLimit ?? 5}</strong></div>
                    {p.id === "enterprise" && (
                      <div>Team Seats: <strong>{p.limits?.maxTeamSeats ?? 50}</strong></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
    </RouteGuard>
  );
}
