"use client";

import React from "react";
import { Link } from "react-router";
import { useTheme } from "../../app/theme";
import AstraLogoMark from "../../app/components/AstraLogoMark";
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
            : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
        }
      >
        {children}
      </main>

      {!hideFooter && (
        <footer className="border-t border-[var(--st-outline-variant)] bg-[var(--st-surface-low)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="col-span-2 md:col-span-1 space-y-3">
                <Link to="/" className="flex items-center gap-2">
                  <AstraLogoMark size={24} />
                  <span className="font-semibold text-sm text-[var(--st-on-surface)]">
                    Astra Academy
                  </span>
                </Link>
                <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
                  Structured engineering courses, 450+ DSA patterns, and verified certificates built for developers.
                </p>
              </div>
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Learn</h3>
                <ul className="space-y-2 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/courses" className="hover:text-[var(--st-on-surface)]">Courses</Link></li>
                  <li><Link to="/dsa-sheet" className="hover:text-[var(--st-on-surface)]">DSA Practice</Link></li>
                  <li><Link to="/pricing" className="hover:text-[var(--st-on-surface)]">Pricing (₹100/mo)</Link></li>
                </ul>
              </div>
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Platform</h3>
                <ul className="space-y-2 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/verify" className="hover:text-[var(--st-on-surface)]">Verify Certificate</Link></li>
                  <li><Link to="/advertise" className="hover:text-[var(--st-on-surface)]">Advertise</Link></li>
                  <li><Link to="/dashboard" className="hover:text-[var(--st-on-surface)]">Student Dashboard</Link></li>
                </ul>
              </div>
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)]">Account</h3>
                <ul className="space-y-2 text-xs text-[var(--st-on-surface-variant)]">
                  <li><Link to="/signin" className="hover:text-[var(--st-on-surface)]">Log in</Link></li>
                  <li><Link to="/signup" className="hover:text-[var(--st-on-surface)]">Create account</Link></li>
                  <li><Link to="/settings" className="hover:text-[var(--st-on-surface)]">Settings</Link></li>
                </ul>
              </div>
            </div>
            <div className="mt-10 pt-6 border-t border-[var(--st-outline-variant)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--st-on-surface-variant)]">
              <span>© {new Date().getFullYear()} Astra Academy. All rights reserved.</span>
              <span className="stitch-mono">₹100/mo · All-Access Engineering Track</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
