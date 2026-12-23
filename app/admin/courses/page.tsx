"use client";

import { useState } from "react";
import { Link } from "react-router";
import { BookOpen, ExternalLink, Plus, Search } from "lucide-react";
import { useCourses } from "../../../src/app/context/CourseContext";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";

export default function AdminCoursesPage() {
  const { courses } = useCourses();
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");

  const filtered = courses.filter((c) => {
    const matchesSearch =
      !search.trim() ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.categoryLabel || "").toLowerCase().includes(search.toLowerCase());
    const matchesLevel =
      levelFilter === "all" || String(c.level || "").toLowerCase() === levelFilter;
    return matchesSearch && matchesLevel;
  });

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="Courses"
        subtitle={`${courses.length} tracks in the Astra Academy All-Access catalog`}
        action={
          <Link to="/admin/problems" className="stitch-btn-primary text-xs py-2 px-3.5">
            <Plus className="w-3.5 h-3.5" /> Add Content
          </Link>
        }
      >
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="stitch-input pl-10"
              />
            </div>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="stitch-input sm:w-44"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="stitch-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3.5 px-5 font-medium">Course</th>
                    <th className="py-3.5 px-5 font-medium">Track</th>
                    <th className="py-3.5 px-5 font-medium">Level</th>
                    <th className="py-3.5 px-5 font-medium">Lessons</th>
                    <th className="py-3.5 px-5 font-medium">Access</th>
                    <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {filtered.map((course) => {
                    const count =
                      course.modules?.reduce((acc, m) => acc + m.lessons.length, 0) ||
                      course.lessonsCount ||
                      0;
                    return (
                      <tr key={course.id} className="hover:bg-[var(--st-surface-container)]/40">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-7 rounded bg-[var(--st-surface-container)] overflow-hidden shrink-0">
                              <img
                                src={
                                  course.thumbnailUrl ||
                                  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400"
                                }
                                alt={course.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[var(--st-on-surface)] truncate max-w-xs">
                                {course.title}
                              </div>
                              <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                                {course.instructor?.name || "Astra Faculty"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="stitch-badge stitch-badge-neutral text-[10px]">
                            {course.categoryLabel}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)]">
                          {course.level}
                        </td>
                        <td className="py-3.5 px-5 tabular-nums text-[var(--st-on-surface)]">
                          {count}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="stitch-badge stitch-badge-easy text-[10px]">
                            ₹100/mo Included
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/courses/${course.id}`}
                              className="stitch-btn-secondary text-[11px] py-1 px-2.5"
                            >
                              <ExternalLink className="w-3 h-3" /> Preview
                            </Link>
                            <Link
                              to={`/learn/${course.id}`}
                              className="stitch-btn-primary text-[11px] py-1 px-2.5"
                            >
                              <BookOpen className="w-3 h-3" /> Open
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </StitchAdminShell>
    </RouteGuard>
  );
}
