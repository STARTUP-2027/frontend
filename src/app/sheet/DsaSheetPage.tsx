"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useTheme } from "../theme";
import { useAuth } from "../context/AuthContext";
import { StitchPublicShell } from "../../components/stitch/StitchPublicShell";
import { StitchDashboardShell } from "../../components/stitch/StitchDashboardShell";
import { astraApi } from "../../lib/api";
import SubscriptionUpgradeModal from "../components/SubscriptionUpgradeModal";
import DsaProblemSolverModal, { type SolverProblem } from "./DsaProblemSolverModal";
import {
  SearchIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  BookmarkIcon,
  CheckIcon,
  CodeIcon,
  ExternalLinkIcon,
  YoutubeIcon,
  LightbulbIcon,
  FileTextIcon,
  BookOpenIcon,
  LayersIcon,
  XIcon,
  SaveIcon,
  FlameIcon,
} from "./SheetIcons";

interface Company {
  id: string;
  name: string;
  isTop?: boolean;
}

interface Problem {
  id: string;
  title: string;
  difficulty: string;
  reference?: string;
  leetcodeUrl?: string;
  gfgUrl?: string;
  videoUrl?: string;
  youtubeUrl?: string;
  hints?: string[];
  notes?: string;
  companies?: Company[];
}

interface Pattern {
  id: string;
  name: string;
  identification?: string;
  strategy?: string;
  problems?: Problem[];
  patternTotal?: number;
  patternSolved?: number;
}

interface Topic {
  id: string;
  name: string;
  description?: string;
  patterns?: Pattern[];
  topicTotal?: number;
  topicSolved?: number;
  topicPercent?: number;
}

interface Sheet {
  slug: string;
  name: string;
  description?: string;
  topics?: Topic[];
}

