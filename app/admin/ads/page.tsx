"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";
import { useToast } from "../../../src/components/ui";

const INITIAL_SLOTS = [
  { id: "pricing-banner", slot: "Pricing Page Sponsor Banner", sponsor: "VectorDB Cloud", price: "₹4,999/mo", status: "Active" },
  { id: "courses-top", slot: "Course Catalog Featured Slot", sponsor: "—", price: "₹7,999/mo", status: "Available" },
  { id: "dsa-sidebar", slot: "DSA Practice Sidebar Sponsor", sponsor: "—", price: "₹9,999/mo", status: "Available" },
];

export default function AdminAdsPage() {
  const { toast } = useToast();
  const [slots, setSlots] = useState(INITIAL_SLOTS);

  const toggleStatus = (id: string) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === "Active" ? "Paused" : "Active" } : s
      )
    );
    toast("Placement status updated.", "success");
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Sponsor & Ad Placements"
        subtitle="Manage native developer sponsor slots across Astra Academy."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {slots.map((slot) => (
            <div key={slot.id} className="stitch-card p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Megaphone className="w-4 h-4 text-[var(--st-primary)]" />
                  <span
                    className={`stitch-badge text-[10px] ${
                      slot.status === "Active"
                        ? "stitch-badge-easy"
                        : slot.status === "Available"
                        ? "stitch-badge-primary"
                        : "stitch-badge-neutral"
                    }`}
                  >
                    {slot.status}
                  </span>
                </div>
                <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">{slot.slot}</h2>
                <div className="text-xs text-[var(--st-on-surface-variant)]">
                  Sponsor: <span className="text-[var(--st-on-surface)]">{slot.sponsor}</span>
                </div>
                <div className="text-lg font-bold tabular-nums text-[var(--st-primary)]">
                  {slot.price}
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleStatus(slot.id)}
                className="stitch-btn-secondary w-full text-xs py-2 cursor-pointer"
              >
                {slot.status === "Active" ? "Pause Slot" : "Mark Active"}
              </button>
            </div>
          ))}
        </div>
      </StitchAdminShell>
    </RouteGuard>
  );
}
