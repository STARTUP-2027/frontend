"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Award, Copy, Download, ExternalLink, Lock } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import { useCourses } from "../../src/app/context/CourseContext";
import { astraApi } from "../../src/lib/api";
import RouteGuard from "../../src/components/RouteGuard";
import { AppShell } from "../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, PageHeader, useToast } from "../../src/components/ui";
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
      <AppShell>
        <PageHeader
          title="Certificates & Badges"
          description="Earn verifiable Open Badges 3.0 credentials and add them directly to LinkedIn."
          action={
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={publicShare}
                onChange={(e) => handleTogglePublic(e.target.checked)}
                className="w-4 h-4 accent-[var(--primary)]"
              />
              <span>Public profile shareable</span>
            </label>
          }
        />

        {/* Earned Badges */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">
            Earned Credentials ({earnedBadges.length + completedCourses.length})
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="astra-card p-5 h-44 animate-pulse" />
              ))}
            </div>
          ) : earnedBadges.length === 0 && completedCourses.length === 0 ? (
            <EmptyState
              icon={<Award className="w-5 h-5" />}
              title="No earned badges yet"
              description="Complete courses, maintain streaks, or solve DSA problems below to unlock your first verifiable badge."
            />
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
                  <div key={b.id} className="astra-card p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div
                        className="w-16 h-16 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex items-center justify-center shrink-0 p-1"
                        dangerouslySetInnerHTML={{ __html: b.imageSvg }}
                      />
                      <div className="min-w-0 space-y-1">
                        <Badge variant="success">Verified</Badge>
                        <h3 className="text-sm font-bold text-[var(--text)] truncate">{b.name}</h3>
                        <p className="text-xs text-[var(--muted)] line-clamp-2">{b.description}</p>
                        <div className="text-[11px] font-mono text-[var(--muted)]">{credId}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
                      <a href={linkedInUrl} target="_blank" rel="noreferrer">
                        <Button size="sm" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                          Add to LinkedIn
                        </Button>
                      </a>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadBadgePng(b.imageSvg, credId)}
                        leftIcon={<Download className="w-3.5 h-3.5" />}
                      >
                        PNG
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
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
                      >
                        PDF
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard?.writeText(verifyUrl);
                          toast("Verify link copied.", "success");
                        }}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Link to={`/verify/${credId}`}>
                        <Button variant="secondary" size="sm">Verify</Button>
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
                  <div key={c.id} className="astra-card p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <Badge variant="primary">Course Certificate</Badge>
                      <h3 className="text-sm font-bold text-[var(--text)]">{c.title}</h3>
                      <p className="text-xs text-[var(--muted)]">100% completed · Instructor: {c.instructor.name}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
                      <a href={linkedInUrl} target="_blank" rel="noreferrer">
                        <Button size="sm" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                          Add to LinkedIn
                        </Button>
                      </a>
                      <Button
                        variant="outline"
                        size="sm"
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
                      >
                        PDF (QR)
                      </Button>
                      <Link to={`/verify/${certId}`}>
                        <Button variant="secondary" size="sm">Verify</Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Locked Badges with Progress Hints */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text)]">
            Locked Badges ({lockedBadges.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {lockedBadges.map((b) => (
              <div key={b.id} className="astra-card p-4 space-y-3 opacity-90">
                <div className="flex items-start gap-3">
                  <div
                    className="w-14 h-14 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex items-center justify-center shrink-0 p-1 grayscale"
                    dangerouslySetInnerHTML={{ __html: b.imageSvg }}
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)]">
                      <Lock className="w-3 h-3" /> {b.level}
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text)] truncate">{b.name}</h3>
                  </div>
                </div>

                <p className="text-xs text-[var(--muted)] line-clamp-2">{b.criteria}</p>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[var(--muted)] tabular-nums">
                    <span>{b.progressHint}</span>
                    <span>{b.progressPercent ?? 0}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--primary)]"
                      style={{ width: `${b.progressPercent ?? 0}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </AppShell>
    </RouteGuard>
  );
}
