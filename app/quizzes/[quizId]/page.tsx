"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Link } from "react-router";
import { Award, CheckCircle2, Clock, XCircle } from "lucide-react";
import { astraApi } from "../../../src/lib/api";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { Badge, Button, PageHeader, useToast } from "../../../src/components/ui";

export default function QuizRunnerPage() {
  const params = useParams();
  const quizId = String(params?.quizId || "");
  const { toast } = useToast();

  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (!quizId) return;
    astraApi
      .getLmsQuiz(quizId)
      .then((res) => {
        if (res?.success && res?.data) {
          setQuiz(res.data);
          setSecondsLeft((res.data.timeLimitMinutes || 20) * 60);
        }
      })
      .catch(() => {});
  }, [quizId]);

  useEffect(() => {
    if (!quiz || result || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [quiz, result, secondsLeft]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await astraApi.submitLmsQuiz(quizId, answers);
      if (res?.success && res?.data) {
        setResult(res.data);
        toast(res.data.passed ? "Quiz passed!" : "Quiz submitted.", res.data.passed ? "success" : "info");
      }
    } catch (err: any) {
      toast(err?.message || "Could not submit quiz.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <RouteGuard>
      <AppShell>
        <PageHeader
          title={quiz?.title || "Assessment"}
          description={
            quiz
              ? `Pass mark: ${quiz.passMarkPercent}% · Attempts used: ${quiz.attemptsUsed}/${quiz.maxAttempts}`
              : "Loading quiz..."
          }
          action={
            quiz && !result && (
              <Badge variant="warning">
                <Clock className="w-3.5 h-3.5" /> {mins}:{secs}
              </Badge>
            )
          }
        />

        {result ? (
          <div className="space-y-6">
            <div className="astra-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Badge variant={result.passed ? "success" : "danger"}>
                  {result.passed ? "PASSED" : "NOT PASSED"}
                </Badge>
                <h2 className="text-2xl font-bold text-[var(--text)] tabular-nums">
                  Score: {result.scorePercent}%
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Attempts used: {result.attemptsUsed} / {result.maxAttempts}
                </p>
              </div>

              {result.issuedCertificateId && (
                <div className="p-4 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--success)]">
                    <Award className="w-4 h-4" /> Certificate &amp; Badge Issued!
                  </div>
                  <Link to={`/verify/${result.issuedCertificateId}`}>
                    <Button size="sm">View Credential ({result.issuedCertificateId})</Button>
                  </Link>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {result.review?.map((r: any, idx: number) => (
                <div key={r.questionId} className="astra-card p-5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-bold text-[var(--text)]">
                      {idx + 1}. {r.prompt}
                    </div>
                    {r.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                    )}
                  </div>
                  {r.explanation && <p className="text-xs text-[var(--muted)]">{r.explanation}</p>}
                </div>
              ))}
            </div>
          </div>
        ) : quiz ? (
          <div className="space-y-4">
            {quiz.questions?.map((q: any, idx: number) => (
              <div key={q.id} className="astra-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text)]">
                    {idx + 1}. {q.prompt}
                  </span>
                  <Badge variant="neutral">{q.points} pts</Badge>
                </div>

                {q.questionType === "code" ? (
                  <textarea
                    rows={5}
                    value={answers[q.id] ?? q.starterCode ?? ""}
                    onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                    className="w-full p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
                  />
                ) : (
                  <div className="space-y-2">
                    {(q.options || []).map((opt: string) => {
                      const isMulti = q.questionType === "multi_select";
                      const selected = isMulti
                        ? Array.isArray(answers[q.id]) && answers[q.id].includes(opt)
                        : answers[q.id] === opt;
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                            selected
                              ? "border-[var(--primary)] bg-[var(--accent-soft)] text-[var(--text)] font-semibold"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                          }`}
                        >
                          <input
                            type={isMulti ? "checkbox" : "radio"}
                            name={q.id}
                            checked={selected}
                            onChange={() => {
                              if (isMulti) {
                                const prev = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                                const next = prev.includes(opt)
                                  ? prev.filter((x: string) => x !== opt)
                                  : [...prev, opt];
                                setAnswers((p) => ({ ...p, [q.id]: next }));
                              } else {
                                setAnswers((p) => ({ ...p, [q.id]: opt }));
                              }
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            <div className="flex justify-end">
              <Button size="lg" loading={submitting} onClick={handleSubmit}>
                Submit Assessment
              </Button>
            </div>
          </div>
        ) : (
          <div className="astra-card p-8 text-center text-sm text-[var(--muted)]">Loading assessment...</div>
        )}
      </AppShell>
    </RouteGuard>
  );
}
