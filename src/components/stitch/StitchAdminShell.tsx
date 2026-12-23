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
  Megaphone,
  Menu,
  Moon,
  Receipt,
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
  { label: "All Problems", href: "/admin/problems", icon: Code2 },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Orders", href: "/admin/subscriptions", icon: Receipt },
  { label: "Coupons", href: "/admin/coupons", icon: Tag },
  { label: "Certificates", href: "/admin/badges", icon: Award },
  { label: "Sponsor Ads", href: "/admin/ads", icon: Megaphone },
];

export function StitchAdminShell({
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
  const pathname = usePathname() || "/admin";
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href || pathname === `${href}/` : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = async () => {
    await logout();
    navigate("/signin");
  };

  return (
    <div
      className={`stitch-theme ${dark ? "dark" : ""} min-h-screen flex bg-[var(--st-bg)] text-[var(--st-on-surface)]`}
    >
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--st-outline-variant)] bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-low)] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 border-b border-[var(--st-outline-variant)] flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5">
            <AstraLogoMark size={26} />
            <div className="leading-tight">
              <div className="font-semibold text-sm text-[var(--st-on-surface)]">Astra Academy</div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--st-primary)]">
                Admin Console
              </div>
            </div>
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
            Management
          </div>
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
                    ? "bg-[var(--st-primary-container)] text-[var(--st-on-primary-container)]"
                    : "text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)] hover:text-[var(--st-on-surface)]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--st-outline-variant)] space-y-2">
          <Link
            to="/dashboard"
            className="block px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)] hover:text-[var(--st-on-surface)]"
          >
            Switch to Student View
          </Link>
          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-[var(--st-primary-container)] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {user?.avatar || "AD"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--st-on-surface)] truncate">
                {user?.name || "Admin"}
              </div>
              <div className="text-[11px] text-[var(--st-on-surface-variant)]">Administrator</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--st-on-surface-variant)] hover:bg-[var(--st-surface-container)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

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
