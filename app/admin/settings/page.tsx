"use client";

import { useState } from "react";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { Button, Input, PageHeader, ThemeToggle, useToast } from "../../../src/components/ui";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [platformName, setPlatformName] = useState("Astra Academy");
  const [supportEmail, setSupportEmail] = useState("support@astra.edu");

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Settings"
          description="Configure platform branding, theme defaults, and administrative contacts."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="astra-card p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text)]">General Configuration</h2>
            <Input
              label="Platform Name"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
            />
            <Input
              label="Support Email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={() => toast("Platform settings updated.", "success")}>
                Save Settings
              </Button>
            </div>
          </section>

          <section className="astra-card p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text)]">Appearance</h2>
            <p className="text-xs text-[var(--muted)]">
              Preview the platform in Light, Dark, or System mode.
            </p>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--elevated)] border border-[var(--border)]">
              <span className="text-sm font-medium text-[var(--text)]">Theme</span>
              <ThemeToggle />
            </div>
          </section>
        </div>
      </AppShell>
    </RouteGuard>
  );
}
