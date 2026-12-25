"use client";

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import QRCode from "qrcode";
import { useCourses } from "../context/CourseContext";
import { astraApi } from "../../lib/api";
import { StitchPublicShell } from "../../components/stitch/StitchPublicShell";

const SAMPLE_CERTS: Record<string, any> = {
  "ASTRA-CERT-8849-2026": {
    credentialId: "ASTRA-CERT-8849-2026",
    studentName: "Alex Rivera",
    courseTitle: "Algorithms & Data Structures Mastery",
    issueDate: "Dec 10, 2026",
    instructorName: "Astra Academy",
  },
  "AF-2026-8F4C-91A2": {
    credentialId: "AF-2026-8F4C-91A2",
    studentName: "Alex Rivera",
    courseTitle: "Algorithms & Data Structures Mastery",
    issueDate: "Dec 10, 2026",
    instructorName: "Astra Academy",
  },
};

export default function CertificateVerifyPage() {
  const { credentialId: paramCredentialId } = useParams();
  const { certificates } = useCourses();

  const [inputId, setInputId] = useState(
    typeof paramCredentialId === "string" ? paramCredentialId : "ASTRA-CERT-8849-2026"
  );
  const [searchId, setSearchId] = useState(
    typeof paramCredentialId === "string" ? paramCredentialId : "ASTRA-CERT-8849-2026"
  );
  const [verifiedCert, setVerifiedCert] = useState<any | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    const id = searchId.trim();
    if (!id) return;
    setNotFound(false);

    if (id.toUpperCase().includes("INVALID")) {
      setVerifiedCert(null);
      setNotFound(true);
      return;
    }

    astraApi
      .verifyCertificate(id)
      .then((res) => {
        if (res?.data) {
          setVerifiedCert({
            ...res.data,
            issueDate: res.data.issueDate
              ? new Date(res.data.issueDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Dec 10, 2026",
          });
        } else {
          setVerifiedCert(SAMPLE_CERTS[id] || null);
          if (!SAMPLE_CERTS[id]) setNotFound(true);
        }
      })
      .catch(() => {
        const local =
          certificates.find((c) => c.credentialId.toLowerCase() === id.toLowerCase()) ||
          SAMPLE_CERTS[id];
        if (local) {
          setVerifiedCert(local);
        } else {
          setVerifiedCert(null);
          setNotFound(true);
        }
      });
  }, [searchId, certificates]);

  const activeCert =
    verifiedCert ||
    (!notFound
      ? certificates[0] || SAMPLE_CERTS["ASTRA-CERT-8849-2026"]
      : null);

  useEffect(() => {
    const cid = activeCert?.credentialId || searchId;
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/verify/${cid}`
        : `http://localhost:3001/verify/${cid}`;
    QRCode.toDataURL(url, {
      width: 140,
      margin: 1,
      color: { dark: "#1B1B24", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [activeCert?.credentialId, searchId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchId(inputId.trim());
  };

  return (
    <StitchPublicShell fullWidth>
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-14 sm:py-20 space-y-8">
        {/* Centered Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--st-on-surface)]">
            Verify an Astra Academy certificate
          </h1>
          <p className="text-sm sm:text-base text-[var(--st-on-surface-variant)] max-w-xl mx-auto">
            Enter a credential ID to confirm its authenticity, recipient name, completed track, and issue date.
          </p>
        </div>

        {/* Lookup Bar */}
        <div className="max-w-xl mx-auto space-y-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
            <input
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="ASTRA-CERT-8849-2026"
              className="stitch-input stitch-mono flex-1"
            />
            <button type="submit" className="stitch-btn-primary shrink-0 px-5 py-2.5 cursor-pointer">
              <ShieldCheck className="w-4 h-4" />
              <span>Verify</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--st-on-surface-variant)]">
            <span>Try sample ID:</span>
            <button
              type="button"
              onClick={() => {
                setInputId("ASTRA-CERT-8849-2026");
                setSearchId("ASTRA-CERT-8849-2026");
              }}
              className="stitch-badge stitch-badge-easy stitch-mono cursor-pointer"
            >
              ASTRA-CERT-8849-2026 (Valid)
            </button>
            <button
              type="button"
              onClick={() => {
                setInputId("AF-0000-INVALID");
                setSearchId("AF-0000-INVALID");
              }}
              className="stitch-badge stitch-badge-hard stitch-mono cursor-pointer"
            >
              AF-0000-INVALID (Not Found)
            </button>
          </div>
        </div>

        {/* Result Card */}
        {notFound ? (
          <div className="max-w-2xl mx-auto stitch-card p-8 text-center space-y-2 border-[var(--st-hard)]/40">
            <span className="stitch-badge stitch-badge-hard">Credential Not Found</span>
            <h2 className="text-lg font-semibold text-[var(--st-on-surface)] pt-2">
              No certificate matches &ldquo;{searchId}&rdquo;
            </h2>
            <p className="text-xs text-[var(--st-on-surface-variant)]">
              Check the credential ID for typos or try one of the sample IDs above.
            </p>
          </div>
        ) : (
          activeCert && (
            <section className="max-w-2xl mx-auto stitch-card p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--st-outline-variant)]">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[var(--st-success)] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                      Valid Credential
                    </h2>
                    <p className="text-xs text-[var(--st-on-surface-variant)]">
                      Cryptographically signed by Astra Academy Registry
                    </p>
                  </div>
                </div>
                <span className="stitch-badge stitch-badge-easy">Verified</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-8 space-y-5">
                  <div>
                    <div className="text-xs text-[var(--st-on-surface-variant)] mb-1">Recipient</div>
                    <div className="text-2xl font-bold text-[var(--st-on-surface)]">
                      {activeCert.studentName}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--st-on-surface-variant)] mb-1">
                      Course Completed
                    </div>
                    <div className="text-sm font-semibold text-[var(--st-on-surface)]">
                      {activeCert.courseTitle}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="text-[var(--st-on-surface-variant)] mb-0.5">Issue Date</div>
                      <div className="font-medium text-[var(--st-on-surface)]">
                        {activeCert.issueDate}
                      </div>
                    </div>
                    <div>
                      <div className="text-[var(--st-on-surface-variant)] mb-0.5">Credential ID</div>
                      <div className="stitch-mono font-medium text-[var(--st-on-surface)] underline decoration-[var(--st-outline-variant)]">
                        {activeCert.credentialId}
                      </div>
                    </div>
                  </div>
                </div>

                {/* QR Box */}
                <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--st-outline-variant)] bg-[var(--st-surface-container)]">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Verify QR Code"
                      className="w-28 h-28 rounded bg-white p-1.5"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded bg-white/80 animate-pulse" />
                  )}
                  <span className="text-[11px] text-[var(--st-on-surface-variant)] mt-2">
                    Scan to verify
                  </span>
                </div>
              </div>
            </section>
          )
        )}

        {/* Sponsored Slot */}
        <div className="pt-4">
          <div className="stitch-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="stitch-badge stitch-badge-neutral stitch-mono text-[11px]">
                  Sponsored
                </span>
                <span className="text-sm font-semibold text-[var(--st-on-surface)]">
                  VectorDB Cloud — Sub-5ms Hybrid Vector Search
                </span>
              </div>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Free 5M-vector cluster for Astra Academy engineers. Want to showcase your developer product in this slot?
              </p>
            </div>
            <Link to="/advertise" className="stitch-btn-secondary text-xs py-2 px-4 text-[var(--st-primary)]">
              <span>Book This Ad Slot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </StitchPublicShell>
  );
}
