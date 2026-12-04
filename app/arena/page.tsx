"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Award, HelpCircle, Swords, Trophy } from "lucide-react";
import { astraApi } from "../../src/lib/api";
import { AppShell } from "../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, PageHeader } from "../../src/components/ui";

export default function ArenaHubPage() {
  const [contests, setContests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    astraApi
      .getContests({ page: 1, limit: 12 })
      .then((res) => {
        if (Array.isArray(res?.data)) setContests(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const modes = [
    {
      title: "Quizzes & Benchmarks",
      description: "Timed architectural and language fundamentals quizzes.",
      href: "/quizzes",
      icon: <HelpCircle className="w-5 h-5" />,
      cta: "Open Quizzes",
    },
    {
      title: "Speed Hackathons",
      description: "Multi-problem coding sprints with live scoreboard rankings.",
      href: "/hackathons",
      icon: <Trophy className="w-5 h-5" />,
      cta: "Join Hackathons",
    },
    {
      title: "1v1 Code Battle",
      description: "Head-to-head real-time algorithmic duels.",
      href: "/battle",
      icon: <Swords className="w-5 h-5" />,
      cta: "Enter 1v1 Battle",
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Arena"
        description="Compete in quizzes, timed hackathons, and real-time 1v1 code battles."
        action={
          <Link to="/battle">
            <Button size="sm">Start 1v1 Duel</Button>
          </Link>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modes.map((m) => (
          <div key={m.title} className="astra-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center">
                {m.icon}
              </div>
              <h2 className="text-base font-bold text-[var(--text)]">{m.title}</h2>
              <p className="text-sm text-[var(--muted)]">{m.description}</p>
            </div>
            <Link to={m.href}>
              <Button variant="secondary" size="sm" className="w-full">
                {m.cta}
              </Button>
            </Link>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text)]">Active Challenges</h2>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="astra-card p-5 h-32 animate-pulse" />
            ))}
          </div>
        ) : contests.length === 0 ? (
          <EmptyState
            icon={<Award className="w-5 h-5" />}
            title="No active arena challenges yet"
            description="Check back soon for scheduled hackathons and benchmark quizzes."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contests.map((c) => {
              const xpVal = Number(c.xpReward ?? c.points ?? c.xp ?? 150);
              return (
                <div key={c.id} className="astra-card p-5 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary">{c.categoryLabel || c.domain || "Arena"}</Badge>
                      <span className="text-xs font-mono font-bold text-[var(--warning)] tabular-nums">
                        +{xpVal} XP
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text)]">{c.title}</h3>
                    <p className="text-xs text-[var(--muted)]">
                      {c.difficulty || "Intermediate"} · {c.duration || `${c.durationMinutes || 30}m`}
                    </p>
                  </div>
                  <Link to={c.type === "quiz" ? "/quizzes" : "/hackathons"}>
                    <Button variant="outline" size="sm" className="w-full">
                      View Challenge
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </AppShell>
  );
}
