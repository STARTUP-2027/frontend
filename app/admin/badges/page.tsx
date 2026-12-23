"use client";

import { useState } from "react";
import { Link } from "react-router";
import { Award, ExternalLink, Search } from "lucide-react";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";

const ISSUED_CERTS = [
  { id: "ASTRA-CERT-8849-2026", recipient: "Ananya Verma", course: "DSA & Algorithms Core", issued: "Dec 18, 2026", status: "Valid" },
  { id: "ASTRA-CERT-7712-2026", recipient: "Rohan Mehta", course: "System Design Fundamentals", issued: "Dec 12, 2026", status: "Valid" },
  { id: "ASTRA-CERT-6401-2026", recipient: "Priya Nair", course: "Full-Stack React & Next.js", issued: "Nov 29, 2026", status: "Revoked" },
];

export default function AdminBadgesPage() {
  const [search, setSearch] = useState("");
  const filtered = ISSUED_CERTS.filter(
    (c) =>
      !search.trim() ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.recipient.toLowerCase().includes(search.toLowerCase()) ||
      c.course.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Certificates & Badges"
        subtitle="Audit, verify, and manage issued Astra Academy credentials."
      >
        <div className="space-y-5">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search credential ID, recipient, or course..."
              className="stitch-input pl-10"
            />
          </div>

          <div className="stitch-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3.5 px-5 font-medium">Credential ID</th>
                    <th className="py-3.5 px-5 font-medium">Recipient</th>
                    <th className="py-3.5 px-5 font-medium">Track</th>
                    <th className="py-3.5 px-5 font-medium">Issued</th>
                    <th className="py-3.5 px-5 font-medium">Status</th>
                    <th className="py-3.5 px-5 font-medium text-right">Verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {filtered.map((cert) => (
                    <tr key={cert.id}>
                      <td className="py-3.5 px-5 stitch-mono text-[var(--st-primary)]">
                        <span className="inline-flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5" /> {cert.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-medium text-[var(--st-on-surface)]">
                        {cert.recipient}
                      </td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)]">
                        {cert.course}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-[var(--st-on-surface-variant)]">
                        {cert.issued}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`stitch-badge text-[10px] ${
                            cert.status === "Valid" ? "stitch-badge-easy" : "stitch-badge-hard"
                          }`}
                        >
                          {cert.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          to={`/verify/${cert.id}`}
                          className="stitch-btn-secondary text-[11px] py-1 px-2.5"
                        >
                          <ExternalLink className="w-3 h-3" /> Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </StitchAdminShell>
    </RouteGuard>
  );
}
