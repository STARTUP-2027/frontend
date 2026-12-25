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
  LayoutDashboard,
  Megaphone,
  Menu,
  Moon,
  Receipt,
  Search,
  ShieldCheck,
  Sun,
  Tag,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "../../app/theme";
import { useAuth } from "../../app/context/AuthContext";
import AstraLogoMark from "../../app/components/AstraLogoMark";
import "../../styles/stitch-theme.css";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Problems", href: "/admin/problems", icon: Code2 },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Orders", href: "/admin/subscriptions", icon: Receipt },
  { label: "Coupons", href: "/admin/coupons", icon: Tag },
  { label: "Certificates", href: "/admin/badges", icon: Award },
  { label: "Ad Placements", href: "/admin/ads", icon: Megaphone },
];

export function StitchAdminShell({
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
  const pathname = usePathname() || "/admin";
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveDark = mounted && dark;

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href || pathname === `${href}/`
      : pathname === href || pathname.startsWith(`${href}/`);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/admin/users`);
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
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-[var(--st-outline-variant)] bg-[var(--st-surface-low)] dark:bg-[var(--st-surface-lowest)] p-4 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2 py-1">
            <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
              <AstraLogoMark size={26} />
              <span className="font-semibold text-sm text-[var(--st-on-surface)] truncate">
                Astra Academy
              </span>
              <span className="stitch-badge stitch-badge-primary text-[10px] px-1.5 py-0.5">
                Admin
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
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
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
              <span className="text-xs font-semibold text-[var(--st-on-surface)]">
                Sandbox Fleet
              </span>
              <span className="stitch-badge stitch-badge-easy text-[10px]">Healthy</span>
            </div>
            <div className="text-[11px] text-[var(--st-on-surface-variant)]">
              6 runtimes · 99.98% uptime
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-container)]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Website</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/signin");
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)] hover:bg-[var(--st-surface-container)] text-left cursor-pointer"
            >
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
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

            <form onSubmit={handleSearch} className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)] pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users, orders, or problems..."
                className="stitch-input pl-9 pr-10 py-1.5 text-xs"
              />
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] stitch-mono text-[10px] text-[var(--st-on-surface-variant)]">
                ⌘K
              </kbd>
            </form>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--st-primary-container)]/15 text-[var(--st-primary)] text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Super Admin
            </span>

            <button
              type="button"
              onClick={() => setDark(!effectiveDark)}
              aria-label="Toggle theme"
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

            <div
              className="w-9 h-9 rounded-full bg-[var(--st-primary-container)] text-white text-xs font-semibold flex items-center justify-center shrink-0"
              title={user?.name || "Admin"}
            >
              {user?.avatar || "SC"}
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
