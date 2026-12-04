"use client";

import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth, type UserRole } from "../app/context/AuthContext";

interface RouteGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireEnterpriseHolder?: boolean;
}

export default function RouteGuard({
  children,
  allowedRoles,
  requireEnterpriseHolder = false,
}: RouteGuardProps) {
  const { user, isLoggedIn, isLoading } = useAuth();
  const navigate = useNavigate();

  const isEnterpriseHolder = Boolean(user?.subscriptionTier === "enterprise" && !user?.enterpriseOwnerId);

  useEffect(() => {
    if (isLoading) return;
    if (!isLoggedIn || !user) {
      navigate("/signin");
      return;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      navigate(user.role === "admin" ? "/admin?tab=dashboard" : "/dashboard");
      return;
    }
    if (requireEnterpriseHolder && !isEnterpriseHolder) {
      navigate("/dashboard");
    }
  }, [isLoading, isLoggedIn, user, allowedRoles, requireEnterpriseHolder, isEnterpriseHolder, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--muted)] text-xs font-semibold">
        Verifying permissions...
      </div>
    );
  }

  if (!isLoggedIn || !user) return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;
  if (requireEnterpriseHolder && !isEnterpriseHolder) return null;

  return <>{children}</>;
}
