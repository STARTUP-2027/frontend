"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AppSidebar } from "./shell/AppSidebar";
import { TopBar } from "./shell/TopBar";

export default function LoggedInSidebar() {
  const pathname = usePathname() || "/";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCoursePlayer = pathname.startsWith("/learn/");

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isCoursePlayer) {
      document.body.classList.remove("astra-sidebar-open", "astra-sidebar-collapsed");
      return;
    }
    document.body.classList.add("astra-sidebar-open");
    if (collapsed) {
      document.body.classList.add("astra-sidebar-collapsed");
    } else {
      document.body.classList.remove("astra-sidebar-collapsed");
    }
    return () => {
      document.body.classList.remove("astra-sidebar-open", "astra-sidebar-collapsed");
    };
  }, [collapsed, isCoursePlayer]);

  if (isCoursePlayer) return null;

  return (
    <>
      <AppSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <TopBar collapsed={collapsed} onOpenMobileMenu={() => setMobileOpen(true)} />
    </>
  );
}
