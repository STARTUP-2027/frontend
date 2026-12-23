"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";

const SAMPLE_USERS = [
  { id: "u1", name: "Ananya Verma", email: "ananya@example.com", role: "Student", plan: "All-Access (₹100/mo)", joined: "Dec 18, 2026" },
  { id: "u2", name: "Rohan Mehta", email: "rohan@example.com", role: "Student", plan: "All-Access (₹100/mo)", joined: "Dec 14, 2026" },
  { id: "u3", name: "Priya Nair", email: "priya@example.com", role: "Student", plan: "Free", joined: "Dec 10, 2026" },
  { id: "u4", name: "Siddharth Rao", email: "admin@astra.academy", role: "Admin", plan: "Admin", joined: "Oct 01, 2026" },
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = SAMPLE_USERS.filter((u) => {
    const matchSearch =
      !search.trim() ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role.toLowerCase() === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Users"
        subtitle="Manage Student and Admin accounts on Astra Academy."
      >
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="stitch-input pl-10"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="stitch-input sm:w-44"
            >
              <option value="all">All Roles</option>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="stitch-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3.5 px-5 font-medium">User</th>
                    <th className="py-3.5 px-5 font-medium">Role</th>
                    <th className="py-3.5 px-5 font-medium">Subscription</th>
                    <th className="py-3.5 px-5 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-[var(--st-surface-container)]/40">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[var(--st-on-surface)]">{u.name}</div>
                        <div className="text-[11px] text-[var(--st-on-surface-variant)]">{u.email}</div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`stitch-badge text-[10px] ${
                            u.role === "Admin" ? "stitch-badge-primary" : "stitch-badge-neutral"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface)]">{u.plan}</td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)] tabular-nums">
                        {u.joined}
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
