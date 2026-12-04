"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Lock, Map, Play } from "lucide-react";
import { astraApi } from "../../src/lib/api";
import { useCourses } from "../../src/app/context/CourseContext";
import { AppShell } from "../../src/components/shell/AppShell";
import { Badge, Button, PageHeader } from "../../src/components/ui";

export default function LearningPathsPage() {
  const { courses, getCourseProgress } = useCourses();
  const [paths, setPaths] = useState<any[]>([]);

  useEffect(() => {
    astraApi
      .getLearningPaths()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setPaths(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const displayPaths =
    paths.length > 0
      ? paths
      : [
          {
            id: "ai-architect",
            title: "AI & Autonomous Agent Engineer",
            description: "Ordered track from vector pipelines to multi-agent systems.",
            level: "Intermediate → Advanced",
            courses: courses.slice(0, 3).map((c, idx) => ({
              courseId: c.id,
              courseTitle: c.title,
              duration: c.duration,
              level: c.level,
              orderIndex: idx,
              progressPercent: getCourseProgress(c.id).percentage,
              unlocked: idx === 0 || getCourseProgress(courses[idx - 1]?.id).percentage >= 100,
            })),
          },
        ];

  return (
    <AppShell>
      <PageHeader
        title="Learning Paths"
        description="Structured, prerequisite-ordered tracks to guide you from fundamentals to mastery."
      />

      <div className="space-y-6">
        {displayPaths.map((p) => (
          <section key={p.id} className="astra-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center">
                  <Map className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[var(--text)]">{p.title}</h2>
                  <p className="text-xs text-[var(--muted)]">{p.description}</p>
                </div>
              </div>
              <Badge variant="primary">{p.level}</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {p.courses.map((c: any, idx: number) => (
                <div key={c.courseId} className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--muted)]">Step {idx + 1}</span>
                      <Badge variant={c.unlocked ? "success" : "neutral"}>
                        {c.unlocked ? `${c.progressPercent}%` : "Locked"}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text)] line-clamp-2">{c.courseTitle}</h3>
                    <p className="text-xs text-[var(--muted)] tabular-nums">{c.level} · {c.duration}</p>
                  </div>

                  {c.unlocked ? (
                    <Link to={`/courses/${c.courseId}`}>
                      <Button size="sm" variant="secondary" leftIcon={<Play className="w-3.5 h-3.5" />} className="w-full">
                        {c.progressPercent > 0 ? "Continue" : "Start Step"}
                      </Button>
                    </Link>
                  ) : (
                    <Button size="sm" variant="outline" disabled leftIcon={<Lock className="w-3.5 h-3.5" />} className="w-full">
                      Complete Previous Step
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
