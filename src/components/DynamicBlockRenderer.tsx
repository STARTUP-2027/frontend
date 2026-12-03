"use client";

import React, { useState } from "react";
import type { ContentBlock, InlineDownloadLink } from "../app/context/CourseContext";
import VisualFlowchartBuilder from "./VisualFlowchartBuilder";

interface DynamicBlockRendererProps {
  block: ContentBlock;
  darkTheme?: boolean;
}

function renderInlineRichSegment(text: string): React.ReactNode[] {
  // Supports [[download:Label|url|size]] and [Label](url)
  const tokenRegex = /(\[\[download:[^\]]+\]\]|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith("[[download:") && part.endsWith("]]")) {
      const inner = part.slice("[[download:".length, -2);
      const [label, url, size] = inner.split("|");
      return (
        <a
          key={idx}
          href={url || "#"}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 mx-1 px-2.5 py-0.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 font-semibold text-xs hover:bg-emerald-500/20 transition-colors align-baseline"
        >
          <span>⬇</span>
          <span>{label || "Download"}</span>
          {size && <span className="opacity-70 text-[10px]">({size})</span>}
        </a>
      );
    }
    const mdMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (mdMatch) {
      return (
        <a
          key={idx}
          href={mdMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-500 underline underline-offset-2 hover:text-emerald-400 font-medium"
        >
          {mdMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderDownloadPills(downloads?: InlineDownloadLink[]) {
  if (!downloads || downloads.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 my-2">
      {downloads.map((dl) => (
        <a
          key={dl.id}
          href={dl.url || "#"}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-colors"
        >
          <span>📥</span>
          <span>{dl.label || "Download Resource"}</span>
          {(dl.format || dl.size) && (
            <span className="text-[10px] opacity-75">
              {[dl.format?.toUpperCase(), dl.size].filter(Boolean).join(" • ")}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}

function MermaidDiagramFallback({ code, darkTheme }: { code?: string; darkTheme?: boolean }) {
  if (!code || !code.trim()) {
    return (
      <div className="p-4 rounded-xl border border-dashed border-inherit text-xs text-slate-400 text-center">
        No diagram steps defined.
      </div>
    );
  }
  const lines = code
    .split("\n")
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.startsWith("flowchart") &&
        !l.startsWith("graph") &&
        !l.startsWith("sequenceDiagram") &&
        !l.startsWith("%%")
    );

  const steps: string[] = [];
  lines.forEach((line) => {
    const parts = line
      .split(/-->|->/)
      .map((s) => {
        const bracketMatch = s.match(/[\[({"]\s*([^\]})"]+)\s*[\]})"]/);
        if (bracketMatch) return bracketMatch[1].trim();
        return s.replace(/\|[^|]*\|/g, "").replace(/["']/g, "").trim();
      })
      .filter(Boolean);
    parts.forEach((p) => {
      if (!steps.includes(p)) steps.push(p);
    });
  });

  if (steps.length === 0) {
    return (
      <pre className="p-4 rounded-xl bg-slate-950 text-emerald-400 text-xs font-mono overflow-x-auto">
        {code}
      </pre>
    );
  }

  return (
    <div
      className={`p-5 rounded-2xl border overflow-x-auto ${
        darkTheme === true
          ? "bg-[#161b22] border-[#30363d]"
          : darkTheme === false
          ? "bg-slate-50 border-slate-200"
          : "bg-[var(--surface)] border-[var(--border)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            <div className="px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-bold text-center min-w-[120px] max-w-[200px]">
              {step}
            </div>
            {i < steps.length - 1 && (
              <span className="text-emerald-500 font-bold text-sm">→</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export default function DynamicBlockRenderer({ block, darkTheme }: DynamicBlockRendererProps) {
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [submittedQuiz, setSubmittedQuiz] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const wrapperCls =
    block.cardStyle === "bordered"
      ? "p-5 rounded-2xl border border-inherit"
      : block.cardStyle === "elevated"
      ? "p-5 rounded-2xl border border-inherit shadow-lg bg-slate-500/5"
      : block.cardStyle === "accent"
      ? "p-5 rounded-2xl border-l-4 border-l-emerald-500 border border-inherit bg-emerald-500/5"
      : block.cardStyle === "minimal"
      ? ""
      : "";

  const fontCls =
    block.fontSize === "lg"
      ? "text-base leading-relaxed"
      : block.fontSize === "sm"
      ? "text-xs leading-relaxed"
      : "text-sm leading-relaxed";

  const alignCls =
    block.textAlign === "center"
      ? "text-center"
      : block.textAlign === "right"
      ? "text-right"
      : block.textAlign === "justify"
      ? "text-justify"
      : "text-left";

  return (
    <div className={wrapperCls}>
      {/* VIDEO */}
      {block.type === "video" && (
        <div
          className="space-y-2 mx-auto"
          style={{ width: `${block.videoWidthPct || 100}%` }}
        >
          {block.title && <h4 className="text-sm font-bold">{block.title}</h4>}
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-black aspect-video flex items-center justify-center shadow-lg">
            {block.videoUrl ? (
              <iframe
                src={
                  block.videoUrl.includes("youtube.com/watch?v=")
                    ? block.videoUrl.replace("watch?v=", "embed/")
                    : block.videoUrl
                }
                title={block.title || "Video Lecture"}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <span className="text-xs text-slate-500">Video URL not configured</span>
            )}
          </div>
        </div>
      )}

      {/* RICH TEXT / ARTICLE (Dynamic alignment, layout, & inline downloads) */}
      {block.type === "rich_text" && (() => {
        const paragraphs = (block.content || "").split("\n").filter((p) => p.trim().length > 0);
        const midIdx = Math.max(1, Math.floor(paragraphs.length / 2));
        const topDls = block.inlineDownloads?.filter((d) => d.position === "top");
        const midDls = block.inlineDownloads?.filter((d) => d.position === "middle");
        const botDls = block.inlineDownloads?.filter((d) => !d.position || d.position === "bottom");

        const articleContent = (
          <div className={`space-y-3 ${fontCls} ${alignCls}`}>
            {block.title && <h3 className="text-base md:text-lg font-bold">{block.title}</h3>}
            {renderDownloadPills(topDls)}
            <div
              className={
                block.textLayout === "two_column"
                  ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                  : "space-y-3"
              }
            >
              {paragraphs.map((para, pIdx) => (
                <React.Fragment key={pIdx}>
                  <p className="opacity-90">{renderInlineRichSegment(para)}</p>
                  {block.textLayout !== "two_column" && pIdx + 1 === midIdx && renderDownloadPills(midDls)}
                </React.Fragment>
              ))}
            </div>
            {block.textLayout === "two_column" && renderDownloadPills(midDls)}
            {renderDownloadPills(botDls)}
          </div>
        );

        if (block.textLayout === "split_left" || block.textLayout === "split_right") {
          const sideBox = (
            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-2 h-fit">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                {block.sidePanelTitle || "Key Takeaway"}
              </div>
              <p className="text-xs leading-relaxed opacity-90 whitespace-pre-line">
                {block.sidePanelBody || "Add side-panel notes or summary here."}
              </p>
            </div>
          );
          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
              {block.textLayout === "split_right" && <div>{sideBox}</div>}
              <div className="md:col-span-2">{articleContent}</div>
              {block.textLayout === "split_left" && <div>{sideBox}</div>}
            </div>
          );
        }

        return articleContent;
      })()}

      {/* IMAGE (Resizable & Alignable) */}
      {block.type === "image" && block.imageUrl && (
        <div
          className={`flex flex-col ${
            block.imageAlign === "left"
              ? "items-start"
              : block.imageAlign === "right"
              ? "items-end"
              : "items-center"
          }`}
        >
          <div
            style={{ width: `${block.imageWidthPct || 100}%` }}
            className={`overflow-hidden border border-inherit ${
              block.imageRounded === "none"
                ? "rounded-none"
                : block.imageRounded === "lg"
                ? "rounded-lg"
                : "rounded-2xl"
            }`}
          >
            <img
              src={block.imageUrl}
              alt={block.imageCaption || block.title || "Illustration"}
              style={{ maxHeight: `${block.imageMaxHeightPx || 420}px` }}
              className={`w-full ${
                block.imageFit === "contain" ? "object-contain bg-black/5" : "object-cover"
              }`}
            />
          </div>
          {block.imageCaption && (
            <p className="text-[11px] text-slate-400 italic mt-1.5">{block.imageCaption}</p>
          )}
        </div>
      )}

      {/* DIAGRAM / FLOWCHART (Visual Drag-Designed OR Mermaid) */}
      {block.type === "diagram" && (
        <div className="space-y-2.5">
          {block.title && (
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              {block.title}
            </h4>
          )}
          {block.diagramMode === "visual" || (block.flowchartNodes && block.flowchartNodes.length > 0) ? (
            <VisualFlowchartBuilder
              nodes={block.flowchartNodes || []}
              edges={block.flowchartEdges || []}
              editable={false}
              darkTheme={darkTheme}
            />
          ) : (
            <MermaidDiagramFallback code={block.diagramCode} darkTheme={darkTheme} />
          )}
        </div>
      )}

      {/* CODE BLOCK */}
      {block.type === "code" && (
        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 font-mono text-xs">
          <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-slate-400 text-[11px]">
            <span>{block.title || `Language: ${(block.codeLanguage || "code").toUpperCase()}`}</span>
            <button
              type="button"
              onClick={() => {
                if (block.codeSnippet && navigator.clipboard) {
                  navigator.clipboard.writeText(block.codeSnippet);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1500);
                }
              }}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold"
            >
              {copiedCode ? "✓ Copied" : "Copy"}
            </button>
          </div>
          <pre className="p-4 text-emerald-400 overflow-x-auto leading-relaxed">
            {block.codeSnippet}
          </pre>
          {block.codeOutput && (
            <div className="p-3 bg-slate-900/80 border-t border-slate-800 text-[11px] text-slate-300">
              <span className="text-slate-500 block mb-0.5">Expected Output:</span>
              <code className="whitespace-pre-wrap">{block.codeOutput}</code>
            </div>
          )}
        </div>
      )}

      {/* CALLOUT */}
      {block.type === "callout" && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 ${
            block.calloutTone === "warning"
              ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300"
              : block.calloutTone === "success" || block.calloutTone === "tip"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300"
              : "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-300"
          }`}
        >
          <span className="text-base shrink-0">
            {block.calloutTone === "warning"
              ? "⚠️"
              : block.calloutTone === "success" || block.calloutTone === "tip"
              ? "✅"
              : "💡"}
          </span>
          <div className="space-y-0.5">
            {block.title && <div className="font-bold text-xs">{block.title}</div>}
            <p className="text-xs leading-relaxed">{block.calloutMessage}</p>
          </div>
        </div>
      )}

      {/* CHECKLIST */}
      {block.type === "checklist" && (
        <div className="p-4 rounded-2xl border border-inherit bg-slate-500/5 space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            ✅ {block.title || "Action Checklist"}
          </h4>
          <ul className="space-y-2 text-xs">
            {block.checklistItems?.map((item, i) => {
              const itemId = typeof item === "string" ? `chk-${i}` : item.id;
              const label = typeof item === "string" ? item : item.text;
              const checked = Boolean(checkedIds[itemId] ?? (typeof item !== "string" && item.done));
              return (
                <li key={itemId}>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedIds((prev) => ({ ...prev, [itemId]: !checked }))
                      }
                      className="mt-0.5 accent-emerald-500"
                    />
                    <span className={checked ? "line-through opacity-60" : ""}>{label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* RESOURCES / DOWNLOADS */}
      {block.type === "resources" && (
        <div className="p-4 rounded-2xl border border-inherit bg-slate-500/5 space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            📦 {block.title || "Downloadable Study Resources"}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {block.resourceFiles?.map((file, idx) => (
              <a
                key={idx}
                href={file.url || "#"}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-inherit hover:border-emerald-500 transition-colors text-xs"
              >
                <span className="font-semibold truncate">⬇ {file.name}</span>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {file.type?.toUpperCase()} • {file.size}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* QUIZ (Check Your Understanding) */}
      {block.type === "quiz" && block.quizQuestion && (
        <div className="p-5 rounded-2xl border border-inherit bg-slate-500/5 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-500">
            <span>Check Your Understanding</span>
            {block.quizPoints && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15">
                +{block.quizPoints} XP
              </span>
            )}
          </div>
          <p className="font-bold text-sm">{block.quizQuestion}</p>

          {block.quizHint && (
            <div>
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="text-[11px] text-emerald-500 hover:underline"
              >
                {showHint ? "Hide Hint" : "Show Hint"}
              </button>
              {showHint && (
                <p className="mt-1 text-xs text-slate-400 italic">{block.quizHint}</p>
              )}
            </div>
          )}

          <div className="space-y-2 pt-1">
            {block.quizOptions?.map((opt, optIdx) => {
              const isSelected = selectedOpt === optIdx;
              const isCorrect = block.quizCorrectIndex === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => {
                    if (!submittedQuiz) setSelectedOpt(optIdx);
                  }}
                  className={`w-full p-3 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between ${
                    submittedQuiz && isCorrect
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold"
                      : submittedQuiz && isSelected && !isCorrect
                      ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-400"
                      : isSelected
                      ? "bg-emerald-600 text-white border-transparent"
                      : "bg-inherit border-inherit hover:border-emerald-500"
                  }`}
                >
                  <span>{opt}</span>
                  {submittedQuiz && isCorrect && <span>✓ Correct</span>}
                  {submittedQuiz && isSelected && !isCorrect && <span>✕ Incorrect</span>}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={selectedOpt === null || submittedQuiz}
              onClick={() => setSubmittedQuiz(true)}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 disabled:opacity-40"
            >
              Submit
            </button>
            {submittedQuiz && (
              <button
                type="button"
                onClick={() => {
                  setSubmittedQuiz(false);
                  setSelectedOpt(null);
                }}
                className="px-3 py-1.5 rounded-xl border border-inherit text-xs hover:bg-slate-500/10"
              >
                Try Again
              </button>
            )}
          </div>

          {submittedQuiz && block.quizExplanation && (
            <div className="p-3 rounded-xl bg-slate-500/10 text-xs text-slate-500 dark:text-slate-300">
              <strong>Feedback:</strong> {block.quizExplanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
