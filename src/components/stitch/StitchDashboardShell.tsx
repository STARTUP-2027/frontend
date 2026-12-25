"use client";

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  Code2,
  CreditCard,
  Flame,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Trophy,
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
  { label: "Certificates", href: "/badges", icon: Award },
  { label: "Badges & Milestones", href: "/badges#milestones", icon: Trophy },
  { label: "Billing", href: "/pricing", icon: CreditCard },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function StitchDashboardShell({
  children,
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
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveDark = mounted && dark;

  const isActive = (href: string, altPrefix?: string) => {
    if (href.includes("#")) return false;
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      (altPrefix ? pathname === altPrefix || pathname.startsWith(`${altPrefix}/`) : false)
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/courses?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div
      className={`stitch-theme ${effectiveDark ? "dark" : ""} min-h-screen flex bg-[var(--st-bg)] text-[var(--st-on-surface)]`}
    >
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] dark:bg-[var(--st-surface-lowest)] p-4 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2 py-1">
            <Link to="/" className="flex items-center gap-2.5">
              <AstraLogoMark size={28} />
              <span className="font-semibold text-base tracking-tight text-[var(--st-on-surface)]">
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

          <nav className="flex flex-col gap-1">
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
                      ? "bg-[var(--st-primary-container)]/15 dark:bg-[var(--st-primary-container)]/25 text-[var(--st-primary)]"
                      : "text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-container)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          <div className="p-3.5 rounded-lg bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--st-on-surface)]">₹100/mo Plan</span>
              <span className="stitch-badge stitch-badge-easy text-[10px]">Active</span>
            </div>
            <div className="text-[11px] text-[var(--st-on-surface-variant)]">Renews Jan 10, 2027</div>
          </div>

          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-container)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/signin");
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-container)] transition-colors text-left cursor-pointer"
            >
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Logged-in Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[var(--st-bg)] border-b border-[var(--st-outline-variant)] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--st-surface-low)] dark:bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-xs font-medium text-[var(--st-on-surface)] hover:bg-[var(--st-surface-high)] shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>

            <form onSubmit={handleSearch} className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)] pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, problems, or notes..."
                className="stitch-input pl-9 pr-10 py-1.5 text-xs"
              />
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] stitch-mono text-[10px] text-[var(--st-on-surface-variant)]">
                ⌘K
              </kbd>
            </form>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--st-warning-container)] text-[var(--st-on-warning-container)] text-xs font-medium tabular-nums">
              <Flame className="w-3.5 h-3.5" />
              {user?.streak || 14}d streak
            </span>

            <button
              type="button"
              onClick={() => setDark(!effectiveDark)}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] flex items-center justify-center cursor-pointer"
            >
              {effectiveDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="w-9 h-9 rounded-lg border border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] flex items-center justify-center cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            <Link
              to="/settings"
              className="w-9 h-9 rounded-full bg-[var(--st-primary-container)] text-white text-xs font-semibold flex items-center justify-center shrink-0"
              title={user?.name || "Account Settings"}
            >
              {user?.avatar || (user?.name ? user.name.slice(0, 2).toUpperCase() : "AM")}
            </Link>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
