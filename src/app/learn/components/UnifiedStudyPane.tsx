"use client";

import React, { useState } from "react";
import type { NavigableItem } from "../types";
import type { ContentBlock, QuizQuestion } from "../../context/CourseContext";
import DynamicBlockRenderer from "../../../components/DynamicBlockRenderer";

interface UnifiedStudyPaneProps {
  courseTitle: string;
  activeItem?: NavigableItem;
  activeIndex: number;
  totalItems: number;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
  isCompleted: boolean;
  onPrev: () => void;
  onNext: () => void;
  onCompleteLesson: () => void;
  // Code Lab
  userCode: string;
  setUserCode: (code: string) => void;
  codeOutput: string;
  isRunningCode: boolean;
  labPassed: boolean;
  onRunLabCode: () => void;
  onResetStarter: () => void;
}

export default function UnifiedStudyPane({
  courseTitle,
  activeItem,
  activeIndex,
  totalItems,
  isSidebarOpen,
  onOpenSidebar,
  isCompleted,
  onPrev,
  onNext,
  onCompleteLesson,
  userCode,
  setUserCode,
  codeOutput,
  isRunningCode,
  labPassed,
  onRunLabCode,
  onResetStarter,
}: UnifiedStudyPaneProps) {
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [quizFeedbackVisible, setQuizFeedbackVisible] = useState<Record<string, boolean>>({});
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  if (!activeItem) {
    return (
      <div className="flex-1 flex items-center justify-center p-10 text-sm text-[var(--muted)]">
        Select a module or lesson from the Course Outline on the left to begin studying.
      </div>
    );
  }

  const getEmbedUrl = (url?: string) => {
    if (!url) return "";
    if (url.includes("embed/")) return url;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|v\/))([\w-]{11})/);
    return match?.[1] ? `https://www.youtube.com/embed/${match[1]}` : url;
  };

  const renderFlowchartDiagram = (code?: string, title?: string) => {
    const lines = (code || "").split("\n").filter((l) => l.includes("->"));
    if (lines.length === 0) return null;

    const cleanNode = (raw: string) => {
      const quoted = raw.match(/"([^"]+)"/);
      if (quoted?.[1]) return quoted[1];
      return raw.replace(/[\[\](){}"]/g, "").trim();
    };

    return (
      <div className="p-5 rounded-2xl bg-[#0d1117] border border-[#30363d] text-slate-200 space-y-4 shadow-md">
        <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-[#21262d]">
          <span className="font-mono flex items-center gap-2 font-bold text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            {title || "Architecture Flowchart"}
          </span>
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
            Interactive Diagram
          </span>
        </div>

        <div className="flex flex-col items-center gap-2 py-2">
          {lines.map((line, idx) => {
            const parts = line.split(/-->|->/).map(cleanNode);
            const source = parts[0] || "Step";
            const target = parts[1] || "Next";

            return (
              <div key={idx} className="flex flex-col items-center w-full max-w-md">
                <div className="w-full px-4 py-2.5 rounded-xl bg-[#161b22] border border-cyan-500/40 text-center font-mono text-xs font-bold text-cyan-200 shadow-xs">
                  {source}
                </div>
                <div className="h-5 w-0.5 bg-gradient-to-b from-cyan-400 to-blue-500 relative my-0.5">
                  <span className="absolute -bottom-1.5 -left-1 text-[10px] text-blue-400">▼</span>
                </div>
                {idx === lines.length - 1 && (
                  <div className="w-full px-4 py-2.5 rounded-xl bg-[#161b22] border border-blue-500/40 text-center font-mono text-xs font-bold text-blue-200 shadow-xs">
                    {target}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const quizzesList: QuizQuestion[] = activeItem.quizzes || [];

  const blocks = (activeItem.blocks || []) as ContentBlock[];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-[var(--bg)]">
      {/* Minimal Top Breadcrumb Strip */}
      <div className="px-4 sm:px-6 py-2.5 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 text-xs">
          {!isSidebarOpen && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] hover:border-blue-500 text-xs font-bold text-[var(--text)] cursor-pointer shrink-0"
              title="Open Course Outline"
            >
              ▶ Outline
            </button>
          )}
          <span className="text-[var(--muted)] truncate hidden sm:inline">{activeItem.moduleTitle}</span>
          <span className="text-[var(--muted)] hidden sm:inline">/</span>
          <span className="font-bold text-[var(--text)] truncate">{activeItem.title}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={activeIndex <= 0}
            className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] text-xs font-bold text-[var(--text)] disabled:opacity-40 cursor-pointer"
          >
            ◀ Prev
          </button>
          <button
            type="button"
            onClick={onCompleteLesson}
            className={`px-3.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
              isCompleted
                ? "bg-emerald-600 text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
            }`}
          >
            {isCompleted
              ? activeIndex < totalItems - 1
                ? "Completed • Next ▶"
                : "Course Completed ✓"
              : activeIndex < totalItems - 1
              ? "Mark Complete & Next ▶"
              : "Complete Course ✓"}
          </button>
        </div>
      </div>

      {/* Floating Left/Right Cisco-style Edge Arrows */}
      {activeIndex > 0 && (
        <button
          type="button"
          onClick={onPrev}
          title="Previous Lesson"
          className="hidden xl:flex fixed lg:absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-10 rounded-lg border border-emerald-500/40 bg-[var(--surface)]/90 hover:bg-emerald-500 hover:text-white text-emerald-600 dark:text-emerald-400 items-center justify-center shadow-md cursor-pointer transition-all"
        >
          ‹
        </button>
      )}
      {activeIndex < totalItems - 1 && (
        <button
          type="button"
          onClick={onNext}
          title="Next Lesson"
          className="hidden xl:flex fixed lg:absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-10 rounded-lg border border-emerald-500/40 bg-[var(--surface)]/90 hover:bg-emerald-500 hover:text-white text-emerald-600 dark:text-emerald-400 items-center justify-center shadow-md cursor-pointer transition-all"
        >
          ›
        </button>
      )}

      {/* Unified Vertical Study Content Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-10 py-8 no-scrollbar">
        <div className="max-w-3xl mx-auto space-y-8 pb-12 animate-fade-slide-up">
          {/* 1. Lesson Heading & Summary */}
          <div className="space-y-2 border-b border-[var(--border)] pb-5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <span>{courseTitle}</span>
              <span>•</span>
              <span>{activeItem.duration}</span>
              {isCompleted && (
                <span className="ml-auto px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                  ✓ Completed
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text)] tracking-tight">
              {activeItem.title}
            </h1>
            {activeItem.summary && (
              <p className="text-sm text-[var(--muted)] leading-relaxed">{activeItem.summary}</p>
            )}
          </div>

          {/* 2. Video Lecture (if available) */}
          {activeItem.videoUrl && (
            <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-black shadow-lg aspect-video">
              <iframe
                src={getEmbedUrl(activeItem.videoUrl)}
                title={activeItem.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {/* 3. Reading Notes & Explanations (shown when lesson has no structured blocks) */}
          {blocks.length === 0 && activeItem.notes && (
            <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-3 github-glow-card">
              <h2 className="text-sm font-black uppercase tracking-wider text-[var(--muted)]">
                Lesson Notes &amp; Architecture
              </h2>
              <div className="text-sm text-[var(--text)] leading-relaxed whitespace-pre-wrap font-sans">
                {activeItem.notes}
              </div>
            </div>
          )}

          {/* 4. Dynamic Content Blocks (Flowcharts, Images, Rich Text, Callouts, Checklists, Resources) */}
          {blocks.map((block) => (
            <DynamicBlockRenderer key={block.id} block={block} />
          ))}

          {/* 5. Interactive Code Lab (if codeSnippet or labObjective exists) */}
          {(activeItem.codeSnippet || activeItem.labObjective) && (
            <div className="rounded-2xl bg-[#0d1117] border border-[#30363d] overflow-hidden shadow-lg">
              <div className="px-4 py-3 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="text-xs font-black text-slate-200 flex items-center gap-2">
                    <span>💻</span> Interactive Code Lab
                  </span>
                  {activeItem.labObjective && (
                    <p className="text-[11px] text-slate-400">{activeItem.labObjective}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onResetStarter}
                    className="px-2.5 py-1 rounded-lg border border-[#30363d] text-[11px] font-bold text-slate-300 hover:bg-[#21262d] cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={onRunLabCode}
                    disabled={isRunningCode}
                    className="px-3.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                  >
                    {isRunningCode ? "Running..." : "▶ Run Code"}
                  </button>
                </div>
              </div>

              <textarea
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                rows={8}
                spellCheck={false}
                className="w-full p-4 bg-[#0d1117] text-emerald-300 font-mono text-xs leading-relaxed focus:outline-none resize-y"
              />

              {codeOutput && (
                <div className="px-4 py-3 bg-[#161b22] border-t border-[#30363d] font-mono text-xs text-slate-200 whitespace-pre-wrap">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                    Console Output {labPassed ? "• ✓ Lab Passed" : ""}
                  </div>
                  {codeOutput}
                </div>
              )}
            </div>
          )}

          {/* 6. Inline Check Your Understanding / Module Quiz (Cisco Style) */}
          {quizzesList.length > 0 && (
            <div className="space-y-6 pt-2">
              <div className="border-b border-[var(--border)] pb-2">
                <h2 className="text-lg font-black text-[var(--text)]">Check Your Understanding</h2>
                <p className="text-xs text-[var(--muted)]">
                  Select the best answer for each question and click Submit to verify.
                </p>
              </div>

              {quizzesList.map((q, qIdx) => {
                const selected = quizSelections[q.id];
                const submitted = Boolean(quizSubmitted[q.id]);
                const showFeedback = Boolean(quizFeedbackVisible[q.id]);
                const isCorrect = selected === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4 github-glow-card"
                  >
                    <h3 className="text-base font-bold text-[var(--text)]">Question {qIdx + 1}</h3>
                    <p className="text-sm text-[var(--text)] leading-relaxed">{q.question}</p>

                    <div className="space-y-2.5">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = selected === optIdx;
                        const highlightCorrect = submitted && optIdx === q.correctIndex;
                        const highlightWrong = submitted && isPicked && optIdx !== q.correctIndex;

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => {
                              setQuizSelections((prev) => ({ ...prev, [q.id]: optIdx }));
                              setQuizSubmitted((prev) => ({ ...prev, [q.id]: false }));
                            }}
                            className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm flex items-center gap-3 transition-all cursor-pointer ${
                              highlightCorrect
                                ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-300 font-bold"
                                : highlightWrong
                                ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300 font-bold"
                                : isPicked
                                ? "bg-blue-600/10 border-blue-500 text-[var(--text)] font-semibold"
                                : "bg-[var(--surface-soft)]/50 border-[var(--border)] hover:border-blue-400 text-[var(--text)]"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isPicked ? "border-blue-500 bg-blue-500 text-white" : "border-[var(--muted)]"
                              }`}
                            >
                              {isPicked && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        disabled={selected === undefined}
                        onClick={() => {
                          setQuizSubmitted((prev) => ({ ...prev, [q.id]: true }));
                          setQuizFeedbackVisible((prev) => ({ ...prev, [q.id]: true }));
                        }}
                        className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        Submit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setQuizFeedbackVisible((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] hover:border-blue-400 text-xs font-bold text-[var(--text)] cursor-pointer transition-colors"
                      >
                        {showFeedback ? "Hide Feedback" : "Show Feedback"}
                      </button>
                    </div>

                    {showFeedback && (
                      <div
                        className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                          submitted
                            ? isCorrect
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300"
                              : "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300"
                            : "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-300"
                        }`}
                      >
                        <strong>
                          {submitted ? (isCorrect ? "✓ Correct! " : "✕ Not quite. ") : "Explanation: "}
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 7. Bottom Lesson Footer Navigation */}
          <div className="pt-6 border-t border-[var(--border)] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onPrev}
              disabled={activeIndex <= 0}
              className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--text)] disabled:opacity-40 cursor-pointer"
            >
              ← Previous Topic
            </button>
            <button
              type="button"
              onClick={onCompleteLesson}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm cursor-pointer"
            >
              {activeIndex < totalItems - 1 ? "Mark Complete & Continue →" : "Finish Course & Claim Certificate 🏆"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
