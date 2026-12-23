"use client";

import { useState } from "react";
import { Plus, Tag } from "lucide-react";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";
import { useToast } from "../../../src/components/ui";

const INITIAL_COUPONS = [
  { code: "FIRSTMONTH", discount: "20% off", uses: "142 / 500", expires: "Jan 31, 2027", status: "Active" },
  { code: "CAMPUS50", discount: "50% off", uses: "89 / 100", expires: "Dec 31, 2026", status: "Active" },
  { code: "LAUNCH2026", discount: "₹25 off", uses: "200 / 200", expires: "Nov 15, 2026", status: "Expired" },
];

export default function AdminCouponsPage() {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("20% off");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setCoupons((prev) => [
      { code: code.toUpperCase().trim(), discount, uses: "0 / 250", expires: "Mar 31, 2027", status: "Active" },
      ...prev,
    ]);
    setCode("");
    toast("Coupon created.", "success");
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Coupons"
        subtitle="Create and manage promo codes for the ₹100/mo subscription."
      >
        <div className="space-y-6">
          <form onSubmit={handleAdd} className="stitch-card p-5 flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full space-y-1.5">
              <label className="text-xs font-medium text-[var(--st-on-surface)]">Coupon Code</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. WINTER25"
                className="stitch-input stitch-mono uppercase"
              />
            </div>
            <div className="sm:w-48 w-full space-y-1.5">
              <label className="text-xs font-medium text-[var(--st-on-surface)]">Discount</label>
              <select
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="stitch-input"
              >
                <option>10% off</option>
                <option>20% off</option>
                <option>50% off</option>
                <option>₹25 off</option>
              </select>
            </div>
            <button type="submit" className="stitch-btn-primary py-2.5 px-4 shrink-0 cursor-pointer">
              <Plus className="w-4 h-4" /> Create Coupon
            </button>
          </form>

          <div className="stitch-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3.5 px-5 font-medium">Code</th>
                    <th className="py-3.5 px-5 font-medium">Discount</th>
                    <th className="py-3.5 px-5 font-medium">Redemptions</th>
                    <th className="py-3.5 px-5 font-medium">Expires</th>
                    <th className="py-3.5 px-5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {coupons.map((c) => (
                    <tr key={c.code}>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 stitch-mono font-semibold text-[var(--st-primary)]">
                          <Tag className="w-3.5 h-3.5" /> {c.code}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface)]">{c.discount}</td>
                      <td className="py-3.5 px-5 tabular-nums text-[var(--st-on-surface-variant)]">{c.uses}</td>
                      <td className="py-3.5 px-5 tabular-nums text-[var(--st-on-surface-variant)]">{c.expires}</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`stitch-badge text-[10px] ${
                            c.status === "Active" ? "stitch-badge-easy" : "stitch-badge-neutral"
                          }`}
                        >
                          {c.status}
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
