"use client";

import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import AdminHackathonStudio from "../../../src/app/admin/AdminHackathonStudio";

export default function AdminQuizzesPage() {
  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <AdminHackathonStudio />
      </AppShell>
    </RouteGuard>
  );
}
