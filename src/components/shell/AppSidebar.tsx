"use client";

import React from "react";
import { Link } from "react-router";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Award,
  BarChart3,
  Book,
  BookCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Code,
  CreditCard,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Map,
  Settings,
  Swords,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import { useAuth } from "../../app/context/AuthContext";
import AstraLogoMark from "../../app/components/AstraLogoMark";
import { ROLE_SIDEBAR, resolveUserRole } from "../../config/roles";

const ICON_MAP: Record<string, React.ReactNode> = {
  "layout-dashboard": <LayoutDashboard className="w-4 h-4 shrink-0" />,
  "graduation-cap": <GraduationCap className="w-4 h-4 shrink-0" />,
  book: <Book className="w-4 h-4 shrink-0" />,
  map: <Map className="w-4 h-4 shrink-0" />,
  code: <Code className="w-4 h-4 shrink-0" />,
  swords: <Swords className="w-4 h-4 shrink-0" />,
  terminal: <Terminal className="w-4 h-4 shrink-0" />,
  "file-text": <FileText className="w-4 h-4 shrink-0" />,
  award: <Award className="w-4 h-4 shrink-0" />,
  "building-2": <Building2 className="w-4 h-4 shrink-0" />,
  users: <Users className="w-4 h-4 shrink-0" />,
  "book-check": <BookCheck className="w-4 h-4 shrink-0" />,
  "bar-chart-3": <BarChart3 className="w-4 h-4 shrink-0" />,
  "credit-card": <CreditCard className="w-4 h-4 shrink-0" />,
  "help-circle": <HelpCircle className="w-4 h-4 shrink-0" />,
  trophy: <Trophy className="w-4 h-4 shrink-0" />,
  settings: <Settings className="w-4 h-4 shrink-0" />,
};

export interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AppSidebarProps) {
  const { user } = useAuth();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();

  const role = resolveUserRole(user);
  const groups = ROLE_SIDEBAR[role];
  const currentTab = searchParams.get("tab") || "";
  const homeHref = role === "admin" ? "/admin?tab=dashboard" : "/dashboard";

  const isItemActive = (href: string, matchPrefix?: string) => {
    if (href.includes("?tab=")) {
      const targetTab = href.split("?tab=")[1];
      return pathname === "/admin" && (currentTab === targetTab || (!currentTab && targetTab === "dashboard"));
    }
    if (href.includes("#")) {
      return pathname === href.split("#")[0];
    }
    if (matchPrefix) {
      return pathname === matchPrefix || pathname.startsWith(`${matchPrefix}/`);
    }
    return pathname === href;
  };

  const roleLabel =
    role === "admin"
      ? "Platform Admin"
      : role === "enterprise"
      ? "Enterprise Manager"
      : user?.enterpriseOwnerId
      ? "Team Member"
      : "Student";

  return (
    <>
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"
          onClick={onCloseMobile}
        />
      )}

      <aside
        aria-label="Primary Sidebar"
        className={`fixed top-0 left-0 bottom-0 z-50 bg-[var(--sidebar)] border-r border-[var(--border)] flex flex-col transition-[width,transform] duration-200 ${
          collapsed ? "lg:w-[76px]" : "lg:w-[260px]"
        } ${mobileOpen ? "translate-x-0 w-[260px]" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Top Brand + Collapse Button */}
        <div className="h-14 px-3.5 border-b border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
          <Link to={homeHref} className="flex items-center gap-2.5 min-w-0">
            <AstraLogoMark size={28} />
            {!collapsed && (
              <span className="font-bold text-sm tracking-tight text-[var(--text)] truncate">
                Astra <span className="text-[var(--primary)]">Academy</span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)] text-[var(--muted)] hover:text-[var(--text)] items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Scroll-Isolated Nav List */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5 no-scrollbar">
          {groups.map((grp) => (
            <div key={grp.id} className="space-y-1">
              {!collapsed && (
                <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
                  {grp.label}
                </div>
              )}
              {grp.items.map((item) => {
                const active = isItemActive(item.href, item.matchPrefix);
                return (
                  <Link
                    key={item.id}
                    to={item.href}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={`group relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                      active
                        ? "bg-[rgba(99,102,241,0.15)] text-[var(--text)] font-semibold"
                        : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--elevated)]/60"
                    } ${collapsed ? "justify-center px-2" : ""}`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[var(--primary)]"
                      />
                    )}
                    <span className={active ? "text-[var(--primary)]" : ""}>
                      {ICON_MAP[item.icon] || <Book className="w-4 h-4 shrink-0" />}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {collapsed && (
                      <span className="hidden group-hover:block fixed left-[84px] px-2.5 py-1 rounded-lg bg-[var(--elevated)] border border-[var(--border)] text-[var(--text)] text-xs font-semibold whitespace-nowrap z-50 pointer-events-none">
                        {item.label}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom User Mini-Card linking to /profile */}
        <div className="p-2.5 border-t border-[var(--border)] shrink-0 bg-[var(--sidebar)]">
          <Link
            to="/profile"
            onClick={onCloseMobile}
            title={collapsed ? `${user?.name || "Profile"} (${roleLabel})` : undefined}
            className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-[var(--elevated)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[#F8FAFC] font-bold text-xs flex items-center justify-center shrink-0">
              {user?.avatar || "AA"}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[var(--text)] truncate">
                  {user?.name || "Learner"}
                </div>
                <div className="text-[11px] text-[var(--muted)] truncate">{roleLabel}</div>
              </div>
            )}
          </Link>
        </div>
      </aside>
    </>
  );
}
