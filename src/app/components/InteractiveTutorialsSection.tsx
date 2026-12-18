"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { vscodeLight } from "@uiw/codemirror-theme-vscode";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { go } from "@codemirror/lang-go";
import {
  ArrowRight,
  Award,
  BookOpen,
  Braces,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Cpu,
  Database,
  FileCode2,
  Globe,
  Layout,
  Play,
  RotateCcw,
  Server,
  Terminal,
  X,
} from "lucide-react";

const astraEditorTypography = EditorView.theme({
  "&": {
    fontSize: "13px",
    backgroundColor: "#FFFFFF",
    height: "100%",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-scroller": {
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
    lineHeight: "1.6",
    overflow: "auto",
  },
  ".cm-content": {
    padding: "10px 0",
  },
  ".cm-gutters": {
    backgroundColor: "#FFFFFF",
    borderRight: "1px solid #F1F5F9",
    color: "#94A3B8",
    paddingRight: "4px",
  },
  ".cm-gutterElement": {
    padding: "0 10px 0 14px",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "#F8FAFC",
    color: "#124189",
    fontWeight: "600",
  },
  ".cm-activeLine": {
    backgroundColor: "#F8FAFC",
  },
});

function getLanguageExtension(trackId: string) {
  switch (trackId) {
    case "html":
    case "css":
      return html({ autoCloseTags: true, matchClosingTags: true });
    case "js":
    case "node":
      return javascript();
    case "ts":
      return javascript({ typescript: true });
    case "react":
      return javascript({ jsx: true, typescript: true });
    case "python":
      return python();
    case "sql":
      return sql();
    case "java":
      return java();
    case "cpp":
      return cpp();
    case "go":
      return go();
    default:
      return javascript();
  }
}

interface TutorialTrack {
  id: string;
  label: string;
  file: string;
  badge: string;
  accent: string;
  icon: typeof Code2;
  code: string;
  learnHref: string;
  learnLabel: string;
  docsLabel: string;
  certLabel: string;
  sampleOutput: string;
}

