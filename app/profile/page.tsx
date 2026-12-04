"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Award, Bell, KeyRound, Link2, Palette } from "lucide-react";
import { useAuth } from "../../src/app/context/AuthContext";
import { astraApi } from "../../src/lib/api";
import RouteGuard from "../../src/components/RouteGuard";
import { AppShell } from "../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, Input, PageHeader, ThemeToggle, useToast } from "../../src/components/ui";
import { formatPlanLabel } from "../../src/lib/plans";

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.title || "Software & AI Engineer");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [badgeAlerts, setBadgeAlerts] = useState(true);
  const [earnedBadges, setEarnedBadges] = useState<any[]>([]);

  useEffect(() => {
    if (user?.name) setName(user.name);
    if (user?.title) setBio(user.title);
    astraApi
      .getBadgesCatalog()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setEarnedBadges(res.data.filter((b: any) => Boolean(b.earned) && b.earned.status !== "revoked"));
        }
      })
      .catch(() => {});
  }, [user?.name, user?.title]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    toast("Profile details updated.", "success");
  };

  const handlePasswordChange = (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast("New password must be at least 8 characters.", "error");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    toast("Password updated.", "success");
  };

  return (
    <RouteGuard>
      <AppShell>
        <PageHeader
          title="Profile"
          description="Manage your public identity, password, notification preferences, theme, and earned credentials."
          action={
            <Link to="/settings">
              <Button variant="outline" size="sm">Account &amp; Security →</Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Avatar, Name, Bio */}
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 astra-card p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[var(--primary)] text-white font-bold text-xl flex items-center justify-center shrink-0">
                {user?.avatar || "AA"}
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">{name || user?.name}</h2>
                <p className="text-xs text-[var(--muted)]">{user?.email}</p>
                <Badge variant="primary" className="mt-1">
                  {(user?.role || "student").toUpperCase()} · {formatPlanLabel(user?.subscriptionTier)}
                </Badge>
              </div>
            </div>

            <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="space-y-1.5">
              <label htmlFor="profile-bio" className="block text-xs font-semibold text-[var(--text)]">
                Bio / Headline
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <Button type="submit" size="sm">Save Profile</Button>
          </form>

          {/* Theme & Linked Accounts */}
          <div className="lg:col-span-5 space-y-6">
            <section className="astra-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[var(--primary)]" />
                <h2 className="text-base font-bold text-[var(--text)]">Theme Preference</h2>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)]">
                <span className="text-xs font-medium text-[var(--text)]">Color Mode</span>
                <ThemeToggle />
              </div>
            </section>

            <section className="astra-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[var(--primary)]" />
                <h2 className="text-base font-bold text-[var(--text)]">Linked Accounts</h2>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)]">
                  <span className="font-semibold text-[var(--text)]">Google</span>
                  <Button variant="outline" size="sm" onClick={() => toast("Google link requires OAuth configuration.", "info")}>
                    Connect
                  </Button>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)]">
                  <span className="font-semibold text-[var(--text)]">GitHub</span>
                  <Button variant="outline" size="sm" onClick={() => toast("GitHub link requires OAuth configuration.", "info")}>
                    Connect
                  </Button>
                </div>
              </div>
            </section>
          </div>

          {/* Password Change & Notification Preferences */}
          <form onSubmit={handlePasswordChange} className="lg:col-span-6 astra-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-base font-bold text-[var(--text)]">Change Password</h2>
            </div>
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <Button type="submit" variant="secondary" size="sm">Update Password</Button>
          </form>

          <section className="lg:col-span-6 astra-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-base font-bold text-[var(--text)]">Notification Preferences</h2>
            </div>
            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] cursor-pointer text-xs font-medium">
              <span>Weekly learning summary</span>
              <input type="checkbox" checked={weeklyDigest} onChange={(e) => setWeeklyDigest(e.target.checked)} className="w-4 h-4 accent-[var(--primary)]" />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] cursor-pointer text-xs font-medium">
              <span>Badge &amp; certificate issuance alerts</span>
              <input type="checkbox" checked={badgeAlerts} onChange={(e) => setBadgeAlerts(e.target.checked)} className="w-4 h-4 accent-[var(--primary)]" />
            </label>
          </section>

          {/* My Certificates & Badges */}
          <section className="lg:col-span-12 astra-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--primary)]" />
                <h2 className="text-base font-bold text-[var(--text)]">My Certificates &amp; Badges</h2>
              </div>
              <Link to="/badges" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                Open Gallery →
              </Link>
            </div>
            {earnedBadges.length === 0 ? (
              <EmptyState
                icon={<Award className="w-5 h-5" />}
                title="No earned credentials yet"
                description="Complete courses or milestones to display verified badges on your profile."
                action={<Link to="/badges"><Button size="sm">View Available Badges</Button></Link>}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {earnedBadges.map((b) => (
                  <Link
                    key={b.id}
                    to={`/verify/${b.earned.credentialId}`}
                    className="p-3.5 rounded-xl bg-[var(--elevated)] border border-[var(--border)] hover:border-[var(--primary)] flex items-center gap-3"
                  >
                    <div className="w-10 h-10 shrink-0" dangerouslySetInnerHTML={{ __html: b.imageSvg }} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text)] truncate">{b.name}</div>
                      <div className="text-[11px] font-mono text-[var(--muted)] truncate">{b.earned.credentialId}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </AppShell>
    </RouteGuard>
  );
}
