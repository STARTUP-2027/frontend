"use client";

import React, { useState } from "react";
import { Link } from "react-router";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "../../app/theme";
import { useAuth } from "../../app/context/AuthContext";
import AstraLogoMark from "../../app/components/AstraLogoMark";
import "../../styles/stitch-theme.css";

const NAV_LINKS = [
  { label: "Courses", href: "/courses" },
  { label: "DSA Practice", href: "/dsa-sheet" },
  { label: "Pricing", href: "/pricing" },
  { label: "Verify", href: "/verify" },
];

export function StitchPublicShell({
  children,
  fullWidth = false,
  hideFooter = false,
}: {
  children: React.ReactNode;
  fullWidth?: boolean;
  hideFooter?: boolean;
}) {
  const { dark, setDark } = useTheme();
  const { isLoggedIn, user } = useAuth();
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <div
      className={`stitch-theme ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--st-bg)] text-[var(--st-on-surface)]`}
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--st-outline-variant)] bg-[var(--st-bg)]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <AstraLogoMark size={28} />
            <span className="font-semibold text-base tracking-tight text-[var(--st-on-surface)]">
              Astra Academy
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--st-surface-container)] text-[var(--st-primary)]"
                      : "text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-low)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] flex items-center justify-center transition-colors cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-2">
              {isLoggedIn ? (
                <Link to={dashboardHref} className="stitch-btn-primary text-xs px-4 py-2">
                  {user?.role === "admin" ? "Admin Console" : "Dashboard"}
                </Link>
              ) : (
                <>
                  <Link
                    to="/signin"
                    className="px-3 py-2 rounded-lg text-sm font-medium text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] transition-colors"
                  >
                    Log in
                  </Link>
                  <Link to="/signup" className="stitch-btn-primary py-2 px-4">
                    Start Free
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              className="md:hidden w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] flex items-center justify-center text-[var(--st-on-surface)] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] px-4 py-4 space-y-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[var(--st-on-surface)] hover:bg-[var(--st-surface-container)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-[var(--st-outline-variant)] flex flex-col gap-2">
              {isLoggedIn ? (
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="stitch-btn-primary w-full"
                >
                  {user?.role === "admin" ? "Admin Console" : "Dashboard"}
                </Link>
              ) : (
                <>
                  <Link
                    to="/signin"
                    onClick={() => setMobileOpen(false)}
                    className="stitch-btn-secondary w-full"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="stitch-btn-primary w-full"
                  >
                    Start Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className={fullWidth ? "flex-1 w-full" : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"}>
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
