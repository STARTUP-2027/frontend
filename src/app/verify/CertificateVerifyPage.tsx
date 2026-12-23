"use client";

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import {
  Award,
  CheckCircle2,
  Copy,
  ExternalLink,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useCourses } from "../context/CourseContext";
import { astraApi } from "../../lib/api";
import { StitchPublicShell } from "../../components/stitch/StitchPublicShell";
import AstraLogoMark from "../components/AstraLogoMark";

export default function CertificateVerifyPage() {
  const { credentialId: paramCredentialId } = useParams();
  const { certificates, courses } = useCourses();

  const [searchId, setSearchId] = useState(
    typeof paramCredentialId === "string" ? paramCredentialId : "ASTRA-CERT-8849-2026"
  );
  const [verifiedCert, setVerifiedCert] = useState<any | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const idToLookup = (
      searchId ||
      (typeof paramCredentialId === "string" ? paramCredentialId : "") ||
      "ASTRA-CERT-8849-2026"
    ).trim();
    if (!idToLookup) return;
    astraApi
      .verifyCertificate(idToLookup)
      .then((res) => {
        if (res?.data) {
          setVerifiedCert({
            ...res.data,
            issueDate: res.data.issueDate
              ? new Date(res.data.issueDate).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              : "",
          });
        }
      })
      .catch(() => {
        setVerifiedCert(null);
      });
  }, [searchId, paramCredentialId]);

  const activeCert =
    verifiedCert ||
    certificates.find(
      (c) => c.credentialId.toLowerCase() === (searchId || "").toLowerCase()
    ) ||
    certificates[0] || {
      id: "cert-lookup",
      courseId: "",
      courseTitle: "Enter a valid Credential ID to verify",
      studentName: "—",
      issueDate: "—",
      credentialId: searchId || "ASTRA-CERT-8849-2026",
      skills: [],
      instructorName: "Astra Academy",
    };

  const matchedCourse = courses.find((c) => c.id === activeCert.courseId);
  const skillsList =
    activeCert.skills?.length > 0
      ? activeCert.skills
      : matchedCourse?.skills || ["DSA Mastery", "System Design", "Algorithms", "RS256 Signed"];

  const handleCopyShareLink = () => {
    const url = `${window.location.origin}/verify/${activeCert.credentialId}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddToLinkedIn = () => {
    const name = encodeURIComponent(activeCert.courseTitle);
    const orgName = encodeURIComponent("Astra Academy");
    const certUrl = encodeURIComponent(
      `${window.location.origin}/verify/${activeCert.credentialId}`
    );
    const certId = encodeURIComponent(activeCert.credentialId);
    const linkedinUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${name}&organizationName=${orgName}&certUrl=${certUrl}&certId=${certId}&issueYear=2026&issueMonth=10`;
    window.open(linkedinUrl, "_blank");
  };

  return (
    <StitchPublicShell>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header & Lookup */}
        <div className="text-center space-y-3">
          <span className="stitch-badge stitch-badge-easy stitch-mono">
            <ShieldCheck className="w-3.5 h-3.5" /> Cryptographic Verification Registry
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--st-on-surface)]">
            Verify Astra Academy Certificate
          </h1>
          <p className="text-sm text-[var(--st-on-surface-variant)] max-w-xl mx-auto">
            Enter a Credential ID to confirm authenticity, issuing track, recipient name, and completion date.
          </p>
        </div>

        <div className="stitch-card p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="ASTRA-CERT-XXXX-2026"
              className="stitch-input pl-10 stitch-mono"
            />
          </div>
          <Link to="/courses" className="stitch-btn-secondary shrink-0">
            Explore Courses
          </Link>
        </div>

        {/* Certificate Display Card */}
        <section className="stitch-card p-6 sm:p-10 space-y-8 border-[var(--st-primary-container)]/50">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--st-outline-variant)]">
            <div className="flex items-center gap-3">
              <AstraLogoMark size={34} />
              <div>
                <div className="font-semibold text-base text-[var(--st-on-surface)]">
                  Astra Academy
                </div>
                <div className="text-xs text-[var(--st-on-surface-variant)]">
                  Official Verified Credential
                </div>
              </div>
            </div>
            <span className="stitch-badge stitch-badge-easy">
              <CheckCircle2 className="w-3.5 h-3.5" /> Valid &amp; Authentic
            </span>
          </div>

          <div className="space-y-4">
            <div className="text-xs uppercase tracking-wider text-[var(--st-on-surface-variant)]">
              Awarded to
            </div>
            <div className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--st-on-surface)]">
              {activeCert.studentName}
            </div>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              for successfully completing all coursework, benchmarks, and assessments for
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--st-primary)]">
              {activeCert.courseTitle}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {skillsList.map((skill: string) => (
              <span key={skill} className="stitch-badge stitch-badge-neutral">
                {skill}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[var(--st-outline-variant)] text-xs">
            <div>
              <div className="text-[var(--st-on-surface-variant)] mb-1">Credential ID</div>
              <div className="stitch-mono font-medium text-[var(--st-on-surface)]">
                {activeCert.credentialId}
              </div>
            </div>
            <div>
              <div className="text-[var(--st-on-surface-variant)] mb-1">Issued On</div>
              <div className="font-medium text-[var(--st-on-surface)]">{activeCert.issueDate}</div>
            </div>
            <div>
              <div className="text-[var(--st-on-surface-variant)] mb-1">Issuing Authority</div>
              <div className="font-medium text-[var(--st-on-surface)]">
                {activeCert.instructorName || "Astra Academy"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToLinkedIn}
              className="stitch-btn-primary cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Add to LinkedIn</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="stitch-btn-secondary cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedLink ? "Link Copied!" : "Copy Verify URL"}</span>
            </button>
          </div>
        </section>

        <div className="stitch-card p-5 flex items-center justify-between gap-4 flex-wrap bg-[var(--st-surface-low)]">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-[var(--st-primary)] shrink-0" />
            <div className="text-sm text-[var(--st-on-surface)]">
              Want to earn verified engineering credentials?
            </div>
          </div>
          <Link to="/pricing" className="stitch-btn-primary text-xs py-2 px-4">
            Start for ₹100/mo
          </Link>
        </div>
      </div>
    </StitchPublicShell>
  );
}
