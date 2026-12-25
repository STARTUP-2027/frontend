"use client";

import { useState } from "react";
import { Link } from "react-router";
import { GraduationCap, IndianRupee, PlaySquare, Plus, Users } from "lucide-react";
import { useCourses } from "../../src/app/context/CourseContext";
import { StitchAdminShell } from "../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../src/components/RouteGuard";

const SIGNUP_BARS = [
  { label: "Nov 27", value: 210 },
  { label: "", value: 245 },
  { label: "", value: 198 },
  { label: "", value: 284 },
  { label: "Dec 3", value: 312 },
  { label: "", value: 268 },
  { label: "", value: 340 },
  { label: "", value: 325 },
  { label: "", value: 299 },
  { label: "", value: 378 },
  { label: "Dec 8 (Peak)", value: 412 },
  { label: "", value: 364 },
  { label: "", value: 389 },
  { label: "Dec 10", value: 361 },
];

const RECENT_ORDERS = [
  { id: "#ORD-9482", customer: "priya.nair@acme.dev", item: "Astra Academy Subscription (₹100/mo)", amount: "₹100.00", status: "Paid", date: "Dec 10, 10:14" },
  { id: "#ORD-9481", customer: "growth@vectordb.io", item: "Footer Banner Slot (30d)", amount: "₹12,000.00", status: "Paid", date: "Dec 10, 09:42" },
  { id: "#ORD-9480", customer: "marcus.chen@devmail.com", item: "Astra Academy Subscription (₹100/mo)", amount: "₹100.00", status: "Paid", date: "Dec 10, 08:19" },
  { id: "#ORD-9479", customer: "elena.k@cloudscale.org", item: "Astra Academy Subscription (₹100/mo)", amount: "₹100.00", status: "Refunded", date: "Dec 09, 21:05" },
  { id: "#ORD-9478", customer: "rohan.verma@fintech.in", item: "Astra Academy Subscription (WINTER25)", amount: "₹75.00", status: "Paid", date: "Dec 09, 18:30" },
];

export default function AdminOverviewPage() {
  const { courses } = useCourses();
  const [range, setRange] = useState<"7D" | "14D" | "30D">("14D");

  const bars = range === "7D" ? SIGNUP_BARS.slice(-7) : SIGNUP_BARS;

  const kpis = [
    { label: "Total Users", value: "18,420", sub: "+12.4% in last 30 days", icon: Users, subClass: "text-[var(--st-success)]" },
    { label: "Monthly Revenue", value: "₹3,84,000", sub: "+18.2% · 1,840 ₹100/mo active", icon: IndianRupee, subClass: "text-[var(--st-success)]" },
    { label: "Enrollments", value: "9,340", sub: `Across ${courses.length || 18} course tracks`, icon: GraduationCap, subClass: "text-[var(--st-on-surface-variant)]" },
    { label: "Submissions", value: "142,810", sub: "68.4% acceptance rate", icon: PlaySquare, subClass: "text-[var(--st-on-surface-variant)]" },
  ];

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell>
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--st-on-surface)]">
                Admin Overview
              </h1>
              <p className="text-sm text-[var(--st-on-surface-variant)]">
                Platform metrics, user signups, and recent subscription orders.
              </p>
            </div>
            <Link to="/admin/problems/new" className="stitch-btn-primary text-xs py-2 px-4">
              <Plus className="w-3.5 h-3.5" /> New Problem
            </Link>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="stitch-card p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)]">
                    <span>{kpi.label}</span>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[var(--st-on-surface)]">
                    {kpi.value}
                  </div>
                  <div className={`text-[11px] font-medium ${kpi.subClass}`}>{kpi.sub}</div>
                </div>
              );
            })}
          </div>

          {/* Daily Signups Chart + Revenue Mix */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-8 stitch-card p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                    Daily Signups
                  </h2>
                  <p className="text-xs text-[var(--st-on-surface-variant)] tabular-nums">
                    4,280 new developers joined · Peak: 412 on Dec 8
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-xs">
                  {(["7D", "14D", "30D"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRange(r)}
                      className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                        range === r
                          ? "bg-[var(--st-primary-container)] text-white"
                          : "text-[var(--st-on-surface-variant)]"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-44 flex items-end justify-between gap-2 pt-4">
                {bars.map((b, i) => {
                  const pct = Math.round((b.value / 430) * 100);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] stitch-mono text-[var(--st-on-surface-variant)] tabular-nums hidden sm:block">
                        {b.value}
                      </span>
                      <div
                        className="w-full max-w-7 rounded-t bg-[var(--st-primary-container)]/85 hover:bg-[var(--st-primary-container)] transition-colors"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px] stitch-mono text-[var(--st-on-surface-variant)] pt-2 border-t border-[var(--st-outline-variant)]">
                <span>Nov 27</span>
                <span>Dec 3</span>
                <span>Dec 8 (Peak)</span>
                <span>Dec 10</span>
              </div>
            </section>

            <section className="lg:col-span-4 stitch-card p-6 flex flex-col justify-between gap-6">
              <div>
                <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">Revenue Mix</h2>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Breakdown by plan &amp; sponsor slots
                </p>
              </div>

              <div className="space-y-5 text-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[var(--st-on-surface)]">
                      <span className="w-2 h-2 rounded-full bg-[var(--st-primary-container)]" />
                      ₹100/mo Subscriptions
                    </span>
                    <span className="stitch-mono font-semibold text-[var(--st-on-surface)] tabular-nums">
                      ₹3,22,560 (84%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--st-primary-container)] w-[84%]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[var(--st-on-surface)]">
                      <span className="w-2 h-2 rounded-full bg-[var(--st-warning)]" />
                      Sponsored Ad Slots
                    </span>
                    <span className="stitch-mono font-semibold text-[var(--st-on-surface)] tabular-nums">
                      ₹61,440 (16%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--st-surface-container)] overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--st-warning)] w-[16%]" />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--st-outline-variant)] flex items-center justify-between text-xs">
                <span className="text-[var(--st-on-surface-variant)]">Active Coupons</span>
                <span className="stitch-mono text-[var(--st-on-surface)]">WINTER25 (142 uses)</span>
              </div>
            </section>
          </div>

          {/* Recent Orders */}
          <section className="stitch-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--st-outline-variant)] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">Recent Orders</h2>
                <p className="text-xs text-[var(--st-on-surface-variant)]">
                  Latest ₹100/mo subscriptions and sponsor slot bookings.
                </p>
              </div>
              <Link to="/admin/subscriptions" className="text-xs text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)]">
                Showing 5 latest
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3 px-6 font-medium">Order ID</th>
                    <th className="py-3 px-6 font-medium">Customer</th>
                    <th className="py-3 px-6 font-medium">Item</th>
                    <th className="py-3 px-6 font-medium">Amount</th>
                    <th className="py-3 px-6 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {RECENT_ORDERS.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3.5 px-6 stitch-mono text-[var(--st-on-surface)]">{o.id}</td>
                      <td className="py-3.5 px-6 text-[var(--st-on-surface)]">{o.customer}</td>
                      <td className="py-3.5 px-6 text-[var(--st-on-surface-variant)]">{o.item}</td>
                      <td className="py-3.5 px-6 tabular-nums font-medium text-[var(--st-on-surface)]">
                        {o.amount}
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`stitch-badge text-[10px] ${
                            o.status === "Paid" ? "stitch-badge-easy" : "stitch-badge-hard"
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 tabular-nums text-[var(--st-on-surface-variant)]">
                        {o.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </StitchAdminShell>
    </RouteGuard>
  );
}
