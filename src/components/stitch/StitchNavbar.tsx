"use client";

import React, { useEffect, useState } from "react";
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
  { label: "Roadmaps", href: "/courses#roadmaps" },
  { label: "Pricing", href: "/pricing" },
  { label: "Verify Certificate", href: "/verify" },
];

export function StitchNavbar({ fixed = false }: { fixed?: boolean }) {
  const { dark, setDark } = useTheme();
  const { isLoggedIn, user } = useAuth();
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveDark = mounted && dark;
  const effectiveLoggedIn = mounted && isLoggedIn;
  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  const isLinkActive = (href: string) => {
    if (href.includes("#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`stitch-theme ${effectiveDark ? "dark" : ""} ${
        fixed ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-40 border-b border-[var(--st-outline-variant)] bg-[var(--st-bg)]/95 backdrop-blur min-h-0!`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8 min-w-0">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <AstraLogoMark size={28} />
            <span className="font-semibold text-base tracking-tight text-[var(--st-on-surface)]">
              Astra Academy
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "text-[var(--st-primary)]"
                      : "text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setDark(!effectiveDark)}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-high)] flex items-center justify-center transition-colors cursor-pointer"
          >
            {effectiveDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden sm:flex items-center gap-3">
            {effectiveLoggedIn ? (
              <Link to={dashboardHref} className="stitch-btn-primary text-xs px-4 py-2">
                {user?.role === "admin" ? "Admin Console" : "Dashboard"}
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="px-3.5 py-2 rounded text-sm font-medium text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-low)] transition-colors"
                >
                  Log in
                </Link>
                <Link to="/signup" className="stitch-btn-primary py-2 px-4">
                  Subscribe · ₹100
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="md:hidden w-9 h-9 rounded border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] flex items-center justify-center text-[var(--st-on-surface)] cursor-pointer"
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
            {effectiveLoggedIn ? (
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
                  Subscribe · ₹100
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
