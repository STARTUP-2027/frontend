"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router";
import { Bell, Flame, Menu, Search, Sparkles } from "lucide-react";
import { useAuth } from "../../app/context/AuthContext";
import { AvatarMenu } from "./AvatarMenu";

export interface TopBarProps {
  collapsed: boolean;
  onOpenMobileMenu: () => void;
}

export function TopBar({ collapsed, onOpenMobileMenu }: TopBarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/courses?q=${encodeURIComponent(q)}`);
    setQuery("");
  };

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 h-14 bg-[var(--nav-bg)] backdrop-blur-md border-b border-[var(--border)] px-4 sm:px-6 flex items-center justify-between gap-3 transition-[left] duration-200 ${
        collapsed ? "lg:left-[76px]" : "lg:left-[260px]"
      }`}
    >
      {/* Left: Mobile Drawer Trigger + Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--elevated)] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <form onSubmit={handleSearch} className="relative max-w-sm w-full hidden sm:block">
          <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, DSA patterns..."
            aria-label="Search platform"
            className="w-full h-8 pl-8 pr-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          />
        </form>
      </div>

      {/* Right: XP / Streak + Notifications + Avatar Dropdown */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--elevated)] border border-[var(--border)] text-xs font-semibold tabular-nums"
          title="Current learning streak"
        >
          <Flame className="w-3.5 h-3.5 text-[var(--warning)]" />
          <span className="text-[var(--text)]">{user?.streak ?? 0}d</span>
        </div>

        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--primary)]/25 text-xs font-semibold tabular-nums"
          title="Total experience points"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
          <span className="text-[var(--primary)]">{(user?.xp ?? 0).toLocaleString()} XP</span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          onClick={() => navigate("/dashboard")}
          className="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--elevated)] text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5" />
        </button>

        <AvatarMenu />
      </div>
    </header>
  );
}
