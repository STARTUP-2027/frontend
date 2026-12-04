"use client";

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, Award, BookCheck, TrendingUp, Users } from "lucide-react";
import { astraApi } from "../../src/lib/api";
import { useCourses } from "../../src/app/context/CourseContext";
import { AppShell } from "../../src/components/shell/AppShell";
import RouteGuard from "../../src/components/RouteGuard";
import { Badge, Button, DataTable, EmptyState, PageHeader, Skeleton, StatCard } from "../../src/components/ui";

export default function EnterpriseDashboardPage() {
  const { courses } = useCourses();
  const [team, setTeam] = useState<{ maxSeats: number; usedSeats: number; members: any[] } | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      astraApi
        .getEnterpriseTeam()
        .then((res) => res?.success && setTeam({ maxSeats: res.maxSeats, usedSeats: res.usedSeats, members: res.members })),
      astraApi
        .getEnterpriseAnalytics()
        .then((res) => res?.success && res?.data && setAnalytics(res.data)),
    ]).finally(() => setLoading(false));
  }, []);

  const members = team?.members ?? [];
  const analyticsMembers: any[] = analytics?.members ?? [];
  const activeLearners = analyticsMembers.filter((m) => m.lessonsCompleted > 0 || m.xp > 0).length;
  const totalAssigned = members.reduce((acc, m) => acc + (m.assignedCourseIds?.length || 0), 0);
  const completionRate =
    analyticsMembers.length > 0 && totalAssigned > 0
      ? Math.min(100, Math.round((analytics.totalLessonsCompleted / Math.max(1, totalAssigned * 5)) * 100))
      : 0;

  const topCourses = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of members) {
      for (const cid of m.assignedCourseIds || []) {
        counts.set(cid, (counts.get(cid) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([courseId, assignedCount]) => ({
        courseId,
        title: courses.find((c) => c.id === courseId)?.title || courseId,
        assignedCount,
      }))
      .sort((a, b) => b.assignedCount - a.assignedCount)
      .slice(0, 4);
  }, [members, courses]);

  const atRiskLearners = analyticsMembers.filter((m) => m.lessonsCompleted === 0);

  return (
    <RouteGuard requireEnterpriseHolder>
      <AppShell>
        <PageHeader
          title="Team Dashboard"
          description="Monitor seat utilization, course assignments, completion rate, and at-risk learners."
          action={
            <div className="flex items-center gap-2">
              <Link to="/enterprise/assign">
                <Button variant="secondary" size="sm">Assign Courses</Button>
              </Link>
              <Link to="/enterprise/members">
                <Button size="sm">+ Manage Members</Button>
              </Link>
            </div>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="astra-card p-5 space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Seats Used / Available"
              value={team ? `${team.usedSeats} / ${team.maxSeats}` : "0 / 50"}
              hint={team ? `${Math.max(0, team.maxSeats - team.usedSeats)} seats available` : "Enterprise seats"}
              tone="primary"
              icon={<Users className="w-5 h-5" />}
            />
            <StatCard
              label="Active Learners"
              value={activeLearners}
              hint={`Out of ${members.length} team members`}
              tone="accent"
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <StatCard
              label="Completion Rate"
              value={`${completionRate}%`}
              hint={`${analytics?.totalLessonsCompleted ?? 0} lessons completed`}
              tone="success"
              icon={<BookCheck className="w-5 h-5" />}
            />
            <StatCard
              label="Certificates"
              value={analytics?.totalCertificates ?? 0}
              hint={`${analytics?.totalDsaSolved ?? 0} DSA problems solved`}
              tone="warning"
              icon={<Award className="w-5 h-5" />}
            />
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Assigned-Course Status Table */}
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text)]">Assigned-Course Status</h2>
              <Link to="/enterprise/analytics" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                Export CSV →
              </Link>
            </div>
            <DataTable
              data={members}
              rowKey={(m) => m.id}
              emptyState={
                <EmptyState
                  icon={<Users className="w-5 h-5" />}
                  title="No team members yet"
                  description="Add members by email or CSV in Members & Seats to assign courses."
                  action={<Link to="/enterprise/members"><Button size="sm">Add Members</Button></Link>}
                />
              }
              columns={[
                {
                  key: "member",
                  header: "Member",
                  render: (m) => (
                    <div>
                      <div className="font-semibold text-[var(--text)]">{m.name}</div>
                      <div className="text-xs text-[var(--muted)]">{m.email}</div>
                    </div>
                  ),
                },
                {
                  key: "assigned",
                  header: "Assigned Courses",
                  align: "right",
                  render: (m) => <span className="font-mono tabular-nums">{(m.assignedCourseIds || []).length}</span>,
                },
                {
                  key: "lessons",
                  header: "Completed",
                  align: "right",
                  render: (m) => {
                    const stats = analyticsMembers.find((am) => am.id === m.id);
                    return <span className="font-mono tabular-nums">{stats?.lessonsCompleted ?? 0} lessons</span>;
                  },
                },
                {
                  key: "action",
                  header: "Action",
                  align: "right",
                  render: (m) => (
                    <Link to={`/enterprise/assign?member=${m.id}`}>
                      <Button variant="outline" size="sm">Assign</Button>
                    </Link>
                  ),
                },
              ]}
            />
          </div>

          {/* Right Column: Top Courses + At-Risk Learners */}
          <div className="lg:col-span-4 space-y-6">
            <section className="astra-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[var(--text)]">Top Assigned Courses</h2>
              {topCourses.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No courses assigned to members yet.</p>
              ) : (
                <div className="space-y-2">
                  {topCourses.map((tc) => (
                    <div key={tc.courseId} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--elevated)] border border-[var(--border)]">
                      <span className="font-semibold text-[var(--text)] truncate pr-2">{tc.title}</span>
                      <Badge variant="primary">{tc.assignedCount} seats</Badge>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="astra-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[var(--warning)]" />
                <h2 className="text-sm font-bold text-[var(--text)]">At-Risk Learners</h2>
              </div>
              {atRiskLearners.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">All team members have recorded learning activity.</p>
              ) : (
                <div className="space-y-2">
                  {atRiskLearners.slice(0, 5).map((m) => (
                    <div key={m.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--warning)]/10 border border-[var(--warning)]/25">
                      <span className="font-semibold text-[var(--text)] truncate">{m.name}</span>
                      <Badge variant="warning">0 lessons</Badge>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </AppShell>
    </RouteGuard>
  );
}
