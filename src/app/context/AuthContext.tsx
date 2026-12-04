"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { astraApi, setStoredAccessToken, getStoredAccessToken } from "../../lib/api";
import { resolveUserRole } from "../../config/roles";

function syncRoleCookie(user: UserProfile | null) {
  if (typeof document === "undefined") return;
  if (!user) {
    document.cookie = "astra_role=; path=/; max-age=0; SameSite=Lax";
    return;
  }
  const effectiveRole = resolveUserRole(user);
  document.cookie = `astra_role=${effectiveRole}; path=/; max-age=604800; SameSite=Lax`;
}

export type UserRole = "student" | "instructor" | "admin" | "visitor";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  title: string;
  xp: number;
  streak: number;
  subscriptionTier?: "free" | "starter" | "pro" | "enterprise";
  enrolledCourseIds: string[];
  completedLessonIds: string[];
  isTrialActive?: boolean;
  trialDaysLeft?: number;
  stripeCustomerId?: string | null;
  enterpriseOwnerId?: string | null;
  enterpriseOwnerName?: string | null;
  enterpriseAccessActive?: boolean;
}

export interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (
    email: string,
    pass: string
  ) => Promise<{ success: boolean; message?: string; role?: UserRole; redirectTo?: string }>;
  register: (
    name: string,
    email: string,
    pass: string,
    accountType?: "student" | "team"
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  switchRole: (newRole: "student" | "admin" | "visitor") => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateUserStats: (xpDelta: number, lessonId?: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function normalizeUser(raw: any): UserProfile {
  return {
    id: raw.id,
    email: raw.email,
    name: raw.name,
    role: (raw.role || raw.role_id || "student") as UserRole,
    avatar: raw.avatar || "AA",
    title: raw.title || "Astra Academy Learner",
    xp: Number(raw.xp || 0),
    streak: Number(raw.streak || 0),
    subscriptionTier: raw.subscriptionTier || raw.subscription_tier || "free",
    enrolledCourseIds: Array.isArray(raw.enrolledCourseIds) ? raw.enrolledCourseIds : [],
    completedLessonIds: Array.isArray(raw.completedLessonIds) ? raw.completedLessonIds : [],
    isTrialActive: Boolean(raw.isTrialActive ?? raw.is_trial_active),
    stripeCustomerId: raw.stripeCustomerId || raw.stripe_customer_id || null,
    enterpriseOwnerId: raw.enterpriseOwnerId || raw.enterprise_owner_id || null,
    enterpriseOwnerName: raw.enterpriseOwnerName || null,
    enterpriseAccessActive: Boolean(raw.enterpriseAccessActive),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProfile = async () => {
    try {
      const res = await astraApi.getProfile();
      if (res?.user) {
        const normalized = normalizeUser(res.user);
        setUser(normalized);
        syncRoleCookie(normalized);
      }
    } catch {
      setUser(null);
      syncRoleCookie(null);
      setStoredAccessToken(null);
    }
  };

  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    refreshProfile().finally(() => setIsLoading(false));
  }, []);

  const login = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; message?: string; role?: UserRole; redirectTo?: string }> => {
    try {
      const res = await astraApi.login({ email: email.trim(), pass: pass.trim() });
      if (res?.accessToken) {
        setStoredAccessToken(res.accessToken);
      }
      await refreshProfile();
      const loggedRole = (res?.user?.role_id || res?.user?.role || "student") as UserRole;
      const effectiveRole = resolveUserRole({
        role: loggedRole,
        subscriptionTier: res?.user?.subscription_tier || res?.user?.subscriptionTier,
        enterpriseOwnerId: res?.user?.enterprise_owner_id || res?.user?.enterpriseOwnerId,
      });
      const redirectTo =
        effectiveRole === "admin" ? "/admin" : effectiveRole === "enterprise" ? "/team" : "/dashboard";
      return { success: true, role: loggedRole, redirectTo };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || "Invalid email or password",
      };
    }
  };

  const register = async (
    name: string,
    email: string,
    pass: string,
    accountType: "student" | "team" = "student"
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await astraApi.register({
        name: name.trim(),
        email: email.trim(),
        password: pass.trim(),
        accountType,
      });
      if (res?.accessToken) {
        setStoredAccessToken(res.accessToken);
      }
      await refreshProfile();
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || "Registration failed",
      };
    }
  };

  const logout = async () => {
    try {
      await astraApi.logout();
    } catch {
      // ignore network error on logout
    }
    setStoredAccessToken(null);
    setUser(null);
    syncRoleCookie(null);
  };

  const switchRole = async (newRole: "student" | "admin" | "visitor") => {
    if (newRole === "visitor") {
      await logout();
      return;
    }
    if (newRole === "student") {
      await login("student@astra.edu", "student123");
      return;
    }
    if (newRole === "admin") {
      await login("admin@astra.edu", "admin123");
    }
  };

  const updateUserStats = (xpDelta: number, lessonId?: string) => {
    setUser((prev) => {
      if (!prev) return null;
      const completed =
        lessonId && !prev.completedLessonIds.includes(lessonId)
          ? [...prev.completedLessonIds, lessonId]
          : prev.completedLessonIds;
      return {
        ...prev,
        xp: prev.xp + xpDelta,
        completedLessonIds: completed,
      };
    });
  };

  const role: UserRole = user ? user.role : "visitor";
  const isLoggedIn = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoggedIn,
        isLoading,
        login,
        register,
        logout,
        switchRole,
        refreshProfile,
        updateUserStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
