"use client";

import { useState } from "react";
import { useNavigate } from "react-router";
import { Laptop, ShieldCheck, Trash2 } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import RouteGuard from "../../src/components/RouteGuard";
import { AppShell } from "../../src/components/shell/AppShell";
import { Badge, Button, Input, Modal, PageHeader, useToast } from "../../src/components/ui";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState(user?.email || "");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <RouteGuard>
      <AppShell>
        <PageHeader
          title="Account & Security"
          description="Manage your login email, two-factor authentication, active sessions, and account deletion."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Account Email */}
          <section className="astra-card p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text)]">Account Email</h2>
            <Input
              label="Primary Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => toast("Email verification sent for address update.", "info")}
            >
              Update Email
            </Button>
          </section>

          {/* 2FA */}
          <section className="astra-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
                <h2 className="text-base font-bold text-[var(--text)]">Two-Factor Authentication (2FA)</h2>
              </div>
              <Badge variant={twoFactorEnabled ? "success" : "neutral"}>
                {twoFactorEnabled ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Add an extra verification step using an authenticator app when signing in.
            </p>
            <Button
              size="sm"
              variant={twoFactorEnabled ? "outline" : "primary"}
              onClick={() => {
                const next = !twoFactorEnabled;
                setTwoFactorEnabled(next);
                toast(next ? "2FA enabled for your account." : "2FA disabled.", "info");
              }}
            >
              {twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
            </Button>
          </section>

          {/* Active Sessions */}
          <section className="astra-card p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text)]">Active Sessions</h2>
            <div className="p-3.5 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Laptop className="w-4 h-4 text-[var(--primary)]" />
                <div>
                  <div className="text-xs font-bold text-[var(--text)]">Current Browser Session</div>
                  <div className="text-[11px] text-[var(--muted)]">Windows · Active now</div>
                </div>
              </div>
              <Badge variant="success">Current</Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await logout();
                navigate("/signin");
              }}
            >
              Sign Out All Sessions
            </Button>
          </section>

          {/* Danger Zone: Delete Account */}
          <section className="astra-card p-6 space-y-4 border-[var(--danger)]/40">
            <div className="flex items-center gap-2 text-[var(--danger)]">
              <Trash2 className="w-4 h-4" />
              <h2 className="text-base font-bold">Delete Account</h2>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Permanently delete your account, progress, notes, and earned credentials. This cannot be undone.
            </p>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
              Delete My Account
            </Button>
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
      </AppShell>
    </RouteGuard>
  );
}
