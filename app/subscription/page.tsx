"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../src/app/context/AuthContext";
import { useTheme } from "../../src/app/theme";
import { astraApi } from "../../src/lib/api";
import { SiteNav, SiteFooter } from "../../src/App";
import RouteGuard from "../../src/components/RouteGuard";

export default function SubscriptionPage() {
  const { dark } = useTheme();
  const { user, refreshProfile } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [billingInterval, setBillingInterval] = useState<"monthly" | "annual">("monthly");
  const [planMessage, setPlanMessage] = useState("");
  const [changingPlanId, setChangingPlanId] = useState<string | null>(null);
  const [syncingSub, setSyncingSub] = useState(false);

  useEffect(() => {
    astraApi
      .getSubscriptionPlans()
      .then((res) => Array.isArray(res?.data) && setPlans(res.data))
      .catch(() => {});
  }, []);

  const handleSyncSubscription = async (fromCheckout = false) => {
    setSyncingSub(true);
    try {
      const res = await astraApi.syncMySubscription();
      await refreshProfile();
      if (fromCheckout && res.subscriptionTier === "free") {
        setPlanMessage(
          "Payment completed! Click Sync Subscription again in a moment — if nothing happens or your subscription still does not show, please contact the Admin."
        );
      } else {
        setPlanMessage(res.message);
      }
    } catch (err: any) {
      setPlanMessage(err?.message || "Could not sync with Stripe. Please contact the Admin.");
    } finally {
      setSyncingSub(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      setPlanMessage(
        "Payment completed! Syncing your subscription... If nothing happens or your subscription still does not show, click Sync Subscription or contact the Admin."
      );
      handleSyncSubscription(true);
    } else if (params.get("checkout") === "canceled") {
      setPlanMessage("Stripe Checkout was canceled. Your current plan remains unchanged.");
    }
  }, []);

  const handlePlanChange = async (planId: "free" | "starter" | "pro" | "enterprise") => {
    setChangingPlanId(planId);
    setPlanMessage("");
    try {
      const tierOrder: Record<string, number> = { free: 0, starter: 1, pro: 2, enterprise: 3 };
      const currentTier = user?.subscriptionTier || "free";
      const isDowngrade = planId === "free" || tierOrder[planId] < tierOrder[currentTier];

      if (isDowngrade) {
        const res = await astraApi.changePlan(planId);
        setPlanMessage(res.message);
        await refreshProfile();
      } else {
        const session = await astraApi.createCheckoutSession({
          planId: planId as "starter" | "pro" | "enterprise",
          interval: billingInterval,
        });
        if (session?.url) {
          window.location.href = session.url;
          return;
        }
        setPlanMessage("Unable to start Stripe Checkout session.");
      }
    } catch (err: any) {
      setPlanMessage(err?.message || "Failed to update subscription plan.");
    } finally {
      setChangingPlanId(null);
    }
  };

  return (
    <RouteGuard>
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]`}>
      <SiteNav />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">💳 Subscription &amp; Plan Limits</h1>
            <p className="text-xs text-[var(--muted)] mt-1">
              Manage your Astra Academy plan, Stripe Checkout billing, and sync your subscription status.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!user?.enterpriseOwnerId && (
              <>
                <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setBillingInterval("monthly")}
                    className={`px-2.5 py-1 rounded-lg ${billingInterval === "monthly" ? "bg-blue-600 text-white" : "text-[var(--muted)]"}`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingInterval("annual")}
                    className={`px-2.5 py-1 rounded-lg ${billingInterval === "annual" ? "bg-blue-600 text-white" : "text-[var(--muted)]"}`}
                  >
                    Annual (Save 20%)
                  </button>
                </div>
                <button
                  type="button"
                  disabled={syncingSub}
                  onClick={() => handleSyncSubscription(false)}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] hover:border-blue-500 text-xs font-bold cursor-pointer"
                >
                  {syncingSub ? "Syncing..." : "🔄 Sync Subscription"}
                </button>
              </>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 uppercase">
              Active: {user?.subscriptionTier || "free"}
            </span>
          </div>
        </div>

        {planMessage && (
          <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-xs font-semibold text-blue-600 dark:text-blue-300">
            {planMessage}
          </div>
        )}

        {user?.enterpriseOwnerId ? (
          <div className="p-6 rounded-3xl border border-indigo-500/30 bg-indigo-500/5 space-y-2">
            <h2 className="text-base font-black">
              {user.enterpriseAccessActive
                ? `🏢 Enterprise Seat Active (Admin: ${user.enterpriseOwnerName || "Enterprise Holder"})`
                : "⚠️ Organization Enterprise Subscription Ended"}
            </h2>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              {user.enterpriseAccessActive
                ? "Your subscription and course assignments are managed by your Enterprise subscription holder."
                : "Your Enterprise holder's subscription is no longer active. Contact your organization admin."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((p) => {
              const isCurrent = (user?.subscriptionTier || "free") === p.id;
              const limits = p.limits || {};
              return (
                <div
                  key={p.id}
                  className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 ${
                    isCurrent
                      ? "border-emerald-500 bg-emerald-500/5 shadow-sm"
                      : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black">{p.name}</span>
                      <span className="text-xs font-extrabold text-emerald-500">
                        {p.monthlyPrice === 0
                          ? "Free"
                          : `$${billingInterval === "annual" ? p.annualMonthlyPrice : p.monthlyPrice}/mo`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">{p.tagline}</p>
                    <ul className="text-[11px] space-y-1.5 pt-2 border-t border-[var(--border)]">
                      <li>• Courses: <strong>{limits.maxCoursesAccess === "unlimited" ? "Unlimited" : `${limits.maxCoursesAccess ?? 2} max`}</strong></li>
                      <li>• Daily DSA: <strong>{limits.dailyDsaProblemLimit === "unlimited" ? "Unlimited" : `${limits.dailyDsaProblemLimit ?? 5}/day`}</strong></li>
                      <li>• Certificates: <strong>{limits.verifiedCertificates ? "Verified" : "No"}</strong></li>
                      {p.id === "enterprise" && (
                        <li>• Team Seats: <strong>Up to {limits.maxTeamSeats ?? 50} students</strong></li>
                      )}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={isCurrent || changingPlanId === p.id}
                    onClick={() => handlePlanChange(p.id)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                      isCurrent
                        ? "bg-emerald-600/20 text-emerald-500 cursor-default"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    {isCurrent
                      ? "Current Plan"
                      : changingPlanId === p.id
                      ? "Processing..."
                      : p.id === "free"
                      ? "Downgrade to Free"
                      : `Checkout ${p.name} →`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
    </RouteGuard>
  );
}
