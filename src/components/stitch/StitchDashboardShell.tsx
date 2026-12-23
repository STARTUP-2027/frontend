"use client";

import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Code2,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "../../app/theme";
import { useAuth } from "../../app/context/AuthContext";
import AstraLogoMark from "../../app/components/AstraLogoMark";
import "../../styles/stitch-theme.css";

const STUDENT_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Courses", href: "/enrollments", icon: BookOpen, altPrefix: "/my-learning" },
  { label: "DSA Practice", href: "/dsa-sheet", icon: Code2 },
  { label: "Certificates & Badges", href: "/badges", icon: Award },
  { label: "Verify Certificate", href: "/verify", icon: ShieldCheck },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function StitchDashboardShell({
  children,
  title,
  subtitle,
  action,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const { dark, setDark } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = usePathname() || "/dashboard";
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string, altPrefix?: string) =>
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (altPrefix ? pathname === altPrefix || pathname.startsWith(`${altPrefix}/`) : false);

  const handleLogout = async () => {
    await logout();
    navigate("/signin");
  };

  return (
    <div
      className={`stitch-theme ${dark ? "dark" : ""} min-h-screen flex bg-[var(--st-bg)] text-[var(--st-on-surface)]`}
    >
      {/* Mobile Backdrop */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--st-outline-variant)] bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-low)] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 border-b border-[var(--st-outline-variant)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <AstraLogoMark size={26} />
            <span className="font-semibold text-sm tracking-tight text-[var(--st-on-surface)]">
              Astra Academy
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden text-[var(--st-on-surface-variant)] cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-[var(--st-on-surface-variant)]">
            Student Workspace
          </div>
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.altPrefix);
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--st-primary-container)] text-[var(--st-on-primary-container)]"
                    : "text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)] hover:text-[var(--st-on-surface)]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--st-outline-variant)] space-y-1">
            <Link
              to="/courses"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)] hover:text-[var(--st-on-surface)]"
            >
              Browse Catalog
            </Link>
            <Link
              to="/pricing"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[var(--st-primary)] hover:bg-[var(--st-surface-container)]"
            >
              <span>All-Access Plan</span>
              <span className="stitch-mono text-xs">₹100/mo</span>
            </Link>
          </div>
        </nav>

        <div className="p-3 border-t border-[var(--st-outline-variant)] space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-[var(--st-primary-container)] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {user?.avatar || (user?.name ? user.name.slice(0, 2).toUpperCase() : "ST")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--st-on-surface)] truncate">
                {user?.name || "Student"}
              </div>
              <div className="text-[11px] text-[var(--st-on-surface-variant)] truncate">
                {user?.role === "admin" ? "Admin" : "Student"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)] hover:text-[var(--st-on-surface)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-[var(--st-outline-variant)] bg-[var(--st-bg)] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              {title && (
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--st-on-surface)] truncate">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-[var(--st-on-surface-variant)] truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {action}
            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] flex items-center justify-center cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