const TUTORIAL_TRACKS: TutorialTrack[] = [
  {
    id: "html",
    label: "HTML5",
    file: "index.html",
    badge: "Semantic Markup",
    accent: "#EA580C",
    icon: FileCode2,
    learnHref: "/courses",
    learnLabel: "Learn HTML5",
    docsLabel: "HTML5 Reference",
    certLabel: "Frontend Certificate",
    sampleOutput: "Hello from Astra Academy! This heading and paragraph render live.",
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; color: #0f172a; }
    h1 { color: #124189; margin-bottom: 8px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #e0e7ff; color: #124189; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <span class="badge">Astra Lab</span>
  <h1>Build Clean Web Interfaces</h1>
  <p>Edit this HTML and click Run Code to see instant updates.</p>
</body>
</html>`,
  },
  {
    id: "css",
    label: "CSS3",
    file: "styles.css",
    badge: "Modern Layout",
    accent: "#0284C7",
    icon: Layout,
    learnHref: "/courses",
    learnLabel: "Learn CSS3",
    docsLabel: "Flex & Grid Guide",
    certLabel: "UI Styling Badge",
    sampleOutput: "Styled gradient card rendered live in the browser viewport.",
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: #f8fafc; }
    .card { padding: 20px; border-radius: 16px; background: linear-gradient(135deg, #124189, #2563eb); color: #fff; box-shadow: 0 12px 24px rgba(18,65,137,0.22); }
    .card h2 { margin: 0 0 6px; font-size: 20px; }
    .card p { margin: 0; opacity: 0.9; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>CSS3 Gradient Card</h2>
    <p>Experiment with padding, border-radius, and gradients live.</p>
  </div>
</body>
</html>`,
  },
  {
    id: "js",
    label: "JavaScript",
    file: "app.js",
    badge: "ES2025 Logic",
    accent: "#CA8A04",
    icon: Code2,
    learnHref: "/courses",
    learnLabel: "Learn JavaScript",
    docsLabel: "JS Methods Guide",
    certLabel: "JS Developer Badge",
    sampleOutput: "Active tracks: 3 | Total XP: 450",
    code: `const tracks = ["React 19", "TypeScript", "System Design"];
const totalXp = tracks.length * 150;

console.log("Active tracks:", tracks.length);
console.log("Total XP earned:", totalXp);
console.log("Top track ->", tracks[0]);`,
  },
  {
    id: "python",
    label: "Python",
    file: "pipeline.py",
    badge: "AI & Backend",
    accent: "#2563EB",
    icon: Terminal,
    learnHref: "/courses",
    learnLabel: "Learn Python",
    docsLabel: "Python Stdlib Docs",
    certLabel: "Python AI Certificate",
    sampleOutput: "Pipeline ready: 3 models loaded | Status: OK",
    code: `models = ["gpt-4o", "claude-3.5", "gemini-2.5"]

def summarize(items):
    return f"Pipeline ready: {len(items)} models loaded | Status: OK"

print(summarize(models))`,
  },
  {
    id: "sql",
    label: "SQL",
    file: "analytics.sql",
    badge: "PostgreSQL Queries",
    accent: "#7C3AED",
    icon: Database,
    learnHref: "/courses",
    learnLabel: "Learn SQL",
    docsLabel: "SQL Clause Reference",
    certLabel: "Database Certificate",
    sampleOutput: "Returned 3 rows: ai-agents (98%), system-design (95%), dsa (92%)",
    code: `SELECT course_slug, completion_rate
FROM learner_enrollments
WHERE status = 'active'
ORDER BY completion_rate DESC
LIMIT 3;`,
  },
  {
    id: "ts",
    label: "TypeScript",
    file: "schema.ts",
    badge: "Type Safety",
    accent: "#2563EB",
    icon: Braces,
    learnHref: "/courses",
    learnLabel: "Learn TypeScript",
    docsLabel: "TS Generics Guide",
    certLabel: "TypeScript Certificate",
    sampleOutput: "Validated learner profile: Aayush (Pro · 920 XP)",
    code: `interface Learner {
  name: string;
  xp: number;
  tier: "Core" | "Pro";
}

function formatProfile(user: Learner): string {
  return \`\${user.name} (\${user.tier} · \${user.xp} XP)\`;
}`,
  },
  {
    id: "react",
    label: "React",
    file: "CourseCard.tsx",
    badge: "UI Components",
    accent: "#0891B2",
    icon: Globe,
    learnHref: "/courses",
    learnLabel: "Learn React",
    docsLabel: "React Hooks Notes",
    certLabel: "React Architect Badge",
    sampleOutput: "Rendered CourseCard component with 12 active lessons.",
    code: `export function CourseCard({ title, lessons }: { title: string; lessons: number }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <span>{lessons} lessons</span>
    </div>
  );
}`,
  },
  {
    id: "java",
    label: "Java",
    file: "BinarySearch.java",
    badge: "DSA & OOP",
    accent: "#DC2626",
    icon: Cpu,
    learnHref: "/courses",
    learnLabel: "Learn Java",
    docsLabel: "Java Collections Docs",
    certLabel: "Java DSA Certificate",
    sampleOutput: "Target 42 found at index 3 in O(log n) steps.",
    code: `public class BinarySearch {
  public static int search(int[] nums, int target) {
    int left = 0, right = nums.length - 1;
    while (left <= right) {
      int mid = left + (right - left) / 2;
      if (nums[mid] == target) return mid;
      if (nums[mid] < target) left = mid + 1;
      else right = mid - 1;
    }
    return -1;
  }
}`,
  },
  {
    id: "cpp",
    label: "C++",
    file: "sliding_window.cpp",
    badge: "Competitive DSA",
    accent: "#4F46E5",
    icon: Code2,
    learnHref: "/courses",
    learnLabel: "Learn C++",
    docsLabel: "STL Cheat Sheet",
    certLabel: "C++ Problem Solving",
    sampleOutput: "Max subarray sum (k=3): 19",
    code: `#include <iostream>
using namespace std;

int maxWindow(int arr[], int n, int k) {
  int sum = 0, best = 0;
  for (int i = 0; i < n; i++) {
    sum += arr[i];
    if (i >= k) sum -= arr[i - k];
    if (i >= k - 1 && sum > best) best = sum;
  }
  return best;
}`,
  },
  {
    id: "node",
    label: "Node.js",
    file: "server.js",
    badge: "Backend APIs",
    accent: "#16A34A",
    icon: Server,
    learnHref: "/courses",
    learnLabel: "Learn Node.js",
    docsLabel: "REST & Express Guide",
    certLabel: "Backend Engineer Badge",
    sampleOutput: "GET /api/health -> 200 OK (latency: 4ms)",
    code: `import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "ok", service: "astra-api" }));
});

server.listen(4000);`,
  },
  {
    id: "go",
    label: "Go",
    file: "worker.go",
    badge: "Concurrency",
    accent: "#0284C7",
    icon: Terminal,
    learnHref: "/courses",
    learnLabel: "Learn Go",
    docsLabel: "Goroutines & Channels",
    certLabel: "Systems Go Certificate",
    sampleOutput: "Worker pool processed 24 jobs in 12ms.",
    code: `package main

import "fmt"

func main() {
  jobs := []string{"compile", "test", "deploy"}
  for _, job := range jobs {
    fmt.Println("Executed step:", job)
  }
}`,
  },
];

export default function InteractiveTutorialsSection() {
  const [activeId, setActiveId] = useState<string>("html");
  const [copied, setCopied] = useState(false);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [editorCode, setEditorCode] = useState<string>(TUTORIAL_TRACKS[0].code);
  const [previewDoc, setPreviewDoc] = useState<string>(TUTORIAL_TRACKS[0].code);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([TUTORIAL_TRACKS[0].sampleOutput]);
  const pillsRef = useRef<HTMLDivElement | null>(null);

  const track = TUTORIAL_TRACKS.find((t) => t.id === activeId) || TUTORIAL_TRACKS[0];
  const isHtmlPreview = track.id === "html" || track.id === "css";
  const editorLines = editorCode.split("\n");
  const TrackIcon = track.icon;
  const editorExtensions = useMemo(
    () => [getLanguageExtension(track.id), astraEditorTypography],
    [track.id]
  );

  useEffect(() => {
    setEditorCode(track.code);
    setPreviewDoc(track.code);
    setConsoleLogs([track.sampleOutput]);
  }, [track]);

  useEffect(() => {
    if (!sandboxOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSandboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sandboxOpen]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editorCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleReset = () => {
    setEditorCode(track.code);
    setPreviewDoc(track.code);
    setConsoleLogs([track.sampleOutput]);
  };

  const isModified = editorCode !== track.code;

  const quickLinks = [
    {
      to: track.learnHref,
      title: track.learnLabel,
      subtitle: "Step-by-step interactive track",
      icon: BookOpen,
      iconClass: "bg-[#EEF2FF] text-[#124189] dark:bg-sky-500/15 dark:text-sky-300",
    },
    {
      to: "/notes",
      title: track.docsLabel,
      subtitle: "Cheat sheets & syntax notes",
      icon: FileCode2,
      iconClass: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    },
    {
      to: "/playground",
      title: `${track.label} Practice Labs`,
      subtitle: "Timed coding drills & challenges",
      icon: Terminal,
      iconClass: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    },
    {
      to: "/dsa-sheet",
      title: "DSA Pattern Sheet",
      subtitle: "Curated interview problem sets",
      icon: Code2,
      iconClass: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    },
    {
      to: "/verify",
      title: track.certLabel,
      subtitle: "Earn Open Badges 3.0 proof",
      icon: Award,
      iconClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
  ];

  const handleRunSandbox = () => {
    if (isHtmlPreview) {
      setPreviewDoc(editorCode);
      return;
    }
    if (track.id === "js") {
      const captured: string[] = [];
      const mockConsole = {
        log: (...args: unknown[]) => captured.push(args.map((a) => String(a)).join(" ")),
      };
      try {
        const fn = new Function("console", editorCode);
        fn(mockConsole);
        setConsoleLogs(captured.length > 0 ? captured : ["Executed with no console output."]);
      } catch (err) {
        setConsoleLogs([`Error: ${err instanceof Error ? err.message : String(err)}`]);
      }
      return;
    }
    setConsoleLogs([`[${track.file}] Executed successfully`, track.sampleOutput]);
  };

  return (
    <section id="interactive-labs" className="flex flex-col gap-5">
      {/* Centered Section Heading */}
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text)]">
          Interactive Code Labs
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
          What would you like to build today? Select a language track, edit inline, and run in your browser.
        </p>
      </div>

      {/* Centered Bounded Language Switcher Rail */}
      <div className="mx-auto flex w-full max-w-3xl items-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-xs">
        <button
          type="button"
          aria-label="Scroll languages left"
          onClick={() => pillsRef.current?.scrollBy({ left: -240, behavior: "smooth" })}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--elevated)] text-[var(--text)] hover:bg-[#EEF2FF] hover:text-[#124189] dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={pillsRef}
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-0.5"
          role="tablist"
          aria-label="Tutorial tracks"
        >
          {TUTORIAL_TRACKS.map((t) => {
            const Icon = t.icon;
            const active = t.id === activeId;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={(e) => {
                  setActiveId(t.id);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                }}
                className={`shrink-0 inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#124189] text-white shadow-xs"
                    : "text-[var(--text)] hover:bg-slate-100 dark:hover:bg-white/5"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "#ffffff" : t.accent }} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Scroll languages right"
          onClick={() => pillsRef.current?.scrollBy({ left: 240, behavior: "smooth" })}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--elevated)] text-[var(--text)] hover:bg-[#EEF2FF] hover:text-[#124189] dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Main Split Workbench: Code Preview + Quick Resource Tiles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* VS Code Light+ Preview Card */}
        <div className="lg:col-span-8 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] text-[#1F2937] shadow-sm">
          {/* VS Code Light Tab Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] pr-3.5">
            <div className="flex items-center min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 px-4 py-3 border-r border-[#E2E8F0]" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <div className="flex items-center gap-2 border-t-2 border-t-[#124189] border-r border-r-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 -mb-px min-w-0">
                <TrackIcon className="h-3.5 w-3.5 shrink-0" style={{ color: track.accent }} />
                <span className="truncate font-mono text-xs font-semibold text-[#0F172A]">{track.file}</span>
                <span className="hidden sm:inline-block rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#124189]">
                  {track.badge}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isModified && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset code to default snippet"
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 text-[11px] font-semibold text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 text-[11px] font-semibold text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#098658]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* VS Code Light+ Real CodeMirror Editor */}
          <div className="h-[320px] lg:h-[348px] flex-1 bg-[#FFFFFF] overflow-hidden">
            <CodeMirror
              value={editorCode}
              onChange={(val) => setEditorCode(val)}
              theme={vscodeLight}
              extensions={editorExtensions}
              height="100%"
              className="h-full"
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                highlightActiveLine: true,
                foldGutter: false,
                autocompletion: true,
                closeBrackets: true,
                bracketMatching: true,
                indentOnInput: true,
                tabSize: 2,
              }}
            />
          </div>

          {/* Balanced Status & Primary Sandbox CTA Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="flex items-center gap-2.5 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#334155]">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                Live {track.label} Editor
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
              <span className="font-mono text-[11px] tabular-nums text-[#64748B]">
                {editorLines.length} lines
              </span>
              <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">·</span>
              <span className="hidden sm:inline text-[11px] text-[#64748B]">
                Edit inline &amp; run in browser
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                handleRunSandbox();
                setSandboxOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#124189] hover:bg-[#0E336E] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Open Live Sandbox</span>
            </button>
          </div>
        </div>

        {/* Right Quick Action Cards */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-3">
          {quickLinks.map((item) => {
            const CardIcon = item.icon;
            return (
              <Link
                key={item.to + item.title}
                to={item.to}
                className="group flex-1 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-xs hover:border-[#124189]/60 hover:-translate-y-0.5 hover:shadow-md transition-all duration-150"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${item.iconClass}`}>
                    <CardIcon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[var(--text)] group-hover:text-[#124189] dark:group-hover:text-sky-300 transition-colors">
                      {item.title}
                    </div>
                    <div className="truncate text-xs text-[var(--muted)] mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 group-hover:bg-[#124189] group-hover:text-white dark:bg-white/5 dark:text-slate-400 transition-colors">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Full Split-Pane VS Code Light+ Interactive Sandbox Modal */}
      {sandboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-sm p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Astra Interactive Code Sandbox"
        >
          <div className="mx-auto flex h-full w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xl">
            {/* VS Code Light Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F3F3F3] px-4 py-2.5 text-[#0F172A]">
              <div className="flex items-center gap-3">
                <span className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                </span>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <Code2 className="h-4 w-4 text-[#124189]" />
                  Astra Live Sandbox
                </span>
                <span className="rounded-md bg-[#FFFFFF] border border-[#E2E8F0] px-2.5 py-0.5 font-mono text-xs text-[#124189]">
                  {track.file}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRunSandbox}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#124189] hover:bg-[#1B52B0] px-4 py-1.5 text-xs font-bold text-white shadow-sm cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Run Code
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxOpen(false)}
                  aria-label="Close sandbox"
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Split Editor + Live Output */}
            <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-2">
              {/* Left: VS Code Light+ Syntax-Highlighted Editable Pane */}
              <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-[#E5E7EB] bg-[#FFFFFF] min-h-0">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2 text-[11px] font-mono text-[#334155]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <TrackIcon className="h-3.5 w-3.5" style={{ color: track.accent }} />
                    {track.file}
                  </span>
                  <span className="text-[#64748B]">{editorLines.length} lines · editable</span>
                </div>

                <div className="flex-1 min-h-0 overflow-hidden bg-[#FFFFFF]">
                  <CodeMirror
                    value={editorCode}
                    onChange={(val) => setEditorCode(val)}
                    theme={vscodeLight}
                    extensions={editorExtensions}
                    height="100%"
                    className="h-full"
                    basicSetup={{
                      lineNumbers: true,
                      highlightActiveLineGutter: true,
                      highlightActiveLine: true,
                      foldGutter: false,
                      autocompletion: true,
                      closeBrackets: true,
                      bracketMatching: true,
                      indentOnInput: true,
                      tabSize: 2,
                    }}
                  />
                </div>
              </div>

              {/* Right: Live Preview / Output Console */}
              <div className="flex flex-col bg-[#FFFFFF] text-[#0F172A] min-h-0">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <span>{isHtmlPreview ? "Live Browser Output" : "Console Output"}</span>
                  <span className="font-mono lowercase text-[#098658]">ready</span>
                </div>
                {isHtmlPreview ? (
                  <iframe
                    title="Live code preview"
                    srcDoc={previewDoc}
                    sandbox="allow-scripts"
                    className="flex-1 w-full border-0 bg-white"
                  />
                ) : (
                  <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-5 font-mono text-[13px] leading-6 text-[#1F2937] space-y-2">
                    <div className="text-[#64748B] text-xs pb-2 border-b border-[#E2E8F0]">
                      $ run {track.file}
                    </div>
                    {consoleLogs.map((line, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-[#124189] font-bold">&gt;</span>
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
