"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Clock, HelpCircle, Play } from "lucide-react";
import { astraApi } from "../../src/lib/api";
import { AppShell } from "../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, PageHeader } from "../../src/components/ui";

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    astraApi
      .getLmsQuizzes()
      .then((res) => Array.isArray(res?.data) && setQuizzes(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <PageHeader
        title="Quizzes & Assessments"
        description="Timed technical quizzes, MCQ/code checkpoints, and final course assessments."
        action={
          <Link to="/arena">
            <Button variant="secondary" size="sm">Open Arena →</Button>
          </Link>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="astra-card p-5 h-36 animate-pulse" />
          ))}
        </div>
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="w-5 h-5" />}
          title="No published quizzes yet"
          description="Assessments created in the Admin Quiz Studio will appear here."
          action={<Link to="/arena"><Button size="sm">Explore Arena Challenges</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <div key={q.id} className="astra-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={q.isFinalAssessment ? "accent" : "primary"}>
                    {q.isFinalAssessment ? "Final Assessment" : "Quiz"}
                  </Badge>
                  <span className="text-xs text-[var(--muted)] inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" /> {q.timeLimitMinutes}m
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[var(--text)]">{q.title}</h2>
                <p className="text-xs text-[var(--muted)] tabular-nums">
                  {q.questionCount} questions · Pass mark {q.passMarkPercent}%
                </p>
              </div>
              <Link to={`/quizzes/${q.id}`}>
                <Button size="sm" leftIcon={<Play className="w-3.5 h-3.5" />} className="w-full">
                  Start Quiz
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
