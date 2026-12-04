"use client";

import React from "react";
import { Link, useNavigate } from "react-router";
import { CreditCard, LogOut, Settings, User as UserIcon } from "lucide-react";
import { useAuth } from "../../app/context/AuthContext";
import { Dropdown } from "../ui/Dropdown";
import { ThemeToggle } from "../ui/ThemeToggle";

export function AvatarMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials =
    user?.avatar ||
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    "AA";

  return (
    <Dropdown
      align="right"
      trigger={
        <button
          type="button"
          aria-label="Open user menu"
          className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <span className="w-7 h-7 rounded-full bg-[var(--primary)] text-[#F8FAFC] text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </span>
          <span className="hidden sm:inline text-xs font-semibold text-[var(--text)] max-w-[110px] truncate">
            {user?.name || "Account"}
          </span>
        </button>
      }
    >
      <div className="px-3 py-2 border-b border-[var(--border)] mb-1">
        <div className="text-xs font-bold text-[var(--text)] truncate">{user?.name}</div>
        <div className="text-[11px] text-[var(--muted)] truncate">{user?.email}</div>
      </div>

      <Link
        to="/profile"
        role="menuitem"
        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--elevated)] transition-colors"
      >
        <UserIcon className="w-3.5 h-3.5 text-[var(--muted)]" />
        <span>Profile</span>
      </Link>

      <Link
        to="/settings"
        role="menuitem"
        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--elevated)] transition-colors"
      >
        <Settings className="w-3.5 h-3.5 text-[var(--muted)]" />
        <span>Settings</span>
      </Link>

      <Link
        to="/subscription"
        role="menuitem"
        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--elevated)] transition-colors"
      >
        <CreditCard className="w-3.5 h-3.5 text-[var(--muted)]" />
        <span>Billing</span>
      </Link>

      <div className="px-3 py-2 my-1 border-y border-[var(--border)] flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">Theme</span>
        <div onClick={(e) => e.stopPropagation()}>
          <ThemeToggle compact />
        </div>
      </div>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          logout();
          navigate("/");
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Sign out</span>
      </button>
    </Dropdown>
  );
}
