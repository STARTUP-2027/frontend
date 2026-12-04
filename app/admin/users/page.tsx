"use client";

import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { PageHeader } from "../../../src/components/ui";
import AdminStudentManagement from "../../../src/app/admin/AdminStudentManagement";

export default function AdminUsersPage() {
  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Users"
          description="Manage student accounts, subscription tiers, Stripe sync, and course enrollments."
        />
        <AdminStudentManagement />
      </AppShell>
    </RouteGuard>
  );
}
