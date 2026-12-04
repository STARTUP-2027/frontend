"use client";

import { useEffect, useState } from "react";
import { CreditCard, RefreshCw, Save } from "lucide-react";
import { astraApi } from "../../../src/lib/api";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, Input, PageHeader, useToast } from "../../../src/components/ui";

export default function AdminSubscriptionsPage() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { monthlyPrice: string; annualMonthlyPrice: string; maxCourses: string; dailyDsa: string; maxSeats: string }>>({});
  const [syncing, setSyncing] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadPlans = () => {
    astraApi
      .getSubscriptionPlans()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setPlans(res.data);
          const nextDrafts: Record<string, any> = {};
          for (const p of res.data) {
            nextDrafts[p.id] = {
              monthlyPrice: String(p.monthlyPrice ?? 0),
              annualMonthlyPrice: String(p.annualMonthlyPrice ?? p.monthlyPrice ?? 0),
              maxCourses: String(p.limits?.maxCoursesAccess ?? 2),
              dailyDsa: String(p.limits?.dailyDsaProblemLimit ?? 5),
              maxSeats: String(p.limits?.maxTeamSeats ?? 50),
            };
          }
          setDrafts(nextDrafts);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await astraApi.syncPlansToStripe();
      await astraApi.pullPlansFromStripe();
      toast("Synced all plans and prices with Stripe.", "success");
      loadPlans();
    } catch (e: any) {
      toast(e?.message || "Stripe sync failed.", "error");
    } finally {
      setSyncing(false);
    }
  };

  const handleSavePlan = async (p: any) => {
    const d = drafts[p.id];
    if (!d) return;
    setSavingId(p.id);
    try {
      await astraApi.updateSubscriptionPlan(p.id, {
        monthlyPrice: Number(d.monthlyPrice),
        annualMonthlyPrice: Number(d.annualMonthlyPrice),
        limits: {
          ...(p.limits || {}),
          maxCoursesAccess: d.maxCourses === "unlimited" ? "unlimited" : Number(d.maxCourses) || 2,
          dailyDsaProblemLimit: d.dailyDsa === "unlimited" ? "unlimited" : Number(d.dailyDsa) || 5,
          ...(p.id === "enterprise" ? { maxTeamSeats: Number(d.maxSeats) || 50 } : {}),
        },
      });
      toast(`${p.name} updated in PostgreSQL.`, "success");
      loadPlans();
    } catch (e: any) {
      toast(e?.message || "Failed to update plan.", "error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Subscriptions"
          description="Single source of truth for public pricing, annual discounts, limits, and Stripe sync."
          action={
            <Button
              size="sm"
              loading={syncing}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={handleSync}
            >
              Sync with Stripe
            </Button>
          }
        />

        {plans.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="w-5 h-5" />}
            title="No subscription plans loaded"
            description="Check your backend connection or sync plans from Stripe."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((p) => {
              const d = drafts[p.id] || {
                monthlyPrice: String(p.monthlyPrice ?? 0),
                annualMonthlyPrice: String(p.annualMonthlyPrice ?? 0),
                maxCourses: "2",
                dailyDsa: "5",
                maxSeats: "50",
              };
              return (
                <div key={p.id} className="astra-card p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--text)]">{p.name}</h3>
                    <Badge variant={p.id === "enterprise" ? "accent" : p.id === "pro" ? "primary" : "neutral"}>
                      {p.id.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--muted)]">{p.tagline}</p>

                  <div className="space-y-2 pt-1">
                    <Input
                      label="Monthly ($)"
                      type="number"
                      value={d.monthlyPrice}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [p.id]: { ...d, monthlyPrice: e.target.value } }))
                      }
                    />
                    <Input
                      label="Annual ($/mo)"
                      type="number"
                      value={d.annualMonthlyPrice}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [p.id]: { ...d, annualMonthlyPrice: e.target.value } }))
                      }
                    />
                    <Input
                      label="Courses Limit"
                      value={d.maxCourses}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [p.id]: { ...d, maxCourses: e.target.value } }))
                      }
                    />
                    <Input
                      label="Daily DSA Limit"
                      value={d.dailyDsa}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [p.id]: { ...d, dailyDsa: e.target.value } }))
                      }
                    />
                    {p.id === "enterprise" && (
                      <Input
                        label="Team Seats"
                        type="number"
                        value={d.maxSeats}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [p.id]: { ...d, maxSeats: e.target.value } }))
                        }
                      />
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    loading={savingId === p.id}
                    leftIcon={<Save className="w-3.5 h-3.5" />}
                    onClick={() => handleSavePlan(p)}
                  >
                    Save Plan
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </AppShell>
    </RouteGuard>
  );
}
