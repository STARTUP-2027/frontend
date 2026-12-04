"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Swords } from "lucide-react";
import { astraApi } from "../../../src/lib/api";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, PageHeader } from "../../../src/components/ui";

export default function AdminArenasPage() {
  const [arenas, setArenas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    astraApi
      .getContests({ page: 1, limit: 30 })
      .then((res) => Array.isArray(res?.data) && setArenas(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Arenas"
          description="Manage live coding challenges, 1v1 battle tracks, and XP rewards."
          action={
            <Link to="/arena">
              <Button variant="secondary" size="sm">Open Live Arena →</Button>
            </Link>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="astra-card p-5 h-28 animate-pulse" />
            ))}
          </div>
        ) : arenas.length === 0 ? (
          <EmptyState
            icon={<Swords className="w-5 h-5" />}
            title="No arenas found"
            description="Create a quiz or coding challenge in Quizzes to populate the Arena."
            action={
              <Link to="/admin/quizzes">
                <Button size="sm">Manage Quizzes</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {arenas.map((a) => {
              const xpVal = Number(a.xpReward ?? a.points ?? a.xp ?? 150);
              return (
                <div key={a.id} className="astra-card p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">{a.categoryLabel || a.domain || "Arena"}</Badge>
                    <span className="text-xs font-mono font-bold text-[var(--warning)] tabular-nums">
                      +{xpVal} XP
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text)]">{a.title}</h3>
                  <p className="text-xs text-[var(--muted)]">
                    {a.difficulty || "Intermediate"} · {a.duration || `${a.durationMinutes || 30}m`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </AppShell>
    </RouteGuard>
  );
}
