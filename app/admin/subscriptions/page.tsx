"use client";

import { useState } from "react";
import { Download, Search } from "lucide-react";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";
import { useToast } from "../../../src/components/ui";

const ORDERS = [
  { id: "ORD-9041", user: "Ananya Verma", email: "ananya@example.com", method: "UPI", amount: "₹100", status: "Paid", date: "Dec 23, 2026" },
  { id: "ORD-9040", user: "Rohan Mehta", email: "rohan@example.com", method: "RuPay", amount: "₹100", status: "Paid", date: "Dec 23, 2026" },
  { id: "ORD-9039", user: "Priya Nair", email: "priya@example.com", method: "Visa", amount: "₹100", status: "Paid", date: "Dec 22, 2026" },
  { id: "ORD-9038", user: "Karthik Iyer", email: "karthik@example.com", method: "UPI", amount: "₹100", status: "Refunded", date: "Dec 21, 2026" },
];

export default function AdminSubscriptionsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const filtered = ORDERS.filter(
    (o) =>
      !search.trim() ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.user.toLowerCase().includes(search.toLowerCase()) ||
      o.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Orders & Subscriptions"
        subtitle="Track ₹100/mo All-Access subscription payments and refunds."
        action={
          <button
            type="button"
            onClick={() => toast("Exporting CSV report...", "info")}
            className="stitch-btn-secondary text-xs py-2 px-3 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="stitch-card p-5 space-y-1">
              <div className="text-xs text-[var(--st-on-surface-variant)]">Plan Price</div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">₹100/mo</div>
            </div>
            <div className="stitch-card p-5 space-y-1">
              <div className="text-xs text-[var(--st-on-surface-variant)]">Monthly Collected</div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-success)]">₹1,42,800</div>
            </div>
            <div className="stitch-card p-5 space-y-1">
              <div className="text-xs text-[var(--st-on-surface-variant)]">Active Subscribers</div>
              <div className="text-2xl font-bold tabular-nums text-[var(--st-on-surface)]">1,428</div>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, name, or email..."
              className="stitch-input pl-10"
            />
          </div>

          <div className="stitch-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3.5 px-5 font-medium">Order ID</th>
                    <th className="py-3.5 px-5 font-medium">Student</th>
                    <th className="py-3.5 px-5 font-medium">Method</th>
                    <th className="py-3.5 px-5 font-medium">Amount</th>
                    <th className="py-3.5 px-5 font-medium">Date</th>
                    <th className="py-3.5 px-5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {filtered.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3.5 px-5 stitch-mono text-[var(--st-on-surface)]">{o.id}</td>
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-[var(--st-on-surface)]">{o.user}</div>
                        <div className="text-[11px] text-[var(--st-on-surface-variant)]">{o.email}</div>
                      </td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)]">{o.method}</td>
                      <td className="py-3.5 px-5 tabular-nums font-semibold text-[var(--st-on-surface)]">
                        {o.amount}
                      </td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)] tabular-nums">
                        {o.date}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`stitch-badge text-[10px] ${
                            o.status === "Paid" ? "stitch-badge-easy" : "stitch-badge-hard"
                          }`}
                        >
                          {o.status}
                        </span>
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
