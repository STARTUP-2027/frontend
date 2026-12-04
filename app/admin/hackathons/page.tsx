"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Trophy } from "lucide-react";
import { astraApi } from "../../../src/lib/api";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, PageHeader } from "../../../src/components/ui";

export default function AdminHackathonsPage() {
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    astraApi
      .getContests({ page: 1, limit: 30 })
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setHackathons(res.data.filter((c: any) => c.type !== "quiz"));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Hackathons"
          description="Schedule timed coding sprints, manage test cases, and review scoreboards."
          action={
            <Link to="/admin/quizzes">
              <Button size="sm">+ New Hackathon</Button>
            </Link>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="astra-card p-5 h-28 animate-pulse" />
            ))}
          </div>
        ) : hackathons.length === 0 ? (
          <EmptyState
            icon={<Trophy className="w-5 h-5" />}
            title="No hackathons scheduled yet"
            description="Publish a timed coding sprint from the Quiz & Hackathon Studio."
            action={
              <Link to="/admin/quizzes">
                <Button size="sm">Open Studio</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hackathons.map((h) => {
              const xpVal = Number(h.xpReward ?? h.points ?? h.xp ?? 200);
              return (
                <div key={h.id} className="astra-card p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">{h.difficulty || "Intermediate"}</Badge>
                    <span className="text-xs font-mono font-bold text-[var(--warning)] tabular-nums">
                      +{xpVal} XP
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text)]">{h.title}</h3>
                  <p className="text-xs text-[var(--muted)]">
                    {h.duration || `${h.durationMinutes || 45}m`} · {h.participants || 0} participants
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
