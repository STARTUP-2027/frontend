"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code,
  FileText,
  HelpCircle,
  Menu,
  PlayCircle,
  StickyNote,
  X,
} from "lucide-react";
import { useCourses, type Lesson } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { astraApi } from "../../lib/api";
import { Badge, Button, useToast } from "../../components/ui";
import { useTheme } from "../theme";
import "../../styles/stitch-theme.css";

export function LmsPlayerShell({
  courseId,
  initialLessonId,
}: {
  courseId: string;
  initialLessonId?: string;
}) {
  const navigate = useNavigate();
  const { dark } = useTheme();
  const { toast } = useToast();
  const { isLoggedIn, updateUserStats } = useAuth();
  const { getCourseById, loadCourseOutline, completedLessonIds: ctxCompleted } = useCourses();

  const [courseLoaded, setCourseLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Real DB progress state
  const [dbProgress, setDbProgress] = useState<{
    completedLessons: number;
    totalLessons: number;
    coursePercent: number;
    completedLessonIds: string[];
    lastLessonId: string | null;
    modules: Array<{ moduleId: string; completed: number; total: number; percent: number }>;
  } | null>(null);

  useEffect(() => {
    if (!courseId) return;
    loadCourseOutline(courseId).finally(() => setCourseLoaded(true));
    if (isLoggedIn) {
      astraApi
        .getLmsProgress(courseId)
        .then((res) => {
          if (res?.success && res?.data) setDbProgress(res.data);
        })
        .catch(() => {});
    }
  }, [courseId, isLoggedIn, loadCourseOutline]);

  const course = getCourseById(courseId);

  const flatLessons = useMemo(() => {
    if (!course) return [] as Array<{ moduleId: string; moduleTitle: string; lesson: Lesson }>;
    const list: Array<{ moduleId: string; moduleTitle: string; lesson: Lesson }> = [];
    for (const m of course.modules) {
      for (const l of m.lessons) {
        list.push({ moduleId: m.id, moduleTitle: m.title, lesson: l });
      }
    }
    return list;
  }, [course]);

  const activeIndex = useMemo(() => {
    if (flatLessons.length === 0) return -1;
    const targetId = initialLessonId || dbProgress?.lastLessonId;
    if (targetId) {
      const idx = flatLessons.findIndex((x) => x.lesson.id === targetId);
      if (idx >= 0) return idx;
    }
    return 0;
  }, [flatLessons, initialLessonId, dbProgress?.lastLessonId]);

  const activeEntry = activeIndex >= 0 ? flatLessons[activeIndex] : null;
  const activeLesson = activeEntry?.lesson || null;

  // Record resume position when active lesson changes
  useEffect(() => {
    if (isLoggedIn && courseId && activeLesson?.id) {
      astraApi.resumeLmsLesson(courseId, activeLesson.id).catch(() => {});
    }
  }, [isLoggedIn, courseId, activeLesson?.id]);

  const completedSet = useMemo(() => {
    const merged = new Set<string>(ctxCompleted);
    if (dbProgress?.completedLessonIds) {
      for (const id of dbProgress.completedLessonIds) merged.add(id);
    }
    return merged;
  }, [ctxCompleted, dbProgress?.completedLessonIds]);

  const totalLessonsCount = dbProgress?.totalLessons || flatLessons.length;
  const completedCount = flatLessons.filter((x) => completedSet.has(x.lesson.id)).length;
  const coursePercent =
    totalLessonsCount > 0 ? Math.round((completedCount / totalLessonsCount) * 100) : 0;

  const goToLesson = useCallback(
    (idx: number) => {
      const entry = flatLessons[idx];
      if (!entry) return;
      setDrawerOpen(false);
      navigate(`/learn/${courseId}/${entry.lesson.id}`);
    },
    [flatLessons, courseId, navigate]
  );

  const handleMarkComplete = useCallback(async () => {
    if (!activeLesson) return;
    updateUserStats(25, activeLesson.id);
    if (isLoggedIn) {
      try {
        const res = await astraApi.completeLmsLesson(courseId, activeLesson.id);
        if (res?.success && res?.data) setDbProgress(res.data);
      } catch {
        // fallback already updated locally
      }
    }
    toast("Lesson marked complete (+25 XP)", "success");
    if (activeIndex < flatLessons.length - 1) {
      goToLesson(activeIndex + 1);
    }
  }, [activeLesson, activeIndex, flatLessons.length, courseId, isLoggedIn, updateUserStats, toast, goToLesson]);

  // Keyboard shortcuts: ArrowLeft (Prev), ArrowRight (Next), m (Mark Complete), n (Notes)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft" && activeIndex > 0) {
        goToLesson(activeIndex - 1);
      } else if (e.key === "ArrowRight" && activeIndex < flatLessons.length - 1) {
        goToLesson(activeIndex + 1);
      } else if (e.key.toLowerCase() === "m") {
        handleMarkComplete();
      } else if (e.key.toLowerCase() === "n") {
        setNotesOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, flatLessons.length, goToLesson, handleMarkComplete]);

  const handleSaveNote = async () => {
    if (!noteText.trim() || !activeLesson) return;
    setSavingNote(true);
    try {
      await astraApi.createNote({
        title: `${course?.title || "Course"} — ${activeLesson.title}`,
        content: noteText.trim(),
        courseId,
        lessonId: activeLesson.id,
      });
      toast("Note saved to your workspace.", "success");
      setNoteText("");
    } catch {
      toast("Sign in to save notes to your workspace.", "error");
    } finally {
      setSavingNote(false);
    }
  };

  if (!courseLoaded && !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--muted)] text-sm">
        Loading course player...
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)] p-6 space-y-4">
        <h1 className="text-xl font-bold">Course not found</h1>
        <Link to="/courses">
          <Button size="sm">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const isCompleted = activeLesson ? completedSet.has(activeLesson.id) : false;

  const CurriculumList = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-[var(--border)] space-y-2">
        <Link
          to={`/courses/${course.id}`}
          className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Course Overview
        </Link>
        <h2 className="text-sm font-bold text-[var(--text)] line-clamp-2">{course.title}</h2>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-[var(--muted)] tabular-nums">
            <span>{completedCount} / {totalLessonsCount} lessons</span>
            <span className="font-bold text-[var(--text)]">{coursePercent}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--elevated)] overflow-hidden">
            <div className="h-full rounded-full bg-[var(--success)] transition-all" style={{ width: `${coursePercent}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4 no-scrollbar">
        {course.modules.map((mod, mIdx) => {
          const modDone = mod.lessons.filter((l) => completedSet.has(l.id)).length;
          return (
            <div key={mod.id} className="space-y-1.5">
              <div className="px-2 flex items-center justify-between text-xs font-bold text-[var(--muted)]">
                <span className="truncate">
                  {mIdx + 1}. {mod.title}
                </span>
                <span className="tabular-nums shrink-0 ml-2">
                  {modDone}/{mod.lessons.length}
                </span>
              </div>

              <div className="space-y-1">
                {mod.lessons.map((les) => {
                  const active = activeLesson?.id === les.id;
                  const done = completedSet.has(les.id);
                  const idx = flatLessons.findIndex((x) => x.lesson.id === les.id);
                  return (
                    <button
                      key={les.id}
                      type="button"
                      onClick={() => goToLesson(idx)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                        active
                          ? "bg-[rgba(99,102,241,0.15)] text-[var(--text)] font-semibold border-l-[3px] border-[var(--primary)]"
                          : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--elevated)]/60"
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                      ) : les.type === "video" ? (
                        <PlayCircle className="w-4 h-4 shrink-0" />
                      ) : les.type === "code" || les.type === "lab" ? (
                        <Code className="w-4 h-4 shrink-0" />
                      ) : les.type === "quiz" ? (
                        <HelpCircle className="w-4 h-4 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 shrink-0" />
                      )}
                      <span className="flex-1 truncate">{les.title}</span>
                      <span className="text-[11px] tabular-nums shrink-0">{les.duration}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`stitch-theme ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--st-bg)] text-[var(--st-on-surface)]`}>
      {/* Slim Player Top Bar */}
      <header className="h-14 px-4 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between gap-3 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label="Toggle curriculum"
            className="lg:hidden p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--elevated)] cursor-pointer"
          >
            {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <span className="text-sm font-bold truncate">{course.title}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant={notesOpen ? "primary" : "outline"}
            size="sm"
            leftIcon={<StickyNote className="w-3.5 h-3.5" />}
            onClick={() => setNotesOpen((v) => !v)}
          >
            Notes
          </Button>
          <Link to="/dashboard">
            <Button variant="secondary" size="sm">Dashboard</Button>
          </Link>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Left Curriculum Sidebar (Desktop) */}
        <aside className="hidden lg:block w-[300px] shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] h-[calc(100vh-3.5rem)] sticky top-14">
          {CurriculumList}
        </aside>

        {/* Mobile Curriculum Drawer */}
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="w-72 bg-[var(--sidebar)] border-r border-[var(--border)] h-full">
              {CurriculumList}
            </div>
            <div className="flex-1 bg-slate-950/60" onClick={() => setDrawerOpen(false)} />
          </div>
        )}

        {/* Main Lesson Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-4xl mx-auto w-full space-y-6 pb-24">
          {activeLesson ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <span>{activeEntry?.moduleTitle}</span>
                    <span>·</span>
                    <Badge variant="primary">{activeLesson.type.toUpperCase()}</Badge>
                    <span className="tabular-nums">{activeLesson.duration}</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
                    {activeLesson.title}
                  </h1>
                </div>

                <Button
                  variant={isCompleted ? "secondary" : "primary"}
                  size="sm"
                  leftIcon={<Check className="w-4 h-4" />}
                  onClick={handleMarkComplete}
                >
                  {isCompleted ? "Completed" : "Mark complete"}
                </Button>
              </div>

              {/* Lesson Content by Type */}
              {activeLesson.type === "video" && (
                <div className="astra-card overflow-hidden">
                  <div className="aspect-video bg-slate-950 flex items-center justify-center">
                    {activeLesson.videoUrl ? (
                      <iframe
                        src={activeLesson.videoUrl}
                        title={activeLesson.title}
                        className="w-full h-full"
                        allowFullScreen
                      />
                    ) : (
                      <div className="text-center space-y-2 p-6 text-slate-300">
                        <PlayCircle className="w-12 h-12 mx-auto text-[var(--primary)]" />
                        <div className="text-sm font-semibold">{activeLesson.title}</div>
                        <div className="text-xs text-slate-400">Interactive video walkthrough ({activeLesson.duration})</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(activeLesson.summary || activeLesson.notes) && (
                <section className="astra-card p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                    <BookOpen className="w-4 h-4" /> Lesson Guide
                  </div>
                  <p className="text-sm text-[var(--text)] leading-relaxed whitespace-pre-line">
                    {activeLesson.notes || activeLesson.summary}
                  </p>
                </section>
              )}

              {activeLesson.codeSnippet && (
                <section className="astra-card p-5 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Code Lab Reference
                  </div>
                  <pre className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] text-xs font-mono overflow-x-auto text-[var(--text)]">
                    {activeLesson.codeSnippet}
                  </pre>
                </section>
              )}

              {activeLesson.type === "quiz" && (
                <section className="astra-card p-6 space-y-3">
                  <h3 className="text-base font-bold text-[var(--text)]">Lesson Knowledge Check</h3>
                  <p className="text-xs text-[var(--muted)]">
                    Complete this checkpoint to verify your understanding before moving forward.
                  </p>
                  <Link to="/quizzes">
                    <Button size="sm">Open Quiz Runner</Button>
                  </Link>
                </section>
              )}

              {/* Bottom Navigation & Shortcuts Hint */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={activeIndex <= 0}
                  leftIcon={<ArrowLeft className="w-4 h-4" />}
                  onClick={() => goToLesson(activeIndex - 1)}
                >
                  Previous
                </Button>

                <span className="hidden sm:inline text-[11px] text-[var(--muted)]">
                  Shortcuts: ←/→ navigate · M mark complete · N notes
                </span>

                <Button
                  size="sm"
                  disabled={activeIndex >= flatLessons.length - 1}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => goToLesson(activeIndex + 1)}
                >
                  Next Lesson
                </Button>
              </div>
            </>
          ) : (
            <div className="astra-card p-8 text-center text-sm text-[var(--muted)]">
              No lessons published in this course yet.
            </div>
          )}
        </main>

        {/* Right Notes Panel */}
        {notesOpen && (
          <aside className="w-full sm:w-80 border-l border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-3 fixed sm:static right-0 top-14 bottom-0 z-40">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--text)]">Lesson Notes</h3>
              <button
                type="button"
                onClick={() => setNotesOpen(false)}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write key takeaways or code snippets for this lesson..."
              rows={8}
              className="w-full p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)] resize-none"
            />
            <Button size="sm" loading={savingNote} onClick={handleSaveNote}>
              Save Note
            </Button>
          </aside>
        )}
      </div>
    </div>
  );
}
