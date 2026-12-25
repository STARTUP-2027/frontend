"use client";

import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Copy, Download, Upload } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import RouteGuard from "../../src/components/RouteGuard";
import { StitchDashboardShell } from "../../src/components/stitch/StitchDashboardShell";
import { Modal, useToast } from "../../src/components/ui";

const BILLING_ROWS = [
  { date: "Jan 10, 2026", desc: "Astra Academy All-Access — Monthly", amount: "₹100", status: "Paid" },
  { date: "Dec 10, 2025", desc: "Astra Academy All-Access — Monthly", amount: "₹100", status: "Paid" },
  { date: "Nov 10, 2025", desc: "Astra Academy All-Access — Monthly", amount: "₹100", status: "Paid" },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || "Alex Morgan");
  const [username, setUsername] = useState("alexmorgan");
  const [email, setEmail] = useState(user?.email || "student@astra.edu");
  const [roleLocation, setRoleLocation] = useState(user?.title || "Full-Stack Engineer · Bangalore");
  const [publicProfile, setPublicProfile] = useState(true);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  const profileUrl = `https://astra.academy/u/${username || "learner"}`;

  return (
    <RouteGuard>
      <StitchDashboardShell>
        <div className="max-w-4xl space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--st-on-surface)]">
              Account Settings
            </h1>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              Manage your developer profile, password, public showcase visibility, and invoices.
            </p>
          </div>

          {/* Profile */}
          <section className="stitch-card p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">Profile</h2>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Your name and handle appear on earned certificates and leaderboards.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[var(--st-primary-container)] text-white font-semibold flex items-center justify-center shrink-0">
                {user?.avatar || "AM"}
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => toast("Photo upload ready.", "info")}
                  className="stitch-btn-secondary text-xs py-1.5 px-3 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Change Photo
                </button>
                <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                  JPG or PNG up to 2 MB.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Full name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="stitch-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Username</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="stitch-input stitch-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="stitch-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Role &amp; location</label>
                <input
                  value={roleLocation}
                  onChange={(e) => setRoleLocation(e.target.value)}
                  className="stitch-input"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => toast("Profile saved.", "success")}
                className="stitch-btn-primary text-xs py-2 px-4 cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </section>

          {/* Public Profile */}
          <section className="stitch-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                    Public profile
                  </h2>
                  <span className={`stitch-badge text-[10px] ${publicProfile ? "stitch-badge-easy" : "stitch-badge-neutral"}`}>
                    {publicProfile ? "Public" : "Private"}
                  </span>
                </div>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Allow recruiters and peers to view your solved count, streak, and verified certificates.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={publicProfile}
                onClick={() => setPublicProfile((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                  publicProfile ? "bg-[var(--st-primary-container)]" : "bg-[var(--st-surface-high)]"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    publicProfile ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)]">
              <span className="text-xs stitch-mono text-[var(--st-on-surface-variant)] truncate">
                {profileUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(profileUrl);
                  toast("Profile link copied.", "success");
                }}
                className="stitch-btn-secondary text-xs py-1.5 px-3 shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Profile Link
              </button>
            </div>
          </section>

          {/* Password */}
          <section className="stitch-card p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">Password</h2>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Update your password regularly to keep your account secure.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Current password</label>
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="••••••••••"
                  className="stitch-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">New password</label>
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="stitch-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Confirm password</label>
                <input
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Repeat new password"
                  className="stitch-input"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => toast("Password updated.", "success")}
                className="stitch-btn-secondary text-xs py-2 px-4 cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </section>

          {/* Billing History */}
          <section className="stitch-card overflow-hidden">
            <div className="p-6 flex items-center justify-between gap-4 border-b border-[var(--st-outline-variant)]">
              <div>
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">Billing history</h2>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Astra Academy Subscription · ₹100/mo · Next charge Jan 10, 2027
                </p>
              </div>
              <Link to="/pricing" className="stitch-btn-secondary text-xs py-2 px-3.5">
                Manage Plan
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3 px-6 font-medium">Date</th>
                    <th className="py-3 px-6 font-medium">Description</th>
                    <th className="py-3 px-6 font-medium">Amount</th>
                    <th className="py-3 px-6 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {BILLING_ROWS.map((r) => (
                    <tr key={r.date}>
                      <td className="py-3.5 px-6 tabular-nums text-[var(--st-on-surface-variant)]">
                        {r.date}
                      </td>
                      <td className="py-3.5 px-6 text-[var(--st-on-surface)]">{r.desc}</td>
                      <td className="py-3.5 px-6 tabular-nums font-medium text-[var(--st-on-surface)]">
                        {r.amount}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="stitch-badge stitch-badge-easy text-[10px]">{r.status}</span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => toast("Downloading GST invoice PDF...", "info")}
                          className="inline-flex items-center gap-1 text-[var(--st-primary)] hover:underline cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Delete Account */}
          <section className="stitch-card p-6 border-[var(--st-hard)]/40 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--st-hard)]">Delete account</h2>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Permanently remove your profile, submissions, and earned certificates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="px-4 py-2 rounded-lg bg-[var(--st-hard-container)] text-[var(--st-on-hard-container)] text-xs font-medium cursor-pointer"
            >
              Delete Account
            </button>
          </section>
        </div>

        <Modal
          open={deleteOpen}
          title="Delete your account?"
          description="All course progress, notes, and credentials will be permanently removed."
          confirmLabel="Delete Account"
          danger
          onClose={() => setDeleteOpen(false)}
          onConfirm={async () => {
            setDeleteOpen(false);
            toast("Account deletion scheduled.", "info");
            await logout();
            navigate("/");
          }}
        />
      </StitchDashboardShell>
    </RouteGuard>
  );
}
