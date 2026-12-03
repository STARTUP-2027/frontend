"use client";

import React, { useState, useEffect } from "react";
import type { Course } from "../../context/CourseContext";
import type { NavigableItem, SyllabusTypeFilter } from "../types";

interface CurriculumSidebarProps {
  course: Course;
  navigableItems: NavigableItem[];
  activeItemId: string;
  completedCount: number;
  totalCount: number;
  percentage: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  typeFilter: SyllabusTypeFilter;
  onTypeFilterChange: (type: SyllabusTypeFilter) => void;
  onSelectItem: (item: NavigableItem) => void;
  onCloseSidebar: () => void;
  isLessonCompleted: (lessonId: string) => boolean;
}

export default function CurriculumSidebar({
  course,
  navigableItems,
  activeItemId,
  completedCount,
  totalCount,
  percentage,
  searchQuery,
  onSearchChange,
  onSelectItem,
  onCloseSidebar,
  isLessonCompleted,
}: CurriculumSidebarProps) {
  const activeNav = navigableItems.find((i) => i.id === activeItemId);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const firstModId = activeNav?.moduleId || course.modules[0]?.id;
    return firstModId ? { [firstModId]: true } : {};
  });

  useEffect(() => {
    if (activeNav?.moduleId) {
      setExpandedModules((prev) => ({ ...prev, [activeNav.moduleId]: true }));
    }
  }, [activeNav?.moduleId]);

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const q = searchQuery.toLowerCase().trim();
  const filteredNavItems = navigableItems.filter(
    (item) =>
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.moduleTitle.toLowerCase().includes(q)
  );

  return (
    <aside className="w-full lg:w-[320px] xl:w-[350px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col h-full overflow-hidden z-20 transition-all duration-200">
      {/* Clean Course Outline Header */}
      <div className="p-3.5 border-b border-[var(--border)] space-y-3 shrink-0 bg-[var(--surface)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm">📖</span>
            <h3 className="text-xs font-extrabold tracking-wide text-[var(--text)] truncate">
              Course Outline
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {percentage}%
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseSidebar}
            className="w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] hover:border-blue-400 text-xs text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer transition-colors"
            title="Collapse Course Outline"
          >
            ◀
          </button>
        </div>

        {/* Search Course Outline */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search course outline..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-7 py-2 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--muted)] outline-none focus:border-blue-500 transition-colors"
          />
          <span className="absolute left-2.5 top-2 text-xs text-[var(--muted)]">🔍</span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-2 text-xs text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Overall Course Progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
            <span>{completedCount} of {totalCount} topics completed</span>
            <span className="font-mono text-emerald-500 font-bold">+{completedCount * 100} XP</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--surface-soft)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500 rounded-full"
              style={{ width: `${percentage}%` }}
            />
          </div>
          {/* Milestone Badges */}
          <div className="flex items-center justify-between pt-1 text-[10px] font-bold">
            {[25, 50, 75, 100].map((m) => {
              const reached = percentage >= m;
              return (
                <span
                  key={m}
                  className={`px-1.5 py-0.5 rounded-md border ${
                    reached
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
                      : "bg-[var(--surface-soft)] border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  {reached ? "★ " : ""}{m === 100 ? "100% 🎓" : `${m}%`}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scrollable Module-Wise Outline */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 no-scrollbar">
        {filteredNavItems.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--muted)] space-y-2">
            <p>No topics match "{searchQuery}"</p>
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="text-blue-500 font-bold hover:underline cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          course.modules.map((mod, modIdx) => {
            const modItems = filteredNavItems.filter((i) => i.moduleId === mod.id);
            if (modItems.length === 0) return null;

            const modDoneCount = modItems.filter((i) => isLessonCompleted(i.id)).length;
            const modPct = Math.round((modDoneCount / modItems.length) * 100);
            const isOpen = q ? true : Boolean(expandedModules[mod.id]);

            return (
              <div
                key={mod.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden transition-colors"
              >
                {/* Module Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  className="w-full p-3 text-left bg-[var(--surface-soft)]/50 hover:bg-[var(--surface-soft)] transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text)] leading-snug text-left">
                      {mod.title}
                    </span>
                    <span className="text-[10px] text-[var(--muted)] shrink-0">
                      {isOpen ? "▲" : "▼"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 rounded-full bg-[var(--surface)] overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        style={{ width: `${modPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[var(--muted)] shrink-0">
                      {modPct}%
                    </span>
                  </div>
                </button>

                {/* Nested Lessons List */}
                {isOpen && (
                  <div className="divide-y divide-[var(--border-soft)] border-t border-[var(--border-soft)]">
                    {modItems.map((item, idx) => {
                      const isSelected = item.id === activeItemId;
                      const isDone = isLessonCompleted(item.id);
                      const isLocked = Boolean((item as any).isLocked);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectItem(item)}
                          className={`w-full px-3 py-2.5 text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                            isSelected
                              ? "bg-emerald-500/10 dark:bg-blue-500/15 border-l-3 border-emerald-500 dark:border-blue-500"
                              : "hover:bg-[var(--surface-soft)]/60"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-black ${
                              isDone
                                ? "bg-emerald-500 text-white"
                                : isLocked
                                ? "bg-amber-500/15 text-amber-500"
                                : isSelected
                                ? "bg-blue-600 text-white"
                                : "border border-[var(--muted)]/50 text-[var(--muted)]"
                            }`}
                          >
                            {isDone ? "✓" : isLocked ? "🔒" : modIdx + 1 + "." + (idx + 1)}
                          </span>

                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs leading-snug ${
                                isSelected
                                  ? "font-extrabold text-emerald-700 dark:text-blue-400"
                                  : "font-medium text-[var(--text)]"
                              }`}
                            >
                              {item.title}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-[var(--muted)] mt-0.5">
                              <span>{item.duration}</span>
                              {Boolean((item as any).isFreePreview) && (
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">• Free Preview</span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
