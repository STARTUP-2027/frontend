"use client";

import React from "react";
import { Link } from "react-router";
import { useTheme } from "../../app/theme";
import { StitchNavbar } from "./StitchNavbar";
import "../../styles/stitch-theme.css";

export function StitchPublicShell({
  children,
  fullWidth = false,
  hideFooter = false,
}: {
  children: React.ReactNode;
  fullWidth?: boolean;
  hideFooter?: boolean;
}) {
  const { dark } = useTheme();

  return (
    <div
      className={`stitch-theme ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--st-bg)] text-[var(--st-on-surface)]`}
    >
      <StitchNavbar />

      <main
        className={
          fullWidth
            ? "flex-1 w-full"
            : "flex-1 max-w-7xl w-full mx-auto px-6 lg:px-8 py-12"
        }
      >
        {children}
      </main>

      {!hideFooter && (
        <footer className="border-t border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] dark:bg-[var(--st-surface-lowest)]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 flex flex-col gap-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Learn</h3>
                <ul className="flex flex-col gap-2.5 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/courses" className="hover:text-[var(--st-on-surface)]">Courses</Link></li>
                  <li><Link to="/dsa-sheet" className="hover:text-[var(--st-on-surface)]">DSA Practice</Link></li>
                  <li><Link to="/courses#roadmaps" className="hover:text-[var(--st-on-surface)]">Roadmaps</Link></li>
                </ul>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Company</h3>
                <ul className="flex flex-col gap-2.5 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/courses" className="hover:text-[var(--st-on-surface)]">About</Link></li>
                  <li><Link to="/pricing" className="hover:text-[var(--st-on-surface)]">Pricing</Link></li>
                  <li><Link to="/advertise" className="hover:text-[var(--st-on-surface)]">Contact</Link></li>
                </ul>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Support</h3>
                <ul className="flex flex-col gap-2.5 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/pricing#faq" className="hover:text-[var(--st-on-surface)]">Help Center</Link></li>
                  <li><Link to="/pricing#faq" className="hover:text-[var(--st-on-surface)]">FAQ</Link></li>
                  <li><Link to="/verify" className="hover:text-[var(--st-on-surface)]">Verify Certificate</Link></li>
                </ul>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Legal</h3>
                <ul className="flex flex-col gap-2.5 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/pricing" className="hover:text-[var(--st-on-surface)]">Terms</Link></li>
                  <li><Link to="/pricing" className="hover:text-[var(--st-on-surface)]">Privacy</Link></li>
                  <li><Link to="/pricing#faq" className="hover:text-[var(--st-on-surface)]">Refund Policy</Link></li>
                </ul>
              </div>
            </div>
            <div className="pt-8 border-t border-[var(--st-outline-variant)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--st-on-surface-variant)]">
              <div className="flex items-center gap-3 flex-wrap">
                <span>© {new Date().getFullYear()} Astra Academy. All rights reserved.</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--st-success-container)] text-[var(--st-on-success-container)] stitch-mono text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--st-success)]" />
                  All runtimes operational
                </span>
              </div>
              <span className="stitch-mono">₹100/mo · All-Access</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
