"use client";

import { useState } from "react";
import { CheckCircle2, Megaphone, Send } from "lucide-react";
import { StitchPublicShell } from "../../src/components/stitch/StitchPublicShell";
import { useToast } from "../../src/components/ui";

const SLOTS = [
  {
    name: "Pricing Page Sponsor Banner",
    reach: "28K monthly developer impressions",
    price: "₹4,999 / mo",
    specs: "Single card below FAQ · Direct CTA link",
  },
  {
    name: "Course Catalog Featured Slot",
    reach: "45K monthly developer impressions",
    price: "₹7,999 / mo",
    specs: "Top-row native card · Clearly badged Sponsored",
  },
  {
    name: "DSA Practice Sidebar Sponsor",
    reach: "62K monthly developer impressions",
    price: "₹9,999 / mo",
    specs: "High-intent engineers preparing for interviews",
  },
];

export default function AdvertisePage() {
  const { toast } = useToast();
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [slot, setSlot] = useState(SLOTS[0].name);
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast("Sponsorship inquiry submitted. Our team will reply within 24 hours.", "success");
    setCompany("");
    setEmail("");
    setMessage("");
  };

  return (
    <StitchPublicShell>
      <div className="space-y-12">
        <div className="max-w-2xl space-y-3">
          <span className="stitch-badge stitch-badge-primary stitch-mono">
            <Megaphone className="w-3.5 h-3.5" /> Sponsor &amp; Ad Placements
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--st-on-surface)]">
            Reach serious software engineers on Astra Academy
          </h1>
          <p className="text-sm sm:text-base text-[var(--st-on-surface-variant)]">
            Clean, non-intrusive developer placements across courses, DSA practice, and pricing — zero popups, zero tracking bloat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SLOTS.map((s) => (
            <div key={s.name} className="stitch-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-[var(--st-on-surface)]">{s.name}</h2>
                <div className="text-2xl font-bold text-[var(--st-primary)] tabular-nums">
                  {s.price}
                </div>
                <p className="text-xs text-[var(--st-on-surface-variant)]">{s.reach}</p>
              </div>
              <div className="pt-4 border-t border-[var(--st-outline-variant)] flex items-center gap-2 text-xs text-[var(--st-on-surface)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--st-success)] shrink-0" />
                <span>{s.specs}</span>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="stitch-card p-6 sm:p-8 max-w-2xl space-y-4">
          <h2 className="text-lg font-semibold text-[var(--st-on-surface)]">Book a placement</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--st-on-surface)]">Company / Product</label>
              <input
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="VectorDB Cloud"
                className="stitch-input"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--st-on-surface)]">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founders@product.dev"
                className="stitch-input"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--st-on-surface)]">Placement Slot</label>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="stitch-input"
            >
              {SLOTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} — {s.price}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--st-on-surface)]">Campaign Copy / Notes</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Short tagline and target landing URL..."
              className="stitch-input"
            />
          </div>
          <button type="submit" className="stitch-btn-primary cursor-pointer">
            <Send className="w-4 h-4" />
            <span>Request Slot</span>
          </button>
        </form>
      </div>
    </StitchPublicShell>
  );
}
