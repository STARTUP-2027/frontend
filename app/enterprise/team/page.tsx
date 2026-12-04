"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../../src/app/context/AuthContext";
import { useTheme } from "../../../src/app/theme";
import { astraApi } from "../../../src/lib/api";
import { SiteNav, SiteFooter } from "../../../src/App";
import RouteGuard from "../../../src/components/RouteGuard";

export default function EnterpriseTeamPage() {
  const { dark } = useTheme();
  const { user } = useAuth();
  const [teamData, setTeamData] = useState<{ maxSeats: number; usedSeats: number; members: any[] } | null>(null);
  const [analytics, setAnalytics] = useState<{
    totalMembers: number;
    maxSeats: number;
    totalLessonsCompleted: number;
    totalDsaSolved: number;
    totalCertificates: number;
    members: Array<{ id: string; name: string; xp: number; lessonsCompleted: number; dsaSolved: number; certificatesCount: number }>;
  } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadTeam = () => {
    if (user?.subscriptionTier === "enterprise" && !user?.enterpriseOwnerId) {
      astraApi
        .getEnterpriseTeam()
        .then((res) => res?.success && setTeamData({ maxSeats: res.maxSeats, usedSeats: res.usedSeats, members: res.members }))
        .catch(() => {});
      astraApi
        .getEnterpriseAnalytics()
        .then((res) => res?.success && res?.data && setAnalytics(res.data))
        .catch(() => {});
    }
  };

  useEffect(() => {
    loadTeam();
  }, [user?.id, user?.subscriptionTier, user?.enterpriseOwnerId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await astraApi.addEnterpriseMember({ name, email, password });
      setName("");
      setEmail("");
      setPassword("");
      setMessage("Student account created under your Enterprise subscription.");
      loadTeam();
    } catch (err: any) {
      setMessage(err?.message || "Unable to add student.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id: string) => {
    setMessage("");
    try {
      await astraApi.removeEnterpriseMember(id);
      setMessage("Student removed and seat freed.");
      loadTeam();
    } catch (err: any) {
      setMessage(err?.message || "Failed to remove student.");
    }
  };

  return (
    <RouteGuard requireEnterpriseHolder>
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]`}>
      <SiteNav />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">👥 Enterprise Manage Students</h1>
            <p className="text-xs text-[var(--muted)] mt-1">
              Create and manage student seats under your Enterprise subscription. If your Enterprise subscription ends, their access is automatically revoked.
            </p>
          </div>
          {teamData && (
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-blue-600 text-white">
                {teamData.usedSeats} / {teamData.maxSeats} Seats Used
              </span>
              <Link to="/enterprise/assign" className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                🎯 Assign Courses →
              </Link>
            </div>
          )}
        </div>

        {user?.subscriptionTier !== "enterprise" || user?.enterpriseOwnerId ? (
          <div className="p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] text-center space-y-3">
            <h2 className="text-base font-bold">Enterprise Subscription Holder Required</h2>
            <p className="text-xs text-[var(--muted)]">Upgrade to Team &amp; Enterprise in Subscription &amp; Plan to create and manage student seats.</p>
            <Link to="/subscription" className="inline-block px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
              View Subscription Plans →
            </Link>
          </div>
        ) : (
          <>
            {message && (
              <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-xs font-semibold text-blue-600 dark:text-blue-300">
                {message}
              </div>
            )}

            {/* Team Progress & Analytics Card (Scoped to this Enterprise Holder's seats only) */}
            {analytics && (
              <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-black">📊 Team Progress &amp; Seat Analytics</h2>
                    <p className="text-[11px] text-[var(--muted)]">Real-time completion metrics for students under your Enterprise subscription.</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold">
                    <span className="px-3 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      {analytics.totalLessonsCompleted} Lessons Completed
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      {analytics.totalDsaSolved} DSA Solved
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                      {analytics.totalCertificates} Certificates
                    </span>
                  </div>
                </div>
                {analytics.members.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    {analytics.members.map((m) => {
                      const maxXp = Math.max(...analytics.members.map((x) => x.xp), 100);
                      const pct = Math.max(4, Math.round((m.xp / maxXp) * 100));
                      return (
                        <div key={m.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                          <div className="col-span-3 font-semibold truncate">{m.name}</div>
                          <div className="col-span-6 h-2 rounded-full bg-[var(--surface-soft)] overflow-hidden">
                            <div className="h-full rounded-full bg-[#2863F2]" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="col-span-3 text-right font-mono text-[11px] text-[var(--muted)]">
                            {m.xp} XP · {m.lessonsCompleted}L · {m.dsaSolved}DSA
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleCreate} className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-black">Add Student Under Your Subscription</h2>
                <label className="px-3 py-1.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] hover:border-blue-500 text-xs font-bold cursor-pointer">
                  📄 Import CSV (name,email,password)
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const text = await file.text();
                      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                      const rows = lines
                        .filter((l, i) => !(i === 0 && l.toLowerCase().includes("email")))
                        .map((l) => {
                          const [n, em, pw] = l.split(",").map((s) => s.trim());
                          return { name: n || "", email: em || "", password: pw || undefined };
                        });
                      try {
                        const res = await astraApi.importEnterpriseCsv(rows);
                        setMessage(`Imported ${res.createdCount} member(s). Skipped: ${res.skipped.length}.`);
                        loadTeam();
                      } catch (err: any) {
                        setMessage(err?.message || "CSV import failed.");
                      }
                    }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Student Full Name"
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Student Email"
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Temp Password (6+ chars)"
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
                <button
                  type="submit"
                  disabled={loading || (teamData ? teamData.usedSeats >= teamData.maxSeats : false)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Creating..." : "+ Create Student Seat"}
                </button>
              </div>
            </form>

            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border)] font-bold text-sm">
                Active Enterprise Students ({teamData?.members.length || 0})
              </div>
              {!teamData || teamData.members.length === 0 ? (
                <div className="p-10 text-center text-xs text-[var(--muted)]">
                  No students added yet. Use the form above to create your first student seat.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {teamData.members.map((m) => (
                    <div key={m.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0">
                          {m.avatar || "TM"}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">{m.name}</div>
                          <div className="text-[11px] text-[var(--muted)] truncate">
                            {m.email} • <strong className="text-blue-500">{m.assignedCourseIds?.length || 0} course(s) assigned</strong>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/enterprise/assign?member=${m.id}`}
                          className="px-3 py-1.5 rounded-xl bg-blue-600/15 text-blue-500 font-bold hover:bg-blue-600/25"
                        >
                          🎯 Assign Courses
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(m.id)}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 font-bold hover:bg-rose-500/25 cursor-pointer"
                        >
                          Remove Seat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
    </RouteGuard>
  );
}
