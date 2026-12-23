"use client";

import { useState } from "react";
import { useNavigate } from "react-router";
import { CreditCard, Laptop, ShieldCheck, Trash2, User } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import RouteGuard from "../../src/components/RouteGuard";
import { StitchDashboardShell } from "../../src/components/stitch/StitchDashboardShell";
import { Modal, useToast } from "../../src/components/ui";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <RouteGuard>
      <StitchDashboardShell
        title="Settings"
        subtitle="Manage your profile, subscription, security, and sessions."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile */}
          <section className="stitch-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[var(--st-primary)]" />
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">Profile Details</h2>
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="stitch-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="stitch-input"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => toast("Profile changes saved.", "success")}
              className="stitch-btn-primary text-xs py-2 px-4 cursor-pointer"
            >
              Save Changes
            </button>
          </section>

          {/* Subscription */}
          <section className="stitch-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[var(--st-primary)]" />
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">Subscription</h2>
              </div>
              <span className="stitch-badge stitch-badge-primary stitch-mono">₹100 / mo</span>
            </div>
            <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
              Astra Academy offers one flat All-Access subscription covering every course, DSA problem, visualizer, and verified certificate. GST invoices included.
            </p>
            <div className="p-3.5 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-between text-xs">
              <span className="text-[var(--st-on-surface-variant)]">Current status</span>
              <span className="font-semibold text-[var(--st-on-surface)] capitalize">
                {user?.subscriptionTier && user.subscriptionTier !== "free" ? "Active (All-Access)" : "Free"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate("/pricing")}
              className="stitch-btn-secondary text-xs py-2 px-4 cursor-pointer"
            >
              Manage Subscription
            </button>
          </section>

          {/* Security / 2FA */}
          <section className="stitch-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--st-primary)]" />
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                  Two-Factor Authentication
                </h2>
              </div>
              <span className={`stitch-badge ${twoFactorEnabled ? "stitch-badge-easy" : "stitch-badge-neutral"}`}>
                {twoFactorEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>
            <p className="text-xs text-[var(--st-on-surface-variant)]">
              Add an extra verification step using an authenticator app when signing in.
            </p>
            <button
              type="button"
              onClick={() => {
                const next = !twoFactorEnabled;
                setTwoFactorEnabled(next);
                toast(next ? "2FA enabled." : "2FA disabled.", "info");
              }}
              className={`${twoFactorEnabled ? "stitch-btn-secondary" : "stitch-btn-primary"} text-xs py-2 px-4 cursor-pointer`}
            >
              {twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
            </button>
          </section>

          {/* Active Sessions */}
          <section className="stitch-card p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--st-on-surface)]">Active Sessions</h2>
            <div className="p-3.5 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Laptop className="w-4 h-4 text-[var(--st-primary)]" />
                <div>
                  <div className="text-xs font-semibold text-[var(--st-on-surface)]">
                    Current Browser Session
                  </div>
                  <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                    Windows · Active now
                  </div>
                </div>
              </div>
              <span className="stitch-badge stitch-badge-easy">Current</span>
            </div>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/signin");
              }}
              className="stitch-btn-secondary text-xs py-2 px-4 cursor-pointer"
            >
              Sign Out All Sessions
            </button>
          </section>

          {/* Danger Zone */}
          <section className="stitch-card p-6 space-y-4 border-[var(--st-hard)]/40 lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[var(--st-hard)]">
                  <Trash2 className="w-4 h-4" />
                  <h2 className="text-base font-semibold">Delete Account</h2>
                </div>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Permanently delete your account, progress, notes, and earned credentials. This cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="px-4 py-2 rounded-lg bg-[var(--st-hard-container)] text-[var(--st-on-hard-container)] text-xs font-medium cursor-pointer shrink-0"
              >
                Delete My Account
              </button>
            </div>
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
