"use client";

import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { useCourses } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../theme";
import { astraApi } from "../../lib/api";
import SubscriptionUpgradeModal from "../components/SubscriptionUpgradeModal";
import type { NavigableItem, ContentTabType, SyllabusTypeFilter } from "./types";
import { useNavigableHierarchy } from "./hooks/useNavigableHierarchy";
import { useLabSandbox } from "./hooks/useLabSandbox";
import { usePlayerDiscussion } from "./hooks/usePlayerDiscussion";
import PlayerHeader from "./components/PlayerHeader";
import CurriculumSidebar from "./components/CurriculumSidebar";
import UnifiedStudyPane from "./components/UnifiedStudyPane";
import CertificateModal from "./components/CertificateModal";

export default function CoursePlayerPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const activeCourseId = typeof courseId === "string" ? courseId : Array.isArray(courseId) ? (courseId as string[])[0] : "";
  const navigate = useNavigate();
  const { dark, setDark } = useTheme();
  const { user } = useAuth();
  const {
    getCourseById,
    loadCourseOutline,
    isLessonCompleted,
    completeLesson,
    getCourseProgress,
    isBookmarked,
    addBookmark,
    removeBookmark,
    bookmarks,
    claimCertificate,
  } = useCourses();

  useEffect(() => {
    if (activeCourseId) {
      loadCourseOutline(activeCourseId);
    }
  }, [activeCourseId, loadCourseOutline]);

  const course = getCourseById(activeCourseId || "");
  const navigableItems = useNavigableHierarchy(course);

  // Active Item Navigation State
  const [activeItemId, setActiveItemId] = useState<string>(() => navigableItems[0]?.id || "");
  const [fetchedLessonContent, setFetchedLessonContent] = useState<Record<string, any>>({});
  const [lockedLessonInfo, setLockedLessonInfo] = useState<{ requiredTier: string; message: string } | null>(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState<boolean>(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  useEffect(() => {
    if (navigableItems.length > 0 && !navigableItems.some((i) => i.id === activeItemId)) {
      setActiveItemId(navigableItems[0].id);
    }
  }, [navigableItems, activeItemId]);

  useEffect(() => {
    if (!activeCourseId || !activeItemId) return;
    let cancelled = false;
    setIsLoadingLesson(true);
    setLockedLessonInfo(null);

    astraApi
      .getLessonContent(activeCourseId, activeItemId)
      .then((res) => {
        if (!cancelled && res?.lesson) {
          setFetchedLessonContent((prev) => ({ ...prev, [activeItemId]: res.lesson }));
          setLockedLessonInfo(null);
        }
      })
      .catch((err: any) => {
        if (!cancelled && err?.status === 403) {
          setLockedLessonInfo({
            requiredTier: err?.data?.requiredTier || "pro",
            message: err?.data?.message || "This lesson requires an active Pro subscription.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLesson(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCourseId, activeItemId, user?.subscriptionTier]);

  const baseActiveItem = navigableItems.find((i) => i.id === activeItemId) || navigableItems[0];
  const activeItem = baseActiveItem
    ? { ...baseActiveItem, ...(fetchedLessonContent[baseActiveItem.id] || {}) }
    : undefined;
  const activeIndex = navigableItems.findIndex((i) => i.id === activeItemId);

  // UI Modes & Filters
  const [activeContentTab, setActiveContentTab] = useState<ContentTabType>("video");
  const [syllabusSearchQuery, setSyllabusSearchQuery] = useState<string>("");
  const [syllabusTypeFilter, setSyllabusTypeFilter] = useState<SyllabusTypeFilter>("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [showCertModal, setShowCertModal] = useState<boolean>(false);

  // Sync tab with item type on item switch
  useEffect(() => {
    if (activeItem) {
      if (activeItem.type === "quiz") setActiveContentTab("quiz");
      else if (activeItem.type === "reading") setActiveContentTab("reading");
      else setActiveContentTab("video");
    }
  }, [activeItemId]);

  // Hook integrations
  const {
    userCode,
    setUserCode,
    codeOutput,
    isRunningCode,
    labPassed,
    runLabCode,
    resetStarterCode,
  } = useLabSandbox(activeItem);

  const { comments, newQuestionText, setNewQuestionText, postQuestion } = usePlayerDiscussion(
    user?.name
  );

  // Scratchpad Note State
  const [personalNote, setPersonalNote] = useState<string>("");
  const [saveNoteSuccess, setSaveNoteSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (activeItem) {
      setPersonalNote(`## ${activeItem.title} - Key Takeaways\n- `);
    }
  }, [activeItemId]);

  if (!course) {
    return (
      <div className={`subpage app ${dark ? "dark" : ""} flex flex-col items-center justify-center min-h-screen p-8 text-center`}>
        <div className="text-4xl mb-3">🔍</div>
        <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
        <p className="text-sm text-[var(--muted)] mb-6">The requested course could not be located in our catalog.</p>
        <Link to="/courses" className="button button-sm">Browse All Courses</Link>
      </div>
    );
  }

  const progress = getCourseProgress(course.id);

  // Actions
  const handlePrevItem = () => {
    if (activeIndex > 0) setActiveItemId(navigableItems[activeIndex - 1].id);
  };

  const handleNextItem = () => {
    if (activeIndex < navigableItems.length - 1) {
      setActiveItemId(navigableItems[activeIndex + 1].id);
    }
  };

  const handleCompleteCurrent = () => {
    if (activeItem) {
      completeLesson(course.id, activeItem.id);
      if (activeIndex < navigableItems.length - 1) {
        setActiveItemId(navigableItems[activeIndex + 1].id);
      } else {
        setShowCertModal(true);
      }
    }
  };

  const handleToggleBookmark = () => {
    if (!activeItem) return;
    if (isBookmarked(activeItem.id)) {
      const existing = bookmarks.find((b) => b.lessonId === activeItem.id);
      if (existing) removeBookmark(existing.id);
    } else {
      addBookmark({
        courseId: course.id,
        courseTitle: course.title,
        lessonId: activeItem.id,
        lessonTitle: activeItem.title,
        noteText: activeItem.summary || "",
        snippet: activeItem.codeSnippet,
        tags: [course.category, "Lesson Note"],
      });
    }
  };

  const handleSavePersonalNote = () => {
    if (!activeItem) return;
    addBookmark({
      courseId: course.id,
      courseTitle: course.title,
      lessonId: activeItem.id,
      lessonTitle: activeItem.title,
      noteText: personalNote,
      snippet: userCode,
      tags: [course.category, "Classroom Notes"],
    });
    setSaveNoteSuccess(true);
    setTimeout(() => setSaveNoteSuccess(false), 2500);
  };

  const handleClaimCertificate = () => {
    claimCertificate(course.id);
    setShowCertModal(false);
    navigate("/dashboard");
  };

  return (
    <div className={`app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] select-none`}>
      {/* Top Application Bar */}
      {!isFocusMode && (
        <PlayerHeader
          courseTitle={course.title}
          completed={progress.completed}
          total={progress.total}
          percentage={progress.percentage}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onEnterFocusMode={() => setIsFocusMode(true)}
          dark={dark}
          onToggleDark={() => setDark(!dark)}
        />
      )}

      {/* Focus Mode Escape Banner */}
      {isFocusMode && (
        <div className="bg-slate-900 text-slate-100 text-xs py-1.5 px-4 flex items-center justify-between border-b border-slate-800 z-50">
          <div className="flex items-center gap-2 font-bold">
            <span>✨ Focus Mode Active:</span>
            <span className="truncate">{activeItem?.title}</span>
          </div>
          <button
            onClick={() => setIsFocusMode(false)}
            className="px-2.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-white font-black text-[11px] cursor-pointer"
          >
            Exit Focus Mode (ESC)
          </button>
        </div>
      )}

      {/* Main Split Learning Arena */}
      <div
        className="flex-1 flex flex-col lg:flex-row overflow-hidden relative"
        style={{ height: isFocusMode ? "100vh" : "calc(100vh - 57px)" }}
      >
        {/* Left: Curriculum Hierarchy Outline */}
        {isSidebarOpen && (
          <CurriculumSidebar
            course={course}
            navigableItems={navigableItems}
            activeItemId={activeItemId}
            completedCount={progress.completed}
            totalCount={progress.total}
            percentage={progress.percentage}
            searchQuery={syllabusSearchQuery}
            onSearchChange={setSyllabusSearchQuery}
            typeFilter={syllabusTypeFilter}
            onTypeFilterChange={setSyllabusTypeFilter}
            onSelectItem={(item: NavigableItem) => setActiveItemId(item.id)}
            onCloseSidebar={() => setIsSidebarOpen(false)}
            isLessonCompleted={isLessonCompleted}
          />
        )}

        {/* Right: Clean Unified Study Pane (No Horizontal Tabs) */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {isLoadingLesson ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-[var(--muted)] font-semibold">Verifying subscription & loading lesson from PostgreSQL...</p>
            </div>
          ) : lockedLessonInfo ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="p-10 sm:p-14 rounded-3xl bg-[var(--surface)] border border-[var(--border)] text-center space-y-4 shadow-sm max-w-xl w-full github-glow-card">
                <div className="w-16 h-16 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center text-3xl mx-auto">
                  🔒
                </div>
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  Requires {lockedLessonInfo.requiredTier.toUpperCase()} Plan
                </span>
                <h2 className="text-2xl font-black text-[var(--text)]">Lesson Locked</h2>
                <p className="text-sm text-[var(--muted)] max-w-md mx-auto leading-relaxed">
                  {lockedLessonInfo.message} Preview lessons remain free to explore, while full modules require an active subscription.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowUpgradeModal(true)}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-md cursor-pointer transition-all"
                  >
                    Unlock with Astra {lockedLessonInfo.requiredTier.toUpperCase()} →
                  </button>
                  <Link
                    to="/pricing"
                    className="px-5 py-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs font-bold text-[var(--text)] hover:border-blue-400 transition-all"
                  >
                    Compare Plans
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <UnifiedStudyPane
              courseTitle={course.title}
              activeItem={activeItem}
              activeIndex={activeIndex}
              totalItems={navigableItems.length}
              isSidebarOpen={isSidebarOpen}
              onOpenSidebar={() => setIsSidebarOpen(true)}
              isCompleted={!!activeItem && isLessonCompleted(activeItem.id)}
              onPrev={handlePrevItem}
              onNext={handleNextItem}
              onCompleteLesson={handleCompleteCurrent}
              userCode={userCode}
              setUserCode={setUserCode}
              codeOutput={codeOutput}
              isRunningCode={isRunningCode}
              labPassed={labPassed}
              onRunLabCode={runLabCode}
              onResetStarter={resetStarterCode}
            />
          )}
        </main>
      </div>

      <SubscriptionUpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        courseTitle={course.title}
      />

      {/* Verified Certificate Modal */}
      {showCertModal && (
        <CertificateModal
          course={course}
          userName={user?.name}
          onClaim={handleClaimCertificate}
          onClose={() => setShowCertModal(false)}
        />
      )}
    </div>
  );
}