/* ===================== VIDEO MODAL ===================== */
function VideoModal({
  videoUrl,
  title,
  onClose,
}: {
  videoUrl: string;
  title: string;
  onClose: () => void;
}) {
  if (!videoUrl) return null;

  let embedUrl = videoUrl;
  const match = videoUrl.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  if (match && match[1]) {
    embedUrl = `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-3 w-3 rounded-full bg-rose-500 animate-pulse shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-[var(--text)] truncate">
              {title} — Video Explanation
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={videoUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              Open in YouTube <ExternalLinkIcon size={13} />
            </a>
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)] transition-colors"
              aria-label="Close video"
            >
              <XIcon size={18} />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-inner">
          <iframe
            src={embedUrl}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

/* ===================== NOTES MODAL ===================== */
function NotesModal({
  problem,
  onClose,
  onSave,
  initialNote,
}: {
  problem: Problem;
  onClose: () => void;
  onSave: (problemId: string, noteText: string) => void;
  initialNote: string;
}) {
  const [note, setNote] = useState(initialNote || "");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNote(initialNote || "");
  }, [initialNote]);

  const handleSave = () => {
    onSave(problem.id, note);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-[var(--text)]">Personal Problem Notes</h3>
            <p className="text-xs text-[var(--muted)] truncate max-w-xs sm:max-w-md">
              {problem.title} {problem.reference && `(${problem.reference})`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)] transition-colors"
          >
            <XIcon size={18} />
          </button>
        </div>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write your key takeaways, tricky edge cases to remember, time/space complexities, or interview pitfalls..."
          className="h-44 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-3 text-xs sm:text-sm text-[var(--text)] placeholder-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] font-mono leading-relaxed"
        />

        <div className="flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition-all shadow-md shadow-blue-500/20"
          >
            {saved ? (
              <>
                <CheckIcon size={14} /> Saved!
              </>
            ) : (
              <>
                <SaveIcon size={14} /> Save Note
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== MAIN DSA SHEET PAGE ===================== */
export default function DsaSheetPage() {
  const { dark } = useTheme();
  const { isLoggedIn } = useAuth();
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Active sheet selection: 'pattern-wise-sheet' | 'last-minute-100' | 'sbc'
  const [activeSheetSlug, setActiveSheetSlug] = useState<string>("pattern-wise-sheet");

  // Solved, Bookmark, and Notes maps synced from PostgreSQL
  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>({});
  const [bookmarkMap, setBookmarkMap] = useState<Record<string, boolean>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [activeSolverProblem, setActiveSolverProblem] = useState<SolverProblem | null>(null);

  // Load sheets index from PostgreSQL
  useEffect(() => {
    astraApi
      .getDsaSheetsIndex()
      .then((res) => {
        if (Array.isArray(res?.sheets) && res.sheets.length > 0) {
          setSheets((prev) => (prev.length > 0 ? prev : res.sheets));
        }
      })
      .catch(console.error);
  }, []);

  // Dynamic fetch of current sheet from PostgreSQL
  useEffect(() => {
    astraApi
      .getDsaSheetBySlug(activeSheetSlug, 1, 50)
      .then((res) => {
        if (res?.sheet) {
          setSheets((prev) => {
            const index = prev.findIndex((s) => s.slug === activeSheetSlug);
            if (index >= 0) {
              const updated = [...prev];
              updated[index] = res.sheet;
              return updated;
            }
            return [...prev, res.sheet];
          });
        }
      })
      .catch(console.error);
  }, [activeSheetSlug, isLoggedIn]);

  // Load user's solved, bookmarked, and personal notes from PostgreSQL
  useEffect(() => {
    if (!isLoggedIn) {
      setSolvedMap({});
      setBookmarkMap({});
      setNotesMap({});
      return;
    }
    astraApi
      .getDsaProgress(activeSheetSlug)
      .then((res) => {
        const sMap: Record<string, boolean> = {};
        const bMap: Record<string, boolean> = {};
        const nMap: Record<string, string> = {};
        (res?.data || []).forEach((row) => {
          if (row.isSolved) sMap[row.problemId] = true;
          if (row.isBookmarked) bMap[row.problemId] = true;
          if (row.personalNote) nMap[row.problemId] = row.personalNote;
        });
        setSolvedMap(sMap);
        setBookmarkMap(bMap);
        setNotesMap(nMap);
      })
      .catch(() => {});
  }, [activeSheetSlug, isLoggedIn]);

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD">("ALL");
  const [showDifficultyDropdown, setShowDifficultyDropdown] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [expandedPatterns, setExpandedPatterns] = useState<Record<string, boolean>>({});
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);
  const [activeNoteProblem, setActiveNoteProblem] = useState<Problem | null>(null);

  // Current active sheet object
  const currentSheet: Sheet = useMemo(() => {
    return sheets.find((s) => s.slug === activeSheetSlug) || sheets[0] || ({ slug: "", name: "DSA Sheet", description: "", topics: [] } as Sheet);
  }, [sheets, activeSheetSlug]);

  // Topics and patterns start closed/collapsed by default
  useEffect(() => {
    setExpandedTopics({});
    setExpandedPatterns({});
  }, [activeSheetSlug]);

  // Stats across sheets
  const stats = useMemo(() => {
    let totalAll = 0;
    let solvedAll = 0;
    const sheetCounts: Record<string, { total: number; solved: number }> = {};

    sheets.forEach((sheet) => {
      let sTotal = 0;
      let sSolved = 0;
      (sheet.topics || []).forEach((t) => {
        (t.patterns || []).forEach((p) => {
          (p.problems || []).forEach((prob) => {
            sTotal++;
            totalAll++;
            if (solvedMap[prob.id]) {
              sSolved++;
              solvedAll++;
            }
          });
        });
      });
      sheetCounts[sheet.slug] = { total: sTotal, solved: sSolved };
    });

    return { totalAll, solvedAll, sheetCounts };
  }, [sheets, solvedMap]);

  const toggleSolved = async (id: string) => {
    const willBeSolved = !solvedMap[id];
    if (willBeSolved && isLoggedIn) {
      try {
        await astraApi.recordProblemSolved(id);
      } catch (err: any) {
        if (err?.status === 403 || err?.data?.reason === "limit_reached") {
          setShowUpgradeModal(true);
          return;
        }
      }
    }
    setSolvedMap((prev) => ({ ...prev, [id]: willBeSolved }));
  };

  const toggleBookmark = (id: string) => {
    const next = !bookmarkMap[id];
    setBookmarkMap((prev) => ({ ...prev, [id]: next }));
    if (isLoggedIn) {
      astraApi.toggleDsaBookmark(id, next).catch(console.error);
    }
  };

  const handleSaveNote = (id: string, text: string) => {
    setNotesMap((prev) => ({ ...prev, [id]: text }));
    if (isLoggedIn) {
      astraApi.saveDsaNote(id, text).catch(console.error);
    }
  };

  const toggleTopicExpand = (topicId: string) => {
    setExpandedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const togglePatternExpand = (patternId: string) => {
    setExpandedPatterns((prev) => ({ ...prev, [patternId]: !prev[patternId] }));
  };

  const toggleHintExpand = (problemId: string) => {
    setExpandedHints((prev) => ({ ...prev, [problemId]: !prev[problemId] }));
  };

  // Difficulty counts for the current active sheet
  const diffCounts = useMemo(() => {
    let easy = 0;
    let medium = 0;
    let hard = 0;
    let total = 0;

    (currentSheet.topics || []).forEach((t) => {
      (t.patterns || []).forEach((p) => {
        (p.problems || []).forEach((prob) => {
          total++;
          const d = (prob.difficulty || "").toUpperCase();
          if (d === "EASY") easy++;
          else if (d === "MEDIUM") medium++;
          else if (d === "HARD") hard++;
        });
      });
    });

    return { easy, medium, hard, total };
  }, [currentSheet]);

  // Filter topics and problems
  const filteredTopics = useMemo(() => {
    return (currentSheet.topics || [])
      .map((topic) => {
        let topicTotal = 0;
        let topicSolved = 0;

        const filteredPatterns = (topic.patterns || [])
          .map((pattern) => {
            let patternSolved = 0;
            const originalProblems = pattern.problems || [];
            originalProblems.forEach((pr) => {
              topicTotal++;
              if (solvedMap[pr.id]) {
                topicSolved++;
                patternSolved++;
              }
            });

            const filteredProblems = originalProblems.filter((prob) => {
              if (difficultyFilter !== "ALL") {
                if ((prob.difficulty || "").toUpperCase() !== difficultyFilter) return false;
              }

              const isBookmarked = !!bookmarkMap[prob.id];
              if (onlyBookmarked && !isBookmarked) return false;

              if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                const matchTitle = prob.title?.toLowerCase().includes(q);
                const matchRef = prob.reference?.toLowerCase().includes(q);
                const matchPattern = pattern.name?.toLowerCase().includes(q);
                const matchTopic = topic.name?.toLowerCase().includes(q);
                const matchCompany = (prob.companies || []).some((c) =>
                  c.name?.toLowerCase().includes(q)
                );
                return matchTitle || matchRef || matchPattern || matchTopic || matchCompany;
              }

              return true;
            });

            return {
              ...pattern,
              patternTotal: originalProblems.length,
              patternSolved,
              problems: filteredProblems,
            };
          })
          .filter((p) => p.problems.length > 0 || !searchQuery.trim());

        const topicPercent = topicTotal > 0 ? Math.round((topicSolved / topicTotal) * 100) : 0;

        return {
          ...topic,
          patterns: filteredPatterns,
          topicTotal,
          topicSolved,
          topicPercent,
        };
      })
      .filter((t) => (t.patterns && t.patterns.length > 0) || !searchQuery.trim());
  }, [currentSheet, solvedMap, bookmarkMap, difficultyFilter, onlyBookmarked, searchQuery]);

  const currentSheetStats = stats.sheetCounts[activeSheetSlug] || { total: 0, solved: 0 };
  const currentSheetPercent =
    currentSheetStats.total > 0
      ? Math.round((currentSheetStats.solved / currentSheetStats.total) * 100)
      : 0;

  // Topic Pagination
  const [currentTopicPage, setCurrentTopicPage] = useState<number>(1);
  const [topicsPerPage, setTopicsPerPage] = useState<number>(6);
  const topicsTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentTopicPage(1);
  }, [activeSheetSlug, difficultyFilter, onlyBookmarked, searchQuery, topicsPerPage]);

  const totalTopics = filteredTopics.length;
  const totalTopicPages = Math.max(1, Math.ceil(totalTopics / topicsPerPage));
  const safeTopicPage = Math.min(Math.max(1, currentTopicPage), totalTopicPages);
  const startTopicIndex = (safeTopicPage - 1) * topicsPerPage;
  const endTopicIndex = Math.min(startTopicIndex + topicsPerPage, totalTopics);
  const paginatedTopics = filteredTopics.slice(startTopicIndex, endTopicIndex);

  const handleTopicPageChange = (p: number) => {
    setCurrentTopicPage(p);
    topicsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const sheetContent = (
    <>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* ===================== HERO BANNER (ASTRA ACADEMY DESIGN) ===================== */}
        <section className="relative p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs overflow-hidden">
          {/* Subtle Radial Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-purple-500 dark:text-purple-400 text-xs font-mono font-bold select-none tracking-tighter">
                  \ | /
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 text-xs font-extrabold shadow-2xs">
                  <span>★</span> Pattern-Based DSA Architecture
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-[var(--text)]">
                Learn <span className="gradient-text">patterns</span>, <br />
                not just the solution.
              </h1>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-xl">
                Master 620+ algorithmic patterns topic by topic. Pattern Wise guides core architectural reasoning, Last Minute 100 targets rapid crunch time, and SBC benchmarks top global consulting assessments.
              </p>
            </div>

            {/* Metric Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pb-1">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] px-4 py-2 text-xs shadow-2xs">
                <BookOpenIcon size={16} className="text-blue-600 dark:text-blue-400" />
                <span className="font-extrabold text-[var(--text)]">{sheets.length}</span>
                <span className="text-[var(--muted)]">Curated Sheets</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] px-4 py-2 text-xs shadow-2xs">
                <LayersIcon size={16} className="text-indigo-600 dark:text-indigo-400" />
                <span className="font-extrabold text-[var(--text)]">50</span>
                <span className="text-[var(--muted)]">Topics</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] px-4 py-2 text-xs shadow-2xs">
                <CodeIcon size={16} className="text-purple-600 dark:text-purple-400" />
                <span className="font-extrabold text-[var(--text)]">{stats.totalAll}</span>
                <span className="text-[var(--muted)]">Problems</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl bg-blue-500/10 border border-blue-500/25 px-4 py-2 text-xs shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                  {stats.solvedAll}/{stats.totalAll} Solved
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== 3 SHEET SELECTOR CARDS ===================== */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              slug: "pattern-wise-sheet",
              number: "01",
              name: "Pattern Wise Sheet",
              subtitle: "Topic by topic algorithmic patterns",
              defaultTotal: 385,
            },
            {
              slug: "last-minute-100",
              number: "02",
              name: "Last Minute 100",
              subtitle: "Essential 100 questions for interviews",
              defaultTotal: 106,
            },
            {
              slug: "sbc",
              number: "03",
              name: "SBC Sheet",
              subtitle: "TCS, Infosys, Wipro, Accenture targets",
              defaultTotal: 129,
            },
          ].map((card) => {
            const active = activeSheetSlug === card.slug;
            const sheetStat = stats.sheetCounts[card.slug] || {
              total: card.defaultTotal,
              solved: 0,
            };
            const pct =
              sheetStat.total > 0 ? Math.round((sheetStat.solved / sheetStat.total) * 100) : 0;

            return (
              <div
                key={card.slug}
                onClick={() => setActiveSheetSlug(card.slug)}
                className={`cursor-pointer rounded-2xl p-5 transition-all flex flex-col justify-between border shadow-xs hover:shadow-md hover:-translate-y-0.5 ${active
                    ? "bg-blue-600/[0.06] border-blue-600 ring-2 ring-blue-600/20"
                    : "bg-[var(--surface)] border-[var(--border)] hover:border-blue-400/40"
                  }`}
              >
                <div className="flex items-center gap-3.5 mb-3">
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-mono font-black transition-colors ${active
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-[var(--surface-soft)] text-[var(--muted)] border border-[var(--border)]"
                      }`}
                  >
                    {card.number}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-extrabold text-[var(--text)] truncate">
                      {card.name}
                    </h3>
                    <p className="text-[11px] text-[var(--muted)] truncate">{card.subtitle}</p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[var(--border-soft)]">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-[var(--muted)]">
                    <span>
                      {sheetStat.solved}/{sheetStat.total || card.defaultTotal} solved
                    </span>
                    <span className={active ? "text-blue-600 dark:text-blue-400 font-extrabold" : ""}>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-[var(--surface-soft)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* ===================== ACTIVE SHEET MAIN VIEWPORT ===================== */}
        <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-7 space-y-6 shadow-xs">
          {/* Active Sheet Header & Progress */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[var(--text)]">
                  {currentSheet.name || "DSA Sheet"}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted)]">
                  {currentSheet.description || "Master algorithmic problem solving pattern by pattern."}
                </p>
              </div>

              <span className="text-xs sm:text-sm font-mono font-bold text-[var(--muted)] whitespace-nowrap self-start sm:self-auto">
                <span className="text-[var(--text)] font-black">{currentSheetStats.solved}</span> /{" "}
                {currentSheetStats.total} problems solved{" "}
                <span className="text-emerald-400 font-extrabold">({currentSheetPercent}%)</span>
              </span>
            </div>

            <div className="h-2 w-full bg-[var(--surface-soft)] rounded-full overflow-hidden border border-[var(--border-soft)]">
              <div
                className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full transition-all duration-700"
                style={{ width: `${currentSheetPercent}%` }}
              />
            </div>
          </div>

          {/* Sticky Filter Bar (Search, Difficulty Dropdown, Bookmarked Toggle) */}
          <div className="sticky top-[76px] sm:top-[80px] z-30 py-3.5 px-4 sm:px-6 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[var(--border)] shadow-sm transition-all flex flex-wrap items-center justify-between gap-3">
            {/* Left: Summary Count */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[var(--muted)]">
                Showing <strong className="text-[var(--text)]">{totalTopics > 0 ? startTopicIndex + 1 : 0}-{endTopicIndex}</strong> of <strong className="text-[var(--text)]">{totalTopics}</strong> topic modules
              </span>
              {(searchQuery || difficultyFilter !== "ALL" || onlyBookmarked) && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setDifficultyFilter("ALL");
                    setOnlyBookmarked(false);
                  }}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                >
                  Reset Filters ✕
                </button>
              )}
            </div>

            {/* Right: Controls */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 flex-1 sm:flex-initial justify-end">
              {/* Search Input */}
              <div className="relative flex-1 sm:w-64 sm:flex-initial">
                <SearchIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search problems, patterns, companies..."
                  className="w-full rounded-full border border-[var(--border)] bg-[var(--surface-soft)] py-2 pl-9 pr-8 text-xs sm:text-sm text-[var(--text)] placeholder-[var(--muted)] focus:border-blue-500 focus:outline-none transition-all font-medium shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)] hover:text-[var(--text)] p-0.5 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Difficulty Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDifficultyDropdown(!showDifficultyDropdown)}
                  className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text)] hover:border-blue-400 transition-all cursor-pointer select-none"
                >
                  <span>
                    Diff:{" "}
                    <strong className="text-blue-600 dark:text-blue-400">
                      {difficultyFilter === "ALL" ? "All" : difficultyFilter}
                    </strong>
                  </span>
                  {showDifficultyDropdown ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
                </button>

                {showDifficultyDropdown && (
                  <div className="absolute right-0 mt-2 z-40 w-52 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl animate-fade-in space-y-1 text-xs">
                    <button
                      onClick={() => {
                        setDifficultyFilter("ALL");
                        setShowDifficultyDropdown(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-bold transition-colors cursor-pointer ${difficultyFilter === "ALL"
                          ? "bg-blue-600/15 text-blue-600 dark:text-blue-400"
                          : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]"
                        }`}
                    >
                      <span>All Difficulties</span>
                      <span className="font-mono text-[10px]">{diffCounts.total}</span>
                    </button>
                    <button
                      onClick={() => {
                        setDifficultyFilter("EASY");
                        setShowDifficultyDropdown(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-bold transition-colors cursor-pointer ${difficultyFilter === "EASY"
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "text-emerald-500 hover:bg-[var(--surface-soft)]"
                        }`}
                    >
                      <span>Easy</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">{diffCounts.easy}</span>
                    </button>
                    <button
                      onClick={() => {
                        setDifficultyFilter("MEDIUM");
                        setShowDifficultyDropdown(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-bold transition-colors cursor-pointer ${difficultyFilter === "MEDIUM"
                          ? "bg-amber-500/15 text-amber-500"
                          : "text-amber-500 hover:bg-[var(--surface-soft)]"
                        }`}
                    >
                      <span>Medium</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">{diffCounts.medium}</span>
                    </button>
                    <button
                      onClick={() => {
                        setDifficultyFilter("HARD");
                        setShowDifficultyDropdown(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-bold transition-colors cursor-pointer ${difficultyFilter === "HARD"
                          ? "bg-rose-500/15 text-rose-500"
                          : "text-rose-500 hover:bg-[var(--surface-soft)]"
                        }`}
                    >
                      <span>Hard</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">{diffCounts.hard}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Bookmarked Filter Button */}
              <button
                onClick={() => setOnlyBookmarked(!onlyBookmarked)}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${onlyBookmarked
                    ? "border-amber-400/50 bg-amber-400/15 text-amber-500 shadow-sm"
                    : "border-[var(--border)] bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
              >
                <BookmarkIcon size={14} fill={onlyBookmarked ? "currentColor" : "none"} />
                <span>Bookmarked</span>
              </button>
            </div>
          </div>

          {/* ===================== TOPICS LIST ===================== */}
          <div ref={topicsTopRef} className="space-y-6 pt-2">
            {totalTopics === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-[var(--surface-soft)]/50 border border-[var(--border)] space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 text-2xl flex items-center justify-center mx-auto">
                  🔍
                </div>
                <h4 className="text-base font-extrabold text-[var(--text)]">No problems found</h4>
                <p className="text-xs text-[var(--muted)]">
                  Try adjusting your search query, difficulty dropdown, or bookmark filter.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setDifficultyFilter("ALL");
                    setOnlyBookmarked(false);
                  }}
                  className="button button-sm text-xs font-bold mt-2"
                >
                  Reset Sheet Filters
                </button>
              </div>
            ) : (
              paginatedTopics.map((topic) => {
                const isTopicOpen = searchQuery.trim() ? true : !!expandedTopics[topic.id];

                return (
                  <div
                    key={topic.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-xs hover:border-emerald-500/30 transition-all"
                  >
                    {/* Collapsible Topic Header */}
                    <div
                      onClick={() => toggleTopicExpand(topic.id)}
                      className="p-5 sm:p-6 bg-[var(--surface-soft)]/40 hover:bg-[var(--surface-soft)]/80 transition-colors cursor-pointer select-none space-y-3"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs font-black shrink-0">
                            {isTopicOpen ? "−" : "+"}
                          </span>
                          <h3 className="text-base sm:text-xl font-black text-[var(--text)] truncate">
                            {topic.name}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono font-bold text-[var(--muted)]">
                            {topic.topicSolved}/{topic.topicTotal} solved
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-extrabold">
                            {topic.topicPercent}%
                          </span>
                        </div>
                      </div>

                      {/* Topic Progress Bar */}
                      <div className="h-1.5 w-full bg-[var(--surface)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${topic.topicPercent}%` }}
                        />
                      </div>

                      {topic.description && (
                        <p className="text-xs text-[var(--muted)] leading-relaxed">
                          {topic.description}
                        </p>
                      )}
                    </div>

                    {/* Topic Patterns & Problems Container */}
                    {isTopicOpen && (
                      <div className="p-4 sm:p-6 space-y-6">
                        {(topic.patterns || []).map((pattern) => {
                          const isPatternOpen = searchQuery.trim() ? true : !!expandedPatterns[pattern.id];
                          const patternTotal = pattern.patternTotal || (pattern.problems || []).length;
                          const patternSolved = pattern.patternSolved || 0;
                          const isAllPatternDone = patternTotal > 0 && patternSolved === patternTotal;

                          return (
                            <div
                              key={pattern.id}
                              className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] overflow-hidden"
                            >
                              {/* Pattern Accordion Bar */}
                              <div
                                onClick={() => togglePatternExpand(pattern.id)}
                                className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${isAllPatternDone
                                    ? "bg-emerald-500/[0.04]"
                                    : "bg-[var(--surface-soft)]/50 hover:bg-[var(--surface-soft)]"
                                  }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {isPatternOpen ? (
                                    <ChevronUpIcon size={16} className="text-[var(--muted)] shrink-0" />
                                  ) : (
                                    <ChevronDownIcon size={16} className="text-[var(--muted)] shrink-0" />
                                  )}
                                  <h4 className="text-xs sm:text-sm font-extrabold text-[var(--text)] truncate">
                                    {pattern.name}
                                  </h4>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="px-2 py-0.5 rounded-full border border-emerald-500/40 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10">
                                    {patternSolved}/{patternTotal}
                                  </span>
                                </div>
                              </div>

                              {/* Pattern Content (Strategy & Problems) */}
                              {isPatternOpen && (
                                <div className="p-4 sm:p-5 space-y-4">
                                  {/* Pattern Identification & Strategy Tips */}
                                  {(pattern.identification || pattern.strategy) && (
                                    <div className="p-3.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-soft)] text-xs space-y-2">
                                      {pattern.identification && (
                                        <div className="flex items-start gap-2 text-[var(--text)] leading-relaxed">
                                          <span className="text-sm shrink-0">🎯</span>
                                          <span>
                                            <strong className="text-emerald-700 dark:text-emerald-400">Pattern Recognition:</strong>{" "}
                                            {pattern.identification}
                                          </span>
                                        </div>
                                      )}
                                      {pattern.strategy && (
                                        <div className="flex items-start gap-2 text-[var(--muted)] leading-relaxed">
                                          <span className="text-sm shrink-0">💡</span>
                                          <span>
                                            <strong className="text-[var(--text)]">Core Strategy:</strong>{" "}
                                            {pattern.strategy}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Problem Rows Table */}
                                  <div className="space-y-2">
                                    {(pattern.problems || []).map((prob, probIdx) => {
                                      const isSolved = !!solvedMap[prob.id];
                                      const isBookmarked = !!bookmarkMap[prob.id];
                                      const hasNote = !!notesMap[prob.id];
                                      const isHintOpen = !!expandedHints[prob.id];
                                      const diff = (prob.difficulty || "").toUpperCase();
                                      const problemUrl = prob.leetcodeUrl || prob.gfgUrl || "#";
                                      const videoUrl = prob.videoUrl || prob.youtubeUrl;

                                      return (
                                        <div
                                          key={prob.id}
                                          className={`rounded-2xl border transition-all p-3.5 ${isSolved
                                              ? "bg-blue-600/[0.04] border-blue-500/25"
                                              : "bg-[var(--surface)] border-[var(--border-soft)] hover:border-blue-400/40 hover:bg-[var(--surface-soft)]/40"
                                            }`}
                                        >
                                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            {/* Left: Checkbox, Number, Title, Difficulty, Companies */}
                                            <div className="flex items-center gap-3 min-w-0">
                                              {/* Solved Checkbox */}
                                              <button
                                                type="button"
                                                onClick={() => toggleSolved(prob.id)}
                                                className="shrink-0 transition-transform active:scale-90 cursor-pointer"
                                                title={isSolved ? "Mark as unsolved" : "Mark as solved"}
                                              >
                                                {isSolved ? (
                                                  <div className="grid h-5 w-5 place-items-center rounded-full bg-blue-600 text-white shadow-sm">
                                                    <CheckIcon size={12} strokeWidth={3} />
                                                  </div>
                                                ) : (
                                                  <div className="h-5 w-5 rounded-full border-2 border-[var(--muted)]/50 hover:border-blue-500 transition-colors" />
                                                )}
                                              </button>

                                              <span className="font-mono text-xs text-[var(--muted)] w-5 shrink-0 text-center">
                                                {probIdx + 1}
                                              </span>

                                              {/* Problem Title (Opens Astra In-Platform Code Editor) */}
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if ((prob as any).isLocked) {
                                                    setShowUpgradeModal(true);
                                                    return;
                                                  }
                                                  setActiveSolverProblem({
                                                    id: prob.id,
                                                    title: prob.title,
                                                    difficulty: prob.difficulty,
                                                    patternName: pattern.name,
                                                    hints: prob.hints,
                                                    notes: prob.notes,
                                                    companies: prob.companies,
                                                  });
                                                }}
                                                className={`text-left text-xs sm:text-sm font-bold hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate max-w-xs sm:max-w-md cursor-pointer ${isSolved
                                                    ? "line-through text-[var(--muted)]"
                                                    : "text-[var(--text)]"
                                                  }`}
                                              >
                                                {prob.title}
                                              </button>

                                              {/* Difficulty Badge */}
                                              <span
                                                className={`rounded-full px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider shrink-0 ${diff === "EASY"
                                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                    : diff === "MEDIUM"
                                                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                                      : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                                                  }`}
                                              >
                                                {prob.difficulty}
                                              </span>

                                              {/* Pro Lock Badge if server locked */}
                                              {(prob as any).isLocked && (
                                                <button
                                                  type="button"
                                                  onClick={() => setShowUpgradeModal(true)}
                                                  className="cursor-pointer rounded-full px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider shrink-0 bg-purple-500/20 text-purple-400 border border-purple-500/40 flex items-center gap-1 hover:scale-105 transition-all"
                                                >
                                                  <span>🔒</span> PRO
                                                </button>
                                              )}

                                              {/* Top Company Tags */}
                                              {prob.companies && prob.companies.length > 0 && (
                                                <div className="hidden lg:flex items-center gap-1 shrink-0">
                                                  {prob.companies.slice(0, 2).map((comp) => (
                                                    <span
                                                      key={comp.id || comp.name}
                                                      className="px-2 py-0.5 rounded-md bg-[var(--surface-soft)] border border-[var(--border-soft)] text-[9px] text-[var(--muted)] font-semibold"
                                                    >
                                                      {comp.name}
                                                    </span>
                                                  ))}
                                                  {prob.companies.length > 2 && (
                                                    <span className="text-[9px] text-[var(--muted)] font-mono">
                                                      +{prob.companies.length - 2}
                                                    </span>
                                                  )}
                                                </div>
                                              )}
                                            </div>

                                            {/* Right: Actions (Hint, Notes, Video, Bookmark, External Link) */}
                                            <div className="flex items-center justify-end gap-1 shrink-0 self-end sm:self-auto">
                                              {/* Hint Toggle */}
                                              {(prob.hints?.length || prob.notes) && (
                                                <button
                                                  onClick={() => toggleHintExpand(prob.id)}
                                                  className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${isHintOpen
                                                      ? "bg-amber-400/20 text-amber-400"
                                                      : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]"
                                                    }`}
                                                  title="Toggle Hints"
                                                >
                                                  <LightbulbIcon size={15} />
                                                </button>
                                              )}

                                              {/* Video Solution */}
                                              {videoUrl && (
                                                <button
                                                  onClick={() =>
                                                    setActiveVideo({ url: videoUrl, title: prob.title })
                                                  }
                                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                                  title="Watch Video Solution"
                                                >
                                                  <YoutubeIcon size={15} />
                                                </button>
                                              )}

                                              {/* Notes Modal Button */}
                                              <button
                                                onClick={() => setActiveNoteProblem(prob)}
                                                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer relative ${hasNote
                                                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                                    : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]"
                                                  }`}
                                                title={hasNote ? "Edit your note" : "Add personal note"}
                                              >
                                                <FileTextIcon size={15} />
                                                {hasNote && (
                                                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                )}
                                              </button>

                                              {/* Bookmark Button */}
                                              <button
                                                onClick={() => toggleBookmark(prob.id)}
                                                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${isBookmarked
                                                    ? "text-amber-400 bg-amber-400/10"
                                                    : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]"
                                                  }`}
                                                title={isBookmarked ? "Remove Bookmark" : "Bookmark Problem"}
                                              >
                                                <BookmarkIcon
                                                  size={15}
                                                  fill={isBookmarked ? "currentColor" : "none"}
                                                />
                                              </button>

                                              {/* Solve In-Platform Button */}
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if ((prob as any).isLocked) {
                                                    setShowUpgradeModal(true);
                                                    return;
                                                  }
                                                  setActiveSolverProblem({
                                                    id: prob.id,
                                                    title: prob.title,
                                                    difficulty: prob.difficulty,
                                                    patternName: pattern.name,
                                                    hints: prob.hints,
                                                    notes: prob.notes,
                                                    companies: prob.companies,
                                                  });
                                                }}
                                                className="px-2.5 py-1 rounded-lg bg-[#2863F2] hover:bg-blue-600 text-white text-[11px] font-bold transition-colors cursor-pointer"
                                                title="Open in Astra Code Editor"
                                              >
                                                Solve ▶
                                              </button>
                                            </div>
                                          </div>

                                          {/* Expandable Hint Dropdown */}
                                          {isHintOpen && (
                                            <div className="mt-3 p-3.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-soft)] text-xs text-[var(--text)] space-y-2 animate-fade-in font-sans">
                                              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                                                <LightbulbIcon size={13} />
                                                <span>Hints & Approach Breakdown:</span>
                                              </div>
                                              {prob.hints && prob.hints.length > 0 ? (
                                                <ul className="list-disc pl-4 space-y-1 text-[var(--muted)]">
                                                  {prob.hints.map((h, hIdx) => (
                                                    <li key={hIdx}>{h}</li>
                                                  ))}
                                                </ul>
                                              ) : prob.notes ? (
                                                <p className="text-[var(--muted)]">{prob.notes}</p>
                                              ) : (
                                                <p className="text-[var(--muted)]">
                                                  Identify the base invariant, consider two pointers or hash-table memoization for optimal time complexity.
                                                </p>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Pagination Controls for Topics */}
            {totalTopicPages > 1 && (
              <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-soft)]">
                <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
                  <span>
                    Showing <strong className="text-[var(--text)] font-bold">{totalTopics > 0 ? startTopicIndex + 1 : 0}-{endTopicIndex}</strong> of <strong className="text-[var(--text)] font-bold">{totalTopics}</strong> modules
                  </span>
                  <span className="text-[var(--border)]">•</span>
                  <label className="flex items-center gap-1.5 font-medium">
                    <span>Show:</span>
                    <select
                      value={topicsPerPage}
                      onChange={(e) => {
                        setTopicsPerPage(Number(e.target.value));
                        setCurrentTopicPage(1);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--text)] font-bold focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value={6}>6 per page</option>
                      <option value={10}>10 per page</option>
                      <option value={15}>15 per page</option>
                    </select>
                  </label>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTopicPageChange(safeTopicPage - 1)}
                    disabled={safeTopicPage <= 1}
                    className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                    aria-label="Previous Page"
                  >
                    <span>←</span>
                    <span className="hidden sm:inline">Prev</span>
                  </button>

                  {Array.from({ length: totalTopicPages }, (_, i) => i + 1).map((pageNum) => {
                    const isActive = pageNum === safeTopicPage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handleTopicPageChange(pageNum)}
                        className={`w-8 h-8 rounded-xl text-xs font-black transition-all flex items-center justify-center cursor-pointer ${
                          isActive
                            ? "bg-[var(--accent)] text-white shadow-sm shadow-blue-500/30 scale-105"
                            : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)]"
                        }`}
                        aria-label={`Page ${pageNum}`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => handleTopicPageChange(safeTopicPage + 1)}
                    disabled={safeTopicPage >= totalTopicPages}
                    className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-soft)] disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                    aria-label="Next Page"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Video Solution Modal */}
      {activeVideo && (
        <VideoModal
          videoUrl={activeVideo.url}
          title={activeVideo.title}
          onClose={() => setActiveVideo(null)}
        />
      )}

      {/* Personal Notes Modal */}
      {activeNoteProblem && (
        <NotesModal
          problem={activeNoteProblem}
          onClose={() => setActiveNoteProblem(null)}
          onSave={handleSaveNote}
          initialNote={notesMap[activeNoteProblem.id] || ""}
        />
      )}

      {/* In-Platform Multi-Language DSA Problem Solver */}
      {activeSolverProblem && (
        <DsaProblemSolverModal
          problem={activeSolverProblem}
          isSolved={!!solvedMap[activeSolverProblem.id]}
          onSolved={(pid) => {
            setSolvedMap((prev) => ({ ...prev, [pid]: true }));
          }}
          onClose={() => setActiveSolverProblem(null)}
        />
      )}

      {/* Subscription Upgrade Modal */}
      <SubscriptionUpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        courseTitle="Astra Academy All-Access (₹100/mo)"
      />
    </>
  );

  if (isLoggedIn) {
    return (
      <StitchDashboardShell
        title="DSA Practice"
        subtitle="Master 450+ pattern-based coding problems."
      >
        {sheetContent}
      </StitchDashboardShell>
    );
  }

  return <StitchPublicShell fullWidth>{sheetContent}</StitchPublicShell>;
}
