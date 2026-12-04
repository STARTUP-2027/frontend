"use client";

import React, { useMemo, useState } from "react";
import { astraApi } from "../../lib/api";
import { getDsaProblemSpec } from "./dsaProblemSpecs";

export interface SolverProblem {
  id: string;
  title: string;
  difficulty: string;
  patternName?: string;
  hints?: string[];
  notes?: string;
  companies?: Array<{ id?: string; name: string }>;
}

interface DsaProblemSolverModalProps {
  problem: SolverProblem;
  isSolved: boolean;
  onSolved: (problemId: string, newXp?: number) => void;
  onClose: () => void;
}

type Lang = "javascript" | "python" | "java" | "cpp";

export default function DsaProblemSolverModal({
  problem,
  isSolved,
  onSolved,
  onClose,
}: DsaProblemSolverModalProps) {
  const spec = useMemo(
    () => getDsaProblemSpec(problem.title, problem.patternName, problem.difficulty),
    [problem.title, problem.patternName, problem.difficulty]
  );

  const [language, setLanguage] = useState<Lang>("javascript");
  const [codeByLang, setCodeByLang] = useState<Record<Lang, string>>(spec.starters);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<
    Array<{
      id: string;
      passed: boolean;
      displayInput: string;
      displayExpected: string;
      actualOutput: string;
      error?: string;
    }>
  >([]);
  const [compileError, setCompileError] = useState<string>("");
  const [statusBanner, setStatusBanner] = useState<{ tone: "success" | "error" | "info"; text: string } | null>(null);
  const [showHints, setShowHints] = useState(false);

  const handleLanguageChange = (nextLang: Lang) => {
    setLanguage(nextLang);
    setCompileError("");
    setStatusBanner(null);
  };

  const handleExecute = async (mode: "run" | "submit") => {
    setRunning(true);
    setCompileError("");
    setStatusBanner(null);
    const casesToRun = mode === "run" ? spec.testCases.slice(0, 2) : spec.testCases;

    try {
      const res = await astraApi.runDsaCode({
        problemId: problem.id,
        language,
        code: codeByLang[language],
        mode,
        testCases: casesToRun,
      });

      setResults(res.results || []);
      if (res.compileError) {
        setCompileError(res.compileError);
        setStatusBanner({ tone: "error", text: "Compilation / Runtime error encountered." });
      } else if (res.allPassed) {
        if (mode === "submit") {
          onSolved(problem.id, res.xp);
          setStatusBanner({
            tone: "success",
            text: res.autoSolved
              ? "🎉 Accepted! All test cases passed — automatically marked as Solved (+25 XP)!"
              : "🎉 Accepted! All test cases passed!",
          });
        } else {
          setStatusBanner({
            tone: "info",
            text: "Sample test cases passed! Click Submit Solution to run all tests and mark as Solved.",
          });
        }
      } else {
        const passedCount = (res.results || []).filter((r) => r.passed).length;
        setStatusBanner({
          tone: "error",
          text: `${passedCount} / ${casesToRun.length} test cases passed. Check your logic and try again.`,
        });
      }
    } catch (err: any) {
      setStatusBanner({
        tone: "error",
        text: err?.message || "Execution failed. Please check your code or sign in.",
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-[#080D19] text-[#F5F7FC] flex flex-col">
      {/* Top Solver Header */}
      <header className="h-14 px-4 sm:px-6 border-b border-[#1E2C46] bg-[#111A2B] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border border-[#1E2C46] bg-[#080D19] hover:border-[#2863F2] text-xs font-bold cursor-pointer shrink-0"
          >
            ← Back to Sheet
          </button>
          <h2 className="text-sm sm:text-base font-extrabold truncate">{problem.title}</h2>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase shrink-0 ${
              problem.difficulty.toUpperCase() === "EASY"
                ? "bg-emerald-500/15 text-emerald-400"
                : problem.difficulty.toUpperCase() === "MEDIUM"
                ? "bg-amber-500/15 text-amber-400"
                : "bg-rose-500/15 text-rose-400"
            }`}
          >
            {problem.difficulty}
          </span>
          {isSolved && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#21C99A]/15 text-[#21C99A] border border-[#21C99A]/40 shrink-0">
              ✓ Solved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value as Lang)}
            className="px-3 py-1.5 rounded-xl bg-[#080D19] border border-[#1E2C46] text-xs font-bold text-[#F5F7FC] outline-none"
          >
            <option value="javascript">JavaScript (Node)</option>
            <option value="python">Python 3</option>
            <option value="java">Java 21</option>
            <option value="cpp">C++ (GCC)</option>
          </select>

          <button
            type="button"
            onClick={() =>
              setCodeByLang((prev) => ({ ...prev, [language]: spec.starters[language] }))
            }
            className="hidden sm:inline-flex px-3 py-1.5 rounded-xl border border-[#1E2C46] hover:border-[#9AA8BE] text-xs font-semibold cursor-pointer"
          >
            Reset
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => handleExecute("run")}
            className="px-3.5 py-1.5 rounded-xl bg-[#182338] hover:bg-[#1E2C46] border border-[#2863F2]/40 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {running ? "Running..." : "Run ▶"}
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => handleExecute("submit")}
            className="px-4 py-1.5 rounded-xl bg-[#21C99A] hover:opacity-90 text-slate-950 text-xs font-black cursor-pointer disabled:opacity-50"
          >
            {running ? "Testing..." : "Submit ✓"}
          </button>
        </div>
      </header>

      {/* Split-Pane Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
        {/* Left Pane: Problem Description */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#1E2C46] overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#080D19]">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {problem.patternName && (
              <span className="px-2.5 py-0.5 rounded-md bg-[#2863F2]/15 text-[#58a6ff] font-bold">
                Pattern: {problem.patternName}
              </span>
            )}
            {problem.companies?.slice(0, 3).map((c) => (
              <span key={c.name} className="px-2 py-0.5 rounded-md bg-[#111A2B] border border-[#1E2C46] text-[#9AA8BE]">
                {c.name}
              </span>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#9AA8BE]">Problem Statement</h3>
            <p className="text-sm leading-relaxed text-[#F5F7FC]">{spec.statement}</p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#9AA8BE]">Examples</h3>
            {spec.examples.map((ex, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[#111A2B] border border-[#1E2C46] font-mono text-xs space-y-1">
                <div><span className="text-[#9AA8BE]">Input:</span> {ex.input}</div>
                <div><span className="text-[#21C99A]">Output:</span> {ex.output}</div>
                {ex.explanation && (
                  <div className="text-[11px] text-[#9AA8BE] font-sans pt-0.5">{ex.explanation}</div>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#9AA8BE]">Constraints</h3>
            <ul className="space-y-1 text-xs font-mono text-[#9AA8BE] list-disc pl-5">
              {spec.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          {(problem.hints?.length || problem.notes) && (
            <div className="space-y-2 pt-2 border-t border-[#1E2C46]">
              <button
                type="button"
                onClick={() => setShowHints(!showHints)}
                className="text-xs font-bold text-amber-400 hover:underline cursor-pointer"
              >
                {showHints ? "▾ Hide Hints & Strategy" : "▸ Show Hints & Strategy"}
              </button>
              {showHints && (
                <div className="p-3.5 rounded-xl bg-[#111A2B] border border-amber-500/30 text-xs space-y-1.5 text-[#F5F7FC]">
                  {problem.hints?.map((h, i) => <p key={i}>💡 {h}</p>)}
                  {problem.notes && <p className="text-[#9AA8BE]">{problem.notes}</p>}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Pane: Code Editor & Test Cases */}
        <div className="lg:col-span-7 flex flex-col min-h-0 overflow-hidden bg-[#080D19]">
          {/* Code Editor */}
          <div className="flex-1 min-h-[260px] flex flex-col border-b border-[#1E2C46]">
            <div className="px-4 py-2 bg-[#111A2B] border-b border-[#1E2C46] text-[11px] font-mono text-[#9AA8BE] flex items-center justify-between">
              <span>Editor — {language.toUpperCase()}</span>
              <span>Define solve(...)</span>
            </div>
            <textarea
              value={codeByLang[language]}
              onChange={(e) =>
                setCodeByLang((prev) => ({ ...prev, [language]: e.target.value }))
              }
              spellCheck={false}
              className="flex-1 w-full p-4 bg-[#080D19] text-emerald-300 font-mono text-xs sm:text-sm leading-relaxed outline-none resize-none"
            />
          </div>

          {/* Test Cases & Output Panel */}
          <div className="h-[260px] overflow-y-auto p-4 space-y-3 bg-[#111A2B]/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#9AA8BE]">
                Test Cases &amp; Results
              </span>
              <span className="text-[11px] text-[#9AA8BE]">
                {spec.testCases.length} Total Cases
              </span>
            </div>

            {statusBanner && (
              <div
                className={`p-3 rounded-xl border text-xs font-bold ${
                  statusBanner.tone === "success"
                    ? "bg-[#21C99A]/15 border-[#21C99A]/40 text-[#21C99A]"
                    : statusBanner.tone === "error"
                    ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
                    : "bg-[#2863F2]/15 border-[#2863F2]/40 text-[#58a6ff]"
                }`}
              >
                {statusBanner.text}
              </div>
            )}

            {compileError && (
              <pre className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 font-mono text-xs whitespace-pre-wrap">
                {compileError}
              </pre>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(results.length > 0 ? results : spec.testCases.slice(0, 2).map((tc) => ({ ...tc, passed: undefined as any, actualOutput: "" }))).map((tc, idx) => (
                <div
                  key={tc.id}
                  className={`p-3 rounded-xl border font-mono text-[11px] space-y-1 ${
                    tc.passed === true
                      ? "bg-[#21C99A]/10 border-[#21C99A]/40"
                      : tc.passed === false
                      ? "bg-rose-500/10 border-rose-500/40"
                      : "bg-[#080D19] border-[#1E2C46]"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>Case {idx + 1}</span>
                    {tc.passed === true && <span className="text-[#21C99A]">✓ Passed</span>}
                    {tc.passed === false && <span className="text-rose-400">✕ Failed</span>}
                  </div>
                  <div className="text-[#9AA8BE] truncate">Input: {tc.displayInput}</div>
                  <div className="text-[#9AA8BE] truncate">Expected: {tc.displayExpected}</div>
                  {tc.actualOutput && (
                    <div className={tc.passed ? "text-[#21C99A]" : "text-rose-300"}>
                      Actual: {tc.actualOutput}
                    </div>
                  )}
                  {(tc as any).error && (
                    <div className="text-rose-400">Error: {(tc as any).error}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
