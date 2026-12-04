"use client";

import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { PageHeader } from "../../../src/components/ui";
import AdminCustomizableDashboard from "../../../src/app/admin/AdminCustomizableDashboard";

export default function AdminAnalyticsPage() {
  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Analytics"
          description="Real-time learner distribution, course completions, and platform KPIs."
        />
        <AdminCustomizableDashboard />
      </AppShell>
    </RouteGuard>
  );
}
