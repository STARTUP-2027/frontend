"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, Copy, Download, ExternalLink, FileJson, Share2, ShieldAlert } from "lucide-react";
import { astraApi } from "../../../src/lib/api";
import { SiteFooter, SiteNav } from "../../../src/App";
import { Badge, Button, useToast } from "../../../src/components/ui";
import {
  buildLinkedInAddUrl,
  buildLinkedInShareUrl,
  downloadBadgePng,
  downloadCertificatePdfWithQr,
} from "../../../src/lib/credentials";

export default function VerifyCredentialClient({ credentialId }: { credentialId: string }) {
  const { toast } = useToast();
  const [cred, setCred] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    astraApi
      .getCredentialPublic(credentialId)
      .then((res) => {
        if (res?.success && res?.data) {
          setCred(res.data);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [credentialId]);

  const verifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/verify/${credentialId}`
      : `http://localhost:3001/verify/${credentialId}`;

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <SiteNav />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-28 pb-20">
          <div className="astra-card p-10 h-72 animate-pulse" />
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (notFound || !cred) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <SiteNav />
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-28 pb-20 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-[var(--danger)] mx-auto" />
          <h1 className="text-2xl font-bold">Credential Not Found</h1>
          <p className="text-sm text-[var(--muted)]">
            No active or revoked credential matches <code className="font-mono">{credentialId}</code>.
          </p>
          <Link to="/verify">
            <Button size="sm">Search Another Credential</Button>
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const isRevoked = cred.status === "revoked";
  const formattedIssue = cred.issuedAt
    ? new Date(cred.issuedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "—";
  const formattedExpiry = cred.expiresAt
    ? new Date(cred.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "Does not expire";

  const linkedInAddUrl = buildLinkedInAddUrl({
    badgeName: cred.badgeName,
    issueDate: cred.issuedAt,
    credentialId: cred.credentialId,
    verifyUrl,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-24 pb-20 space-y-6">
        <div className="astra-card p-6 sm:p-8 space-y-6">
          {/* Status Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              {isRevoked ? (
                <Badge variant="danger">
                  <ShieldAlert className="w-3.5 h-3.5" /> Revoked
                </Badge>
              ) : (
                <Badge variant="success">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified Credential
                </Badge>
              )}
              <span className="text-xs font-mono text-[var(--muted)]">{cred.credentialId}</span>
            </div>
            <span className="text-xs font-semibold text-[var(--muted)]">Issued by {cred.issuer || "Astra Academy"}</span>
          </div>

          {/* Main Badge + Recipient Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {cred.imageSvg && (
              <div
                className="w-28 h-28 rounded-2xl bg-[var(--elevated)] border border-[var(--border)] flex items-center justify-center shrink-0 p-2"
                dangerouslySetInnerHTML={{ __html: cred.imageSvg }}
              />
            )}

            <div className="space-y-2 flex-1 min-w-0">
              <div className="text-xs font-semibold text-[var(--primary)] uppercase tracking-wider">
                {cred.level || "Verified Credential"}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">{cred.badgeName}</h1>
              <p className="text-sm text-[var(--muted)]">
                Awarded to <strong className="text-[var(--text)]">{cred.recipientName}</strong>
              </p>
              <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)] pt-1">
                <span>Issued: <strong className="text-[var(--text)]">{formattedIssue}</strong></span>
                <span>Expires: <strong className="text-[var(--text)]">{formattedExpiry}</strong></span>
              </div>
            </div>
          </div>

          {/* Criteria & Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Earning Criteria</div>
              <p className="text-xs text-[var(--text)] leading-relaxed">{cred.criteria || cred.description}</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Verified Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {(Array.isArray(cred.skillTags) ? cred.skillTags : []).map((s: string) => (
                  <Badge key={s} variant="neutral">{s}</Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!isRevoked && (
            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[var(--border)]">
              <a href={linkedInAddUrl} target="_blank" rel="noreferrer">
                <Button size="sm" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                  Add to LinkedIn
                </Button>
              </a>

              <a href={buildLinkedInShareUrl(verifyUrl)} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm" leftIcon={<Share2 className="w-3.5 h-3.5" />}>
                  Share on LinkedIn
                </Button>
              </a>

              <Button
                variant="outline"
                size="sm"
                leftIcon={<Copy className="w-3.5 h-3.5" />}
                onClick={() => {
                  navigator.clipboard?.writeText(verifyUrl);
                  toast("Verification link copied.", "success");
                }}
              >
                Copy Link
              </Button>

              {cred.imageSvg && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() => downloadBadgePng(cred.imageSvg, cred.credentialId)}
                >
                  Badge PNG
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() =>
                  downloadCertificatePdfWithQr({
                    recipientName: cred.recipientName,
                    badgeName: cred.badgeName,
                    issuer: cred.issuer || "Astra Academy",
                    issueDate: formattedIssue,
                    credentialId: cred.credentialId,
                    verifyUrl,
                  })
                }
              >
                Certificate PDF (QR)
              </Button>

              <a
                href={`${apiBase}/credentials/${cred.credentialId}/openbadge.json`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="ghost" size="sm" leftIcon={<FileJson className="w-3.5 h-3.5" />}>
                  Open Badges 3.0 JSON
                </Button>
              </a>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
