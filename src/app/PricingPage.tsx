"use client";

import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CheckCircle2, ChevronDown, ShieldCheck } from "lucide-react";
import { StitchPublicShell } from "../components/stitch/StitchPublicShell";

const PLAN_FEATURES = [
  "All 450+ DSA problems (Easy, Medium & Hard) with optimal solutions",
  "All 18 structured engineering & system design course tracks",
  "Multi-language browser sandbox (6 languages + Big-O profiler)",
  "Step-by-step interactive algorithm visualizers",
  "Timed mock interviews and benchmark scoring",
  "Cryptographically verified certificates & Open Badges",
];

const COMPARISON_ROWS = [
  { feature: "DSA problem bank", value: "All 450+ problems (Easy to Hard)" },
  { feature: "Structured course tracks", value: "All 18 tracks (no per-course fee)" },
  { feature: "Multi-language sandbox", value: "6 languages + Big-O profiler" },
  { feature: "Step-by-step algorithm visualizers", included: true },
  { feature: "Timed mock interviews", included: true },
  { feature: "Verified certificates & badges", included: true },
];

const FAQS = [
  {
    q: "Are UPI, RuPay, and Indian debit/credit cards supported?",
    a: "Yes. The ₹100/month subscription supports UPI, net banking, RuPay, Visa, and Mastercard in ₹ INR with zero foreign transaction fees.",
  },
  {
    q: "Do I need to pay extra for individual courses?",
    a: "No. Every course track, DSA problem, visualizer, and certificate is included in the single ₹100/month subscription.",
  },
  {
    q: "Can I get a GST invoice for employer reimbursement?",
    a: "Yes. Add your company name and GSTIN in Billing Settings and downloadable PDF invoices are generated automatically for every ₹100 payment.",
  },
  {
    q: "What is the refund policy?",
    a: "Every ₹100/month subscription payment is covered by a 14-day full refund guarantee — no questions asked.",
  },
];

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <StitchPublicShell fullWidth>
      {/* Hero + Single Plan Card */}
      <section className="border-b border-[var(--st-outline-variant)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <span className="stitch-badge stitch-badge-primary stitch-mono">
              Simple, transparent pricing
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--st-on-surface)]">
              One plan. Everything unlocked.
            </h1>
            <p className="text-base text-[var(--st-on-surface-variant)]">
              No confusing tiers, no per-course upsells. Get full access to every course, DSA pattern, sandbox, and certificate on Astra Academy.
            </p>
          </div>

          <div className="max-w-lg mx-auto mt-10">
            <article className="stitch-card p-6 sm:p-8 space-y-6 border-[var(--st-primary-container)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="stitch-badge stitch-badge-primary mb-2">All-Access</span>
                  <h2 className="text-xl font-semibold text-[var(--st-on-surface)]">
                    Astra Academy Subscription
                  </h2>
                  <p className="text-sm text-[var(--st-on-surface-variant)] mt-1">
                    Full access for students and software engineers.
                  </p>
                </div>
                <ShieldCheck className="w-6 h-6 text-[var(--st-primary)] shrink-0" />
              </div>

              <div className="flex items-baseline gap-1.5 pt-2 border-t border-[var(--st-outline-variant)]">
                <span className="text-4xl font-bold tracking-tight tabular-nums text-[var(--st-on-surface)]">
                  ₹100
                </span>
                <span className="text-sm text-[var(--st-on-surface-variant)]">/ month</span>
              </div>

              <ul className="space-y-3">
                {PLAN_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--st-on-surface)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--st-success)] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link to="/signup" className="stitch-btn-primary w-full py-3">
                Subscribe for ₹100 / month
              </Link>

              <p className="text-center text-xs text-[var(--st-on-surface-variant)]">
                UPI, RuPay, Visa & Mastercard accepted · Cancel anytime · 14-day refund guarantee
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Included Features Table */}
      <section className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-low)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--st-on-surface)]">
              Everything included in ₹100/month
            </h2>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              Every learner gets full access to all courses, problem sets, sandbox tools, and credentials.
            </p>
          </div>

          <div className="overflow-x-auto stitch-card">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)]">
                  <th className="py-4 px-6 text-sm font-semibold text-[var(--st-on-surface)]">Feature</th>
                  <th className="py-4 px-6 text-sm font-semibold text-[var(--st-primary)]">
                    Astra Academy Subscription (₹100/mo)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--st-outline-variant)] text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-4 px-6 text-[var(--st-on-surface)]">{row.feature}</td>
                    <td className="py-4 px-6 tabular-nums text-[var(--st-on-surface)]">
                      {row.included ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--st-success)]" aria-label="Included" />
                      ) : (
                        row.value
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--st-on-surface)]">
            Pricing FAQ
          </h2>
          <p className="text-sm text-[var(--st-on-surface-variant)]">
            Common questions about ₹100 INR billing, GST invoices, and refunds.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="stitch-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[var(--st-on-surface)] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[var(--st-on-surface-variant)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-2 border-t border-[var(--st-outline-variant)] text-sm text-[var(--st-on-surface-variant)]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Sponsored Placement Slot */}
      <section className="border-t border-[var(--st-outline-variant)] bg-[var(--st-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="stitch-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="stitch-badge stitch-badge-neutral stitch-mono text-[11px]">Sponsored</span>
                <span className="text-sm font-semibold text-[var(--st-on-surface)]">
                  VectorDB Cloud — Sub-5ms Hybrid Vector Search
                </span>
              </div>
              <p className="text-xs text-[var(--st-on-surface-variant)]">
                Free 5M-vector cluster for Astra Academy engineers. Want to showcase your developer product in this slot?
              </p>
            </div>
            <Link to="/advertise" className="stitch-btn-secondary text-xs py-2 px-4 text-[var(--st-primary)]">
              <span>Book This Ad Slot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </StitchPublicShell>
  );
}
