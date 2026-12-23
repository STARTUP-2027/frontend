"use client";

import { Link } from "react-router";
import {
  ArrowRight,
  Award,
  BookOpen,
  Code2,
  IndianRupee,
  Megaphone,
  Tag,
  TrendingUp,
  Users,
} from "lucide-react";
import { useCourses } from "../../src/app/context/CourseContext";
import { StitchAdminShell } from "../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../src/components/RouteGuard";

const RECENT_ORDERS = [
  { id: "ORD-9041", user: "Ananya Verma", email: "ananya@example.com", plan: "All-Access (₹100/mo)", amount: "₹100", status: "Paid", date: "Today, 14:22" },
  { id: "ORD-9040", user: "Rohan Mehta", email: "rohan@example.com", plan: "All-Access (₹100/mo)", amount: "₹100", status: "Paid", date: "Today, 12:08" },
  { id: "ORD-9039", user: "Priya Nair", email: "priya@example.com", plan: "All-Access (₹100/mo)", amount: "₹100", status: "Paid", date: "Yesterday" },
  { id: "ORD-9038", user: "Karthik Iyer", email: "karthik@example.com", plan: "All-Access (₹100/mo)", amount: "₹100", status: "Refunded", date: "2 days ago" },
];

export default function AdminOverviewPage() {
  const { courses } = useCourses();

  const kpis = [
    { label: "Monthly Revenue", value: "₹1,42,800", delta: "+18.4% vs last mo", icon: IndianRupee },
    { label: "Active Students", value: "1,428", delta: "+112 this week", icon: Users },
    { label: "Published Courses", value: String(courses.length || 18), delta: "All-Access catalog", icon: BookOpen },
    { label: "DSA Problems", value: "450+", delta: "Easy / Med / Hard", icon: Code2 },
  ];

  const quickLinks = [
    { label: "Manage Courses", desc: "Edit syllabus, lessons & publish status", href: "/admin/courses", icon: BookOpen },
    { label: "Problem Bank", desc: "Create or edit DSA problems & test cases", href: "/admin/problems", icon: Code2 },
    { label: "Coupons", desc: "Discount codes for ₹100/mo subscriptions", href: "/admin/coupons", icon: Tag },
    { label: "Certificates", desc: "Verify, reissue or revoke credentials", href: "/admin/badges", icon: Award },
    { label: "Sponsor Ads", desc: "Manage paid placements & inquiries", href: "/admin/ads", icon: Megaphone },
  ];

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Admin Overview"
        subtitle="Astra Academy platform metrics, courses, orders, and content management."
        action={
          <Link to="/admin/courses" className="stitch-btn-primary text-xs py-2 px-3.5">
            Manage Courses
          </Link>
        }
      >
        <div className="space-y-8">
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="stitch-card p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)]">
                    <span>{kpi.label}</span>
                    <Icon className="w-4 h-4 text-[var(--st-primary)]" />
                  </div>
                  <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">
                    {kpi.value}
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] text-[var(--st-success)] font-medium">
                    <TrendingUp className="w-3 h-3" /> {kpi.delta}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Recent Orders */}
            <section className="lg:col-span-8 stitch-card overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--st-outline-variant)] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">
                  Recent Subscription Orders
                </h2>
                <Link
                  to="/admin/subscriptions"
                  className="text-xs text-[var(--st-primary)] hover:underline inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                      <th className="py-3 px-5 font-medium">Order</th>
                      <th className="py-3 px-5 font-medium">Student</th>
                      <th className="py-3 px-5 font-medium">Plan</th>
                      <th className="py-3 px-5 font-medium">Amount</th>
                      <th className="py-3 px-5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--st-outline-variant)]">
                    {RECENT_ORDERS.map((order) => (
                      <tr key={order.id}>
                        <td className="py-3.5 px-5 stitch-mono text-[var(--st-on-surface)]">
                          {order.id}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-[var(--st-on-surface)]">{order.user}</div>
                          <div className="text-[11px] text-[var(--st-on-surface-variant)]">{order.date}</div>
                        </td>
                        <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)]">{order.plan}</td>
                        <td className="py-3.5 px-5 tabular-nums font-medium text-[var(--st-on-surface)]">
                          {order.amount}
                        </td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`stitch-badge text-[10px] ${
                              order.status === "Paid" ? "stitch-badge-easy" : "stitch-badge-hard"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Quick Management Links */}
            <aside className="lg:col-span-4 space-y-3">
              <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">Quick Actions</h2>
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className="stitch-card p-4 flex items-start gap-3 hover:border-[var(--st-primary-container)] transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[var(--st-surface-container)] flex items-center justify-center shrink-0 text-[var(--st-primary)]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--st-on-surface)]">
                        {link.label}
                      </div>
                      <div className="text-xs text-[var(--st-on-surface-variant)]">{link.desc}</div>
                    </div>
                  </Link>
                );
              })}
            </aside>
          </div>
        </div>
      </StitchAdminShell>
    </RouteGuard>
  );
}
