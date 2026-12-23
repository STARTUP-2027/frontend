"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Award, Copy, Download, ExternalLink, Lock } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import { useCourses } from "../../src/app/context/CourseContext";
import { astraApi } from "../../src/lib/api";
import RouteGuard from "../../src/components/RouteGuard";
import { StitchDashboardShell } from "../../src/components/stitch/StitchDashboardShell";
import { useToast } from "../../src/components/ui";
import {
  buildLinkedInAddUrl,
  downloadBadgePng,
  downloadCertificatePdfWithQr,
} from "../../src/lib/credentials";

export default function BadgesAndCertificatesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { courses, enrolledCourseIds, getCourseProgress } = useCourses();
  const [badges, setBadges] = useState<any[]>([]);
  const [publicShare, setPublicShare] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    astraApi
      .getBadgesCatalog()
      .then((res) => {
        if (Array.isArray(res?.data)) setBadges(res.data);
        if (typeof res?.publicBadgesEnabled === "boolean") {
          setPublicShare(res.publicBadgesEnabled);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.id]);

  const earnedBadges = badges.filter((b) => Boolean(b.earned) && b.earned.status !== "revoked");
  const lockedBadges = badges.filter((b) => !b.earned || b.earned.status === "revoked");

  const completedCourses = courses
    .filter((c) => enrolledCourseIds.includes(c.id))
    .map((c) => ({ ...c, progress: getCourseProgress(c.id) }))
    .filter((c) => c.progress.percentage === 100);

  const handleTogglePublic = async (next: boolean) => {
    setPublicShare(next);
    try {
      await astraApi.setPublicBadgesEnabled(next);
      toast(next ? "Public credential profile enabled." : "Public credential profile hidden.", "info");
    } catch {
      toast("Could not update visibility setting.", "error");
    }
  };

  return (
    <RouteGuard>
      <StitchDashboardShell
        title="Certificates & Badges"
        subtitle="Verifiable Open Badges 3.0 credentials ready for LinkedIn."
        action={
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={publicShare}
              onChange={(e) => handleTogglePublic(e.target.checked)}
              className="w-3.5 h-3.5 accent-[var(--st-primary-container)]"
            />
            <span>Public profile</span>
          </label>
        }
      >
        <div className="space-y-8">
          {/* Earned Section */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
              Earned Credentials ({earnedBadges.length + completedCourses.length})
            </h2>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="stitch-card p-5 h-44 animate-pulse" />
                ))}
              </div>
            ) : earnedBadges.length === 0 && completedCourses.length === 0 ? (
              <div className="stitch-card p-10 text-center space-y-2">
                <Award className="w-7 h-7 mx-auto text-[var(--st-primary)]" />
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">
                  No earned badges yet
                </h3>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Complete courses or solve DSA problems to unlock your first verified credential.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {earnedBadges.map((b) => {
                  const credId = b.earned.credentialId;
                  const verifyUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/verify/${credId}`
                      : `http://localhost:3001/verify/${credId}`;
                  const linkedInUrl = buildLinkedInAddUrl({
                    badgeName: b.name,
                    issueDate: b.earned.issuedAt,
                    credentialId: credId,
                    verifyUrl,
                  });

                  return (
                    <div key={b.id} className="stitch-card p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div
                          className="w-16 h-16 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-center shrink-0 p-1"
                          dangerouslySetInnerHTML={{ __html: b.imageSvg }}
                        />
                        <div className="min-w-0 space-y-1">
                          <span className="stitch-badge stitch-badge-easy text-[10px]">Verified</span>
                          <h3 className="text-sm font-semibold text-[var(--st-on-surface)] truncate">
                            {b.name}
                          </h3>
                          <p className="text-xs text-[var(--st-on-surface-variant)] line-clamp-2">
                            {b.description}
                          </p>
                          <div className="text-[11px] stitch-mono text-[var(--st-on-surface-variant)]">
                            {credId}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--st-outline-variant)]">
                        <a href={linkedInUrl} target="_blank" rel="noreferrer" className="stitch-btn-primary text-xs py-1.5 px-3">
                          <ExternalLink className="w-3 h-3" /> LinkedIn
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadBadgePng(b.imageSvg, credId)}
                          className="stitch-btn-secondary text-xs py-1.5 px-2.5 cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> PNG
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadCertificatePdfWithQr({
                              recipientName: user?.name || "Learner",
                              badgeName: b.name,
                              issuer: b.issuer || "Astra Academy",
                              issueDate: new Date(b.earned.issuedAt).toLocaleDateString(),
                              credentialId: credId,
                              verifyUrl,
                            })
                          }
                          className="stitch-btn-secondary text-xs py-1.5 px-2.5 cursor-pointer"
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(verifyUrl);
                            toast("Verify link copied.", "success");
                          }}
                          className="stitch-btn-secondary text-xs py-1.5 px-2 cursor-pointer"
                          aria-label="Copy verify link"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <Link to={`/verify/${credId}`} className="text-xs text-[var(--st-primary)] hover:underline ml-auto">
                          Verify
                        </Link>
                      </div>
                    </div>
                  );
                })}

                {completedCourses.map((c) => {
                  const certId = `ASTRA-CERT-${c.id.slice(0, 6).toUpperCase()}-2026`;
                  const verifyUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/verify/${certId}`
                      : `http://localhost:3001/verify/${certId}`;
                  const linkedInUrl = buildLinkedInAddUrl({
                    badgeName: c.title,
                    credentialId: certId,
                    verifyUrl,
                  });

                  return (
                    <div key={c.id} className="stitch-card p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="stitch-badge stitch-badge-primary text-[10px]">Course Certificate</span>
                        <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">{c.title}</h3>
                        <p className="text-xs text-[var(--st-on-surface-variant)]">
                          100% completed · {c.instructor.name}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--st-outline-variant)]">
                        <a href={linkedInUrl} target="_blank" rel="noreferrer" className="stitch-btn-primary text-xs py-1.5 px-3">
                          <ExternalLink className="w-3 h-3" /> LinkedIn
                        </a>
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
                          className="stitch-btn-secondary text-xs py-1.5 px-2.5 cursor-pointer"
                        >
                          PDF (QR)
                        </button>
                        <Link to={`/verify/${certId}`} className="text-xs text-[var(--st-primary)] hover:underline ml-auto">
                          Verify
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Locked Badges */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
              Locked Badges ({lockedBadges.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {lockedBadges.map((b) => (
                <div key={b.id} className="stitch-card p-4 space-y-3 opacity-90">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-12 h-12 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-center shrink-0 p-1 grayscale"
                      dangerouslySetInnerHTML={{ __html: b.imageSvg }}
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--st-on-surface-variant)]">
                        <Lock className="w-3 h-3" /> {b.level}
                      </div>
                      <h3 className="text-sm font-semibold text-[var(--st-on-surface)] truncate">
                        {b.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--st-on-surface-variant)] line-clamp-2">
                    {b.criteria}
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[var(--st-on-surface-variant)] tabular-nums">
                      <span>{b.progressHint}</span>
                      <span>{b.progressPercent ?? 0}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--st-primary-container)]"
                        style={{ width: `${b.progressPercent ?? 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </StitchDashboardShell>
    </RouteGuard>
  );
}
