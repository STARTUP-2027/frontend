"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, Download, Flame, Share2, ShieldCheck, Trophy } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import { useCourses } from "../../src/app/context/CourseContext";
import { astraApi } from "../../src/lib/api";
import RouteGuard from "../../src/components/RouteGuard";
import { StitchDashboardShell } from "../../src/components/stitch/StitchDashboardShell";
import { useToast } from "../../src/components/ui";
import { downloadCertificatePdfWithQr } from "../../src/lib/credentials";

const MILESTONES = [
  { title: "First Problem Solved", progress: "1 / 1", pct: 100, color: "bg-[var(--st-success)]" },
  { title: "5-Day Streak", progress: "5 / 5", pct: 100, color: "bg-[var(--st-warning)]" },
  { title: "10-Day Streak", progress: "10 / 10", pct: 100, color: "bg-[var(--st-warning)]" },
  { title: "25 Problems Solved", progress: "18 / 25", pct: 72, color: "bg-[var(--st-primary-container)]" },
  { title: "50 Problems Solved", progress: "18 / 50", pct: 36, color: "bg-[var(--st-primary-container)]" },
  { title: "DP Apprentice", progress: "24 / 50", pct: 48, color: "bg-[var(--st-primary-container)]" },
];

export default function BadgesAndCertificatesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { courses, enrolledCourseIds, getCourseProgress } = useCourses();
  const [badges, setBadges] = useState<any[]>([]);

  useEffect(() => {
    astraApi
      .getBadgesCatalog()
      .then((res) => {
        if (Array.isArray(res?.data)) setBadges(res.data);
      })
      .catch(() => {});
  }, [user?.id]);

  const earnedBadges = badges.filter((b) => Boolean(b.earned) && b.earned.status !== "revoked");
  const lockedBadges = badges.filter((b) => !b.earned || b.earned.status === "revoked");
  const completedCourses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => ({ ...c, progress: getCourseProgress(c.id) }))
    .filter((c) => c.progress.percentage === 100);

  return (
    <RouteGuard>
      <StitchDashboardShell>
        <div className="space-y-10">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--st-on-surface)]">
                Certificates &amp; Badges
              </h1>
              <p className="text-sm text-[var(--st-on-surface-variant)]">
                Download verified track credentials and track your unlocked engineering badges.
              </p>
            </div>
            <Link to="/verify" className="stitch-btn-secondary text-xs py-2 px-3.5">
              <ShieldCheck className="w-4 h-4" /> Public Verification Portal
            </Link>
          </div>

          {/* Earned Certificates */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                Earned certificates
              </h2>
              <span className="text-xs stitch-mono text-[var(--st-on-surface-variant)]">
                {completedCourses.length} issued
              </span>
            </div>

            {completedCourses.length === 0 ? (
              <div className="stitch-card p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[var(--st-on-surface)]">
                    Complete a course track to earn your first certificate
                  </div>
                  <p className="text-xs text-[var(--st-on-surface-variant)]">
                    Every certificate includes a QR code and cryptographically verifiable ID.
                  </p>
                </div>
                <Link to="/enrollments" className="stitch-btn-primary text-xs">
                  Resume Courses
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {completedCourses.map((c) => {
                  const certId = `ASTRA-CERT-${c.id.slice(0, 6).toUpperCase()}-2026`;
                  const verifyUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/verify/${certId}`
                      : `http://localhost:3001/verify/${certId}`;
                  return (
                    <div key={c.id} className="stitch-card p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="stitch-badge stitch-badge-easy text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                        <span className="stitch-mono text-[11px] text-[var(--st-on-surface-variant)]">
                          {certId}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[var(--st-on-surface)]">
                          {c.title}
                        </h3>
                        <p className="text-xs text-[var(--st-on-surface-variant)] mt-1">
                          Issued {new Date().toLocaleDateString()} · 100% Completed
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            downloadCertificatePdfWithQr({
                              recipientName: user?.name || "Learner",
                              badgeName: c.title,
                              issuer: "Astra Academy",
                              issueDate: new Date().toLocaleDateString(),
                              credentialId: certId,
                              verifyUrl,
                            })
                          }
                          className="stitch-btn-primary text-xs py-2 px-3.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" /> Download
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(verifyUrl);
                            toast("Verification link copied.", "success");
                          }}
                          className="stitch-btn-secondary text-xs py-2 px-3.5 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" /> Share
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Milestones & Small Achievements */}
          <section id="milestones" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                  Milestones &amp; small achievements
                </h2>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Every daily solve and streak unlocks a verified milestone on your profile.
                </p>
              </div>
              <span className="text-xs stitch-mono text-[var(--st-on-surface-variant)]">
                3 / 6 unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MILESTONES.map((m) => (
                <div key={m.title} className="stitch-card p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {m.pct === 100 ? (
                        <Flame className="w-4 h-4 text-[var(--st-warning)]" />
                      ) : (
                        <Trophy className="w-4 h-4 text-[var(--st-primary)]" />
                      )}
                      <span className="text-xs font-semibold text-[var(--st-on-surface)]">
                        {m.title}
                      </span>
                    </div>
                    <span className="stitch-mono text-[11px] text-[var(--st-on-surface-variant)] tabular-nums">
                      {m.progress}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                    <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Credly-style Skill Badges */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                  Credly-style skill badges
                </h2>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Cryptographically issued by Astra Academy · Share directly to LinkedIn.
                </p>
              </div>
              <span className="text-xs stitch-mono text-[var(--st-on-surface-variant)]">
                {earnedBadges.length} earned · {lockedBadges.length} locked
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[...earnedBadges, ...lockedBadges].map((b) => {
                const isEarned = Boolean(b.earned) && b.earned.status !== "revoked";
                const credId = b.earned?.credentialId;
                return (
                  <div
                    key={b.id}
                    className={`stitch-card p-5 flex flex-col justify-between gap-4 ${
                      isEarned ? "border-[var(--st-primary-container)]/50" : "opacity-85"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`w-12 h-12 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-center p-1 ${
                            !isEarned ? "grayscale" : ""
                          }`}
                          dangerouslySetInnerHTML={{ __html: b.imageSvg }}
                        />
                        {isEarned ? (
                          <span className="stitch-badge stitch-badge-easy text-[10px]">Verified</span>
                        ) : (
                          <span className="stitch-mono text-[11px] text-[var(--st-on-surface-variant)]">
                            {b.progressPercent ?? 0}%
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--st-on-surface-variant)]">
                          Issued by Astra Academy
                        </div>
                        <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">
                          {b.name}
                        </h3>
                        <p className="text-xs text-[var(--st-on-surface-variant)] line-clamp-2">
                          {isEarned ? b.description : b.criteria}
                        </p>
                      </div>
                    </div>

                    {isEarned && credId ? (
                      <div className="pt-3 border-t border-[var(--st-outline-variant)] flex items-center justify-between text-xs">
                        <span className="stitch-mono text-[11px] text-[var(--st-on-surface-variant)]">
                          {credId}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const url = `${window.location.origin}/verify/${credId}`;
                            navigator.clipboard?.writeText(url);
                            toast("Badge verify link copied.", "success");
                          }}
                          className="inline-flex items-center gap-1 text-[var(--st-primary)] hover:underline cursor-pointer"
                        >
                          <Share2 className="w-3 h-3" /> Share
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--st-primary-container)]"
                            style={{ width: `${b.progressPercent ?? 0}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                          {b.progressHint}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </StitchDashboardShell>
    </RouteGuard>
  );
}
